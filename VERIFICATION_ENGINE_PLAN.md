# Smart Verification & Anti-Fraud Engine — Implementation Plan

## Architecture Overview

**9 new Prisma models** + **8 new enums** + **~55 new source files** + **~20 test files** + **~12 frontend files**

Queue-based async processing via BullMQ (already installed). Modular fraud detectors + platform validators with registry pattern for future extensibility.

---

## Phase 1: Prisma Schema (1 file)

### New Enums
- `VerificationMode`: MANUAL | HYBRID | AUTO
- `VerificationStatus`: PENDING | PROCESSING | APPROVED | REJECTED | REVIEW | FLAGGED | FROZEN
- `FraudSignalType`: DUPLICATE_SCREENSHOT | DUPLICATE_URL | DUPLICATE_COMMENT | VPN | PROXY | TOR | MULTIPLE_ACCOUNTS | RAPID_SUBMISSION | REPEATED_PATTERN | SUSPICIOUS_OCR | EDITED_SCREENSHOT | GEO_ANOMALY | DEVICE_FINGERPRINT_REUSE | SOCIAL_ACCOUNT_REUSE | WALLET_REUSE | IP_BLACKLISTED
- `VerificationCheckpoint`: SUBMITTED | VALIDATION | FRAUD_SCAN | DUPLICATE_SCAN | PLATFORM_VALIDATION | AI_ANALYSIS | OCR | RISK_ASSESSMENT | CONFIDENCE_ASSESSMENT | DECISION
- `BlacklistReason`: FRAUD | ABUSE | SPAM | CHARGEBACK | MANUAL | SYSTEM
- `WhitelistReason`: TRUSTED | VIP | PARTNER | MANUAL

### New Models
| Model | Purpose | Key Fields |
|-------|---------|------------|
| `VerificationResult` | Central verification record per task | status, confidenceScore, riskScore, finalDecision, mode |
| `VerificationCheckpointResult` | Pipeline step results | checkpoint, status, score, details (Json) |
| `FraudSignal` | Detected fraud events | signalType, severity, description, source, metadata |
| `RiskFactor` | Individual risk contributions | factor, score, description |
| `ImageAnalysis` | Screenshot analysis results | phash, md5Hash, ocrText, isEdited, dimensions |
| `DuplicateCheck` | Cross-submission duplicate matches | matchType, confidence, matchedValue, duplicateOfId |
| `DeviceFingerprint` | Browser/device tracking | fingerprintHash, ipAddresses[], riskScore |
| `BlacklistedItem` | Blacklist entries | targetType (IP/USER_ID/FINGERPRINT/WALLET/SOCIAL_PROFILE), targetValue, reason |
| `WhitelistedItem` | Whitelist entries | targetType, targetValue, reason |
| `TrustScore` | Worker trust tracking | score (0-100), totalVerifications, totalFraudFlags |
| `VerificationAuditEvent` | Audit trail per verification | event, actorId, details |

### Campaign Model Modifications
Add 8 fields: `verificationMode`, `autoApprove`, `requireScreenshot`, `requireOcrMatch`, `requireTimestamp`, `confidenceThreshold`, `riskThreshold`, `verificationMode`

---

## Phase 2: Core Types & Interfaces (8 files)

```
src/verification/
  pipeline/pipeline.types.ts          — PipelineContext, CheckpointResult, VerificationDecision
  fraud/fraud-detector.interface.ts   — IFraudDetector { name, signalType, weight, detect() }
  validators/platform-validator.interface.ts — IPlatformValidator { validatePostUrl, checkPostExists, checkEngagement }
  dto/verification.dto.ts             — StartVerificationDto, ManualReviewDto
  dto/admin.dto.ts                    — AdminFilterDto, FraudFilterDto
  dto/blacklist.dto.ts                — AddBlacklistDto, AddWhitelistDto
  config/verification.config.ts       — Config keys, thresholds, scoring weights
```

---

## Phase 3: Foundation Services (10 files)

| Service | Responsibility |
|---------|---------------|
| `ImageAnalysisService` | Compute perceptual hash (pHash), MD5, detect edits, extract dimensions |
| `OcrService` | Extract text from screenshots (async queue worker) |
| `PerceptualHashService` | pHash computation for image similarity |
| `DuplicateCheckService` | Cross-check URL, screenshot, comment against ALL prior submissions |
| `DeviceFingerprintService` | Record/query device fingerprints, detect multi-account |
| `TrustScoreService` | Increase/decrease trust, auto-update on verification results |
| `BlacklistService` | CRUD + isBlacklisted() check |
| `WhitelistService` | CRUD + isWhitelisted() check |
| `RiskScorer` | Calculate 0-100 risk score from fraud signals + risk factors |
| `ConfidenceScorer` | Calculate 0-100 confidence from URL/username/OCR/trust/tier checks |

---

## Phase 4: Queue Layer (6 files)

### BullMQ Queues
| Queue | Concurrency | Job Types |
|-------|-------------|-----------|
| `verification-pipeline` | 10 | run-pipeline |
| `ocr-processing` | 5 | ocr-image |
| `image-hashing` | 5 | hash-image |
| `ai-analysis` | 3 | analyze-proof |

### Files
- `queue/verification-queue.service.ts` — Producer (enqueue jobs)
- `queue/verification-queue.consumer.ts` — Pipeline consumer
- `queue/ocr.queue.consumer.ts` — OCR worker
- `queue/image-hash.queue.consumer.ts` — Image hash worker
- `queue/ai-analysis.queue.consumer.ts` — AI analysis worker

---

## Phase 5: Fraud Detectors (11 files)

### Registry Pattern
`FraudDetectorRegistry` — stores Map<FraudSignalType, IFraudDetector>, runs all detectors in parallel

### 9 Detectors
| Detector | Signal Type | What It Checks |
|----------|-------------|----------------|
| `DuplicateScreenshotDetector` | DUPLICATE_SCREENSHOT | pHash/MD5 match against all prior proofs |
| `DuplicateUrlDetector` | DUPLICATE_URL | URL already submitted in campaign or globally |
| `DuplicateCommentDetector` | DUPLICATE_COMMENT | Text/comment similarity > 90% |
| `IpAnalysisDetector` | IP_BLACKLISTED | IP in blacklist, mass submissions from same IP |
| `DeviceFingerprintDetector` | DEVICE_FINGERPRINT_REUSE | Same fingerprint → different user accounts |
| `SocialAccountReuseDetector` | SOCIAL_ACCOUNT_REUSE | Same social profile claimed by multiple workers |
| `WalletReuseDetector` | WALLET_REUSE | Same wallet linked to multiple accounts |
| `BehavioralDetector` | RAPID_SUBMISSION / REPEATED_PATTERN | <60s between submissions, same proof pattern |
| `VpnProxyTorDetector` | VPN / PROXY / TOR | IP geolocation analysis |

---

## Phase 6: Platform Validators (7 files)

### Registry Pattern
`PlatformValidatorRegistry` — stores Map<SocialPlatform, IPlatformValidator>

### 5 Validators
| Validator | Platform | Validates |
|-----------|----------|-----------|
| `TwitterValidator` | TWITTER | URL format, post exists, follow/like/retweet status |
| `InstagramValidator` | INSTAGRAM | URL format, post exists, follow/like/comment status |
| `TikTokValidator` | TIKTOK | URL format, post exists, follow/like/comment status |
| `YouTubeValidator` | YOUTUBE | URL format, video exists, subscribe/like status |
| `FacebookValidator` | FACEBOOK | URL format, post exists, like/follow status |

---

## Phase 7: Pipeline (10 files)

### Pipeline Orchestrator
`PipelineOrchestrator.execute()` runs 8 steps sequentially (with async steps queued):

1. **Validation Step** — Schema validation, required fields, URL format
2. **Fraud Detection Step** — Run all 9 detectors in parallel
3. **Duplicate Detection Step** — URL/screenshot/comment dedup
4. **Platform Validator Step** — Platform-specific URL/existence checks
5. **AI Analysis Step** — Queued async (proof manipulation detection)
6. **OCR Step** — Queued async (text extraction from screenshots)
7. **Risk Scoring Step** — Aggregate fraud signals into 0-100 score
8. **Confidence Scoring Step** — Multi-factor confidence calculation
9. **Decision Step** — Final approve/review/reject/freeze decision

### Pipeline Steps (each implements `IPipelineStep`)
```
steps/validation.step.ts
steps/fraud-detection.step.ts
steps/duplicate-detection.step.ts
steps/platform-validator.step.ts
steps/ai-analysis.step.ts
steps/risk-scoring.step.ts
steps/confidence-scoring.step.ts
steps/decision.step.ts
```

---

## Phase 8: Decision Engine (1 file)

### Decision Matrix
| Condition | Action |
|-----------|--------|
| risk > 90 | FREEZE account + admin alert |
| risk > 60 | REJECT |
| confidence >= 90 AND risk < 20 | AUTO APPROVE |
| confidence 70-89 | REVIEW queue |
| confidence < 70 | REJECT |
| mode == MANUAL | Always REVIEW |
| mode == AUTO | Execute decision immediately |

---

## Phase 9: Orchestration Service (1 file)

`VerificationService` — Main entry point called from `tasks.service.ts:submitProof()`

Methods:
- `startVerification(campaignTaskId, workerId, proofData)` — Create VerificationResult + enqueue pipeline
- `getVerificationStatus(campaignTaskId)` — Full pipeline state
- `manualApprove/Reject/Flag(campaignTaskId, adminId, reason)` — Admin override
- `freezeAccount/unfreezeAccount(userId, adminId, reason)` — Account freeze

---

## Phase 10: Admin APIs (4 files)

### Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/admin/verification/submissions` | Submission explorer with filters |
| GET | `/admin/verification/submissions/:id` | Full verification detail |
| GET | `/admin/verification/fraud` | Fraud explorer |
| GET | `/admin/verification/duplicates` | Duplicate finder |
| GET | `/admin/verification/image-similarity` | Image similarity search |
| GET | `/admin/verification/workers/:id/timeline` | Worker timeline |
| GET | `/admin/verification/risk-dashboard` | Risk dashboard stats |
| GET | `/admin/verification/logs/:taskId` | Verification audit logs |
| POST | `/admin/verification/override/:taskId` | Manual approve/reject |
| POST | `/admin/verification/blacklist` | Add to blacklist |
| DELETE | `/admin/verification/blacklist/:id` | Remove from blacklist |
| GET | `/admin/verification/blacklist` | List blacklist |
| POST | `/admin/verification/whitelist` | Add to whitelist |
| DELETE | `/admin/verification/whitelist/:id` | Remove from whitelist |
| GET | `/admin/verification/whitelist` | List whitelist |
| POST | `/admin/verification/freeze/:userId` | Freeze account |
| POST | `/admin/verification/unfreeze/:userId` | Unfreeze account |

### Cron Jobs
- Every 5 min: Requeue stuck PENDING verifications (>10 min)
- Every hour: Expire stale REVIEW items (>48h)
- Every 15 min: Retry pending async checks

---

## Phase 11: Integration (4 files modified)

- `tasks.service.ts` — `submitProof()` creates VerificationResult + enqueues pipeline
- `campaigns.service.ts` — Accept verification config fields on create/update
- `campaigns/dto/campaigns.dto.ts` — Add verification fields
- `app.module.ts` — Import VerificationModule

---

## Phase 12: Frontend (12+ files)

### New Admin Pages
| Route | Page |
|-------|------|
| `/admin/verification/submissions` | Submission Explorer |
| `/admin/verification/submissions/[id]` | Submission Detail + Manual Override |
| `/admin/verification/fraud` | Fraud Explorer |
| `/admin/verification/duplicates` | Duplicate Finder |
| `/admin/verification/image-similarity` | Image Similarity Search |
| `/admin/verification/workers/[id]/timeline` | Worker Timeline |
| `/admin/verification/risk-dashboard` | Risk Dashboard |
| `/admin/verification/logs/[taskId]` | Verification Logs |
| `/admin/verification/blacklist` | Blacklist Management |
| `/admin/verification/whitelist` | Whitelist Management |

### Modified Pages
- Campaign settings — Add verification mode dropdown
- Submission list — Add verification status column
- Task history — Add verification result chip

---

## File Count Summary

| Category | Files |
|----------|-------|
| Prisma schema | 1 |
| Core types/interfaces | 8 |
| Foundation services | 10 |
| Queue layer | 6 |
| Fraud detectors | 11 |
| Platform validators | 7 |
| Pipeline | 10 |
| Scorers + Decision | 3 |
| Orchestration | 1 |
| Admin APIs | 4 |
| Cron | 1 |
| DTOs | 4 |
| Config | 1 |
| Modified files | 4 |
| **Backend Total** | **~70** |
| Frontend new | 12 |
| Frontend modified | 3 |
| **Frontend Total** | **~15** |
| **Grand Total** | **~85** |

---

## Implementation Order

1. Prisma schema + migration
2. Core types + interfaces
3. Foundation services (image, OCR, duplicate, fingerprint, trust, blacklist, whitelist)
4. Queue setup (BullMQ + Redis)
5. Fraud detectors (9 detectors + registry)
6. Platform validators (5 validators + registry)
7. Pipeline orchestrator + 8 steps
8. Risk scorer + Confidence scorer + Decision engine
9. VerificationService (main entry point)
10. Admin controller + service
11. Cron jobs
12. Wire into tasks.service.ts
13. Campaign DTO updates
14. Frontend admin pages
15. Frontend customer/worker modifications
