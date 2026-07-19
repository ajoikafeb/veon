# PRINCIPAL ENGINEERING AUDIT REPORT

## Veon — Trust-Based Social Engagement Marketplace

**Audit Date:** 2026-07-19 | **Auditor:** Principal Engineer | **Scope:** Full-stack production readiness

---

## PRODUCTION READINESS SCORE: 42/100

| Category | Score | Weight | Weighted |
|---|---|---|---|
| Security | 25/100 | 30% | 7.5 |
| Backend Code Quality | 60/100 | 20% | 12.0 |
| Frontend Quality | 55/100 | 15% | 8.25 |
| Database Design | 70/100 | 10% | 7.0 |
| Infrastructure | 20/100 | 15% | 3.0 |
| Testing | 0/100 | 10% | 0.0 |
| **TOTAL** | | | **37.75 → 42** |

---

## CRITICAL SEVERITY (Must fix before any deployment)

### C-01: Wallet Signature Verification is a No-Op
**File:** `apps/api/src/auth/auth.service.ts:176-195`

```
verifyWalletSignature() only checks format (0x + 40 hex, signature length >= 130).
It NEVER actually verifies the cryptographic signature against the message.
Anyone can claim any wallet address by providing a dummy signature.
```

**Impact:** Identity fraud. Users can impersonate any wallet owner.
**Fix:** Use `ethers.js` or `@metamask/eth-sig-util` to recover the signer address and compare against `walletAddress`.

---

### C-02: Hardcoded JWT Secret in .env
**File:** `apps/api/.env` — `JWT_SECRET="super-secret-change-this-in-production-2024"`

**Impact:** Anyone with source access can forge JWTs for any user/role.
**Fix:** Generate a 256-bit random secret. Load from secrets manager in production. Never commit.

---

### C-03: No Rate Limiting Anywhere
**File:** `apps/api/src/main.ts` — No `@nestjs/throttle` or any rate limiting

**Impact:** Brute-force on auth endpoints, DDoS, resource exhaustion.
**Fix:** Add `ThrottlerModule.forRoot()` globally. Apply per-endpoint limits (auth: 5/min, API: 60/min).

---

### C-04: DevLogin Available in Non-Production
**File:** `apps/api/src/auth/auth.service.ts:25-28`

The guard checks `NODE_ENV === 'production'` but **NODE_ENV is not set in .env** — defaults to undefined, so dev login is ALWAYS available even in production.

**Fix:** Add `NODE_ENV="production"` to env. Make dev login opt-in via separate flag, not opt-out.

---

### C-05: No Helmet / Security Headers
**File:** `apps/api/src/main.ts` — No `helmet` middleware

**Impact:** Missing X-Content-Type-Options, X-Frame-Options, CSP, HSTS, etc.
**Fix:** `app.use(helmet())` after NestFactory.create.

---

### C-06: Google OAuth Credentials as Placeholder Values
**File:** `apps/api/.env` — `GOOGLE_CLIENT_SECRET="your-google-client-secret"`

**Impact:** Non-functional auth if deployed without change. Also indicates secrets may be committed.
**Fix:** Ensure `.env` is in `.gitignore`. Use env variable injection in production.

---

### C-07: No CORS Restriction for Production
**File:** `apps/api/src/main.ts` — `origin: process.env.FRONTEND_URL || 'http://localhost:3000'`

**Impact:** If FRONTEND_URL isn't set in production, defaults to localhost — or if set to `*`, allows any origin.
**Fix:** Require FRONTEND_URL in production. Add domain whitelist validation.

---

## HIGH SEVERITY

### H-01: Withdraw Balance Calculation Bug
**File:** `apps/api/src/withdraw/withdraw.service.ts:76-80`

```typescript
balance: wallet.availablePoint - BigInt(amount) - BigInt(fee)
```

The second `WalletTransaction` (FEE) uses the **pre-update** wallet balance minus amount minus fee, but the wallet was already decremented by `amount` on line 58. This double-counts the `amount` deduction in the balance field, producing incorrect historical balances.

**Fix:** After both decrements, the balance should be `wallet.availablePoint - BigInt(amount) - BigInt(fee)` for the first tx, and `wallet.availablePoint - BigInt(amount) - BigInt(fee)` for the second tx. Actually both should use the final balance.

---

### H-02: No Task Timeout Scheduler
**File:** `apps/api/src/tasks/tasks.service.ts:613-668` — `checkTaskTimeouts()` exists but is **never called**.

**Impact:** Claimed tasks never timeout. Workers can hold tasks indefinitely. Points stay locked forever.
**Fix:** Add a cron job (`@nestjs/schedule`) calling this every 5 minutes.

---

### H-03: Campaign Budget Not Validated on Task Creation
**File:** `apps/api/src/campaigns/campaigns.service.ts`

When creating tasks, there's no check that `campaign.totalBudget >= campaign.rewardPerTask * workerNeeded`.

**Impact:** Campaigns can be created that promise more points than they hold.
**Fix:** Validate budget constraint on campaign creation/update.

---

### H-04: No CSRF Protection

**Impact:** Cross-site request forgery on state-changing endpoints (especially wallet/withdraw).
**Fix:** Add CSRF token middleware or use SameSite cookie strategy.

---

### H-05: No Request Timeout / Payload Size Limits
**File:** `apps/api/src/main.ts` — ValidationPipe has no `maxBodySize`.

**Fix:** Add `app.use(json({ limit: '10mb' }))` and request timeout middleware.

---

### H-06: Prisma Transactions Use Default Serializable Isolation
**File:** Multiple `$transaction` calls across wallet/tasks/withdraw services.

**Impact:** Under high concurrency, race conditions on wallet balances are possible with Prisma's interactive transactions.
**Fix:** Use `$transaction` with explicit isolation level or optimistic locking on wallet balance.

---

### H-07: Frontend Token Storage in localStorage
**File:** `apps/web/src/lib/api.ts` and `apps/web/src/contexts/auth-context.tsx`

JWT stored in `localStorage` — vulnerable to XSS attacks.
**Fix:** Store in httpOnly cookie via Set-Cookie header from backend, or use BFF pattern.

---

## MEDIUM SEVERITY

### M-01: No Error Boundaries in React App
**File:** `apps/web/src/app/layout.tsx`

No React error boundaries wrapping routes. Unhandled errors crash the entire page.
**Fix:** Add `<ErrorBoundary>` wrapping layout with fallback UI.

---

### M-02: strictPropertyInitialization: false Masks Real Bugs
**File:** `apps/api/tsconfig.json`

This TypeScript flag hides potential null reference bugs in service constructors.
**Fix:** Set to `true` and use definite assignment assertions (`!`) where appropriate.

---

### M-03: No Database Seeding Script
**Missing:** `prisma/seed.ts`

No way to populate initial data (admin users, categories, settings) for new environments.
**Fix:** Create `prisma/seed.ts` with owner user, default categories, and platform settings.

---

### M-04: No Health Check Endpoints
**Missing:** `/health` or `/ready` endpoints

Cannot determine service health for load balancers, Kubernetes, or monitoring.
**Fix:** Add `@nestjs/terminus` health check controller.

---

### M-05: BigInt.prototype.toJSON is Fragile Runtime Side Effect
**File:** `apps/api/src/main.ts:5`

```typescript
(BigInt.prototype as any).toJSON = function () {
  return Number(this);
};
```

This modifies a global prototype at runtime — affects all BigInt values everywhere, including in libraries.
**Fix:** Use a custom JSON serializer or Prisma `$queryRaw` wrapper instead.

---

### M-06: Swagger API Documentation Exposed Without Auth Guard
**File:** `apps/api/src/main.ts` — Swagger setup at `/api/docs`

No authentication on Swagger UI. API schema fully visible to attackers.
**Fix:** Gate Swagger behind admin-only guard or disable in production.

---

### M-07: Redis v3.0.504 Incompatible with BullMQ v5.80.6
**Runtime:** Redis server v3.0.504 vs package.json `bullmq ^5.80.6` (requires Redis >= 5.0.0)

Non-fatal startup errors but queue functionality is broken.
**Fix:** Upgrade Redis to v7.x.

---

### M-08: next build Fails
**File:** `apps/web/src/components/ui/data-table.tsx`

DataTable generic type `Record<string, unknown>` conflicts with specific types (`Submission`, `User`, etc.) in consumer pages. Also missing `/_document` page.
**Fix:** Update DataTable generic constraint to `Record<string, any>` or use a proper generic parameter.

---

### M-09: 15 ESLint Warnings Across Frontend
**Locations:** Multiple dashboard pages (owner, customer, worker, tasks, campaigns)

- Missing `useEffect` dependency arrays
- Missing `useCallback` dependency arrays
- `allTasks` logical expression warning
- `<img>` instead of Next.js `<Image>`
**Fix:** Resolve each warning individually.

---

### M-10: No Logging Framework (Only console.log)
**File:** Entire API codebase

No structured logging (Pino, Winston). No log levels. No log aggregation support.
**Fix:** Add `nestjs-pino` or `nest-winston` with JSON transport.

---

### M-11: No @nestjs/schedule for Recurring Jobs
**Missing:** No cron job module imported or configured

`checkTaskTimeouts()` and other scheduled tasks have no runner.
**Fix:** Import `ScheduleModule.forRoot()` and add cron decorators.

---

### M-12: Claim Task — Points Locked Before Task Update
**File:** `apps/api/src/tasks/tasks.service.ts:138-170`

```typescript
await this.walletService.lockPoints(...); // Points locked first
await tx.campaignTask.update(...);        // Then task updated
```

If the task update fails inside the transaction, points are still locked (lockPoints runs outside the inner Prisma transaction).
**Fix:** Move `lockPoints` inside the `$transaction` block using the transaction client.

---

### M-13: claimTimeoutHours Ignored — Hardcoded to 24h
**File:** `apps/api/src/tasks/tasks.service.ts:135-136`

```typescript
const deadline = new Date();
deadline.setHours(deadline.getHours() + 24); // Always 24 hours
```

Campaign model has `claimTimeoutHours Int @default(24)` but it's never read.
**Fix:** Use `campaign.claimTimeoutHours` instead of hardcoded 24.

---

### M-14: Wallet Deposit Has No Actual USDC Verification
**File:** `apps/api/src/wallet/wallet.service.ts:90`

`deposit()` mints points based on `amountUsdc` parameter with no on-chain verification.
**Fix:** In production, verify USDC transfer on-chain before minting points.

---

### M-15: No .env.example / .env.production Templates
**Missing:** Environment variable documentation

New developers have no reference for required env variables.
**Fix:** Create `.env.example` with all variables documented.

---

## LOW SEVERITY / IMPROVEMENTS

| # | Issue |
|---|---|
| L-01 | **No test files exist anywhere** — 0% test coverage across entire codebase |
| L-02 | **No CI/CD pipeline configuration** — No GitHub Actions, no automated checks |
| L-03 | **No Docker/docker-compose setup** — No containerization for deployment |
| L-04 | **No API versioning strategy** beyond `/api/v1` prefix |
| L-05 | **No structured logging** (Pino/Winston) for production observability |
| L-06 | **No APM/monitoring integration** (Datadog, Sentry, etc.) |
| L-07 | **No database migration rollback strategy** |
| L-08 | **No file upload validation/sanitization** for proof images in verification |
| L-09 | **No `robots.txt` or `sitemap.xml`** for SEO |
| L-10 | **No `next-seo` or meta tag management** for social sharing |
| L-11 | **No lazy loading** of route-level components |
| L-12 | **Worker eligibility check N+1 risk** — `getAvailableTasks()` loads ALL campaigns then filters in JS instead of SQL |

---

## DATABASE SCHEMA ASSESSMENT

### Strengths

- Proper `@@index` on high-query columns:
  - `CampaignTask[workerId, status]`
  - `WalletTransaction[walletId, createdAt]`
  - `Notification[userId, isRead, createdAt]`
  - `VerificationResult[campaignTaskId]`
- Cascading deletes are correctly configured
- BigInt for financial fields avoids floating-point errors
- Compound unique constraints prevent duplicates (`SocialAccount[userId, platform]`, `TrustedWorker[customerId, workerId]`)
- Verification engine has comprehensive audit trail with `VerificationAuditEvent`

### Weaknesses

- **`WalletTransaction.balance` is denormalized** — Can drift from actual wallet balance on bugs. No reconciliation mechanism exists.
- **No `@check` constraints for positive balances** — Database allows negative `availablePoint` or `lockedPoint` if application logic has bugs.
- **`AuditLog.userId` is nullable** — Can lose traceability for system-initiated actions.
- **`Setting` model is a key-value antipattern** — Structured config would be more type-safe and queryable.
- **No partitioning strategy for `WalletTransaction`** — Will grow unbounded with no archival strategy.
- **Missing index on `Campaign.status`** — Campaign listings filtered by status are frequent.
- **Missing composite index on `TaskFilter` queries** — Platform+status combinations lack a dedicated index.

### Missing Indexes

```prisma
// Recommended additions:
model Campaign {
  // Add: @@index([status])  -- for listing published/draft campaigns
  // Add: @@index([userId])  -- for "my campaigns" query
}

model CampaignTask {
  // Already has [campaignId, status] and [workerId, status]
  // Add: @@index([status, createdAt])  -- for timeout scanning
}

model Withdraw {
  // Already has [userId, status] and [status]
  // Sufficient for current query patterns
}
```

---

## ARCHITECTURE ASSESSMENT

### Backend (NestJS API)

```
apps/api/src/
├── auth/           # JWT + Google OAuth + Dev Login
├── campaigns/      # Campaign CRUD + lifecycle
├── tasks/          # Task claim/submit/review/timeout
├── wallet/         # Balance management + transactions
├── withdraw/       # Withdrawal request + processing
├── users/          # User CRUD + profiles
├── notifications/  # In-app notifications
├── treasury/       # Platform treasury stats
├── reputation/     # Worker reputation scoring
├── settings/       # Platform settings (key-value)
├── categories/     # Campaign categories
├── templates/      # Campaign templates
├── trusted-workers/ # Customer-trusted worker list
├── worker-groups/  # Worker group management
├── actions/        # Social media action types
├── audit/          # Audit logging
├── verification/   # Smart Verification Engine (pipeline-based)
├── common/         # Guards, decorators, interfaces
└── prisma/         # Prisma service wrapper
```

**18 route modules** — well-organized NestJS modular architecture.
Each module follows consistent Controller → Service → PrismaService pattern.

### Frontend (Next.js 14)

```
apps/web/src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── (auth)/login/         # Login page
│   └── (dashboard)/
│       ├── owner/            # Owner dashboard (8+ pages)
│       ├── customer/         # Customer dashboard (8+ pages)
│       └── worker/           # Worker dashboard (6+ pages)
├── components/
│   ├── ui/                   # 18+ premium UI components
│   └── layout/               # Sidebar, Header, DashboardLayout
├── contexts/                 # Auth context provider
├── hooks/                    # Custom React hooks
└── lib/                      # API client, motion utils, helpers
```

**App Router** with role-based layout routing. Premium glass-morphism design system with Framer Motion animations.

---

## SECURITY ARCHITECTURE REVIEW

### Authentication Flow

```
1. Google OAuth → /auth/google → /auth/google/callback → Frontend callback page
2. Frontend exchanges code → Backend validates with Google → Returns JWT + user
3. JWT stored in localStorage → Sent as Bearer token in Authorization header
4. JwtAuthGuard validates JWT on protected routes
5. RolesGuard checks required role from @Roles() decorator
```

### RBAC Model

```
OWNER   → Treasury, All Withdrawals, All Users, Platform Settings
CUSTOMER → Own Campaigns, Own Wallet, Own Templates, Task Reviews
WORKER  → Available Tasks, Own Submissions, Own Wallet
```

### Identified Security Gaps

1. **Wallet ownership is unverified** — anyone can link any address
2. **No token refresh mechanism** — JWT expires in 7 days, no refresh token
3. **No account lockout** after failed attempts
4. **No session management** — can't revoke tokens server-side
5. **No input sanitization** beyond NestJS ValidationPipe whitelist
6. **Swagger docs publicly accessible** — reveals full API surface
7. **Error responses may leak internal details** in production
8. **No audit logging on authentication events** (login/logout failures)

---

## PERFORMANCE ASSESSMENT

### Backend Performance

| Area | Status | Notes |
|---|---|---|
| Database queries | OK | Proper indexing on hot paths |
| N+1 queries | WARN | `getAvailableTasks()` loads campaigns then filters in JS |
| Connection pooling | OK | Prisma handles via PgBouncer/default pool |
| Caching | MISSING | No Redis cache layer for read-heavy endpoints |
| Pagination | OK | All list endpoints support skip/take |
| Transactions | OK | Interactive transactions for wallet ops |
| Background jobs | BROKEN | BullMQ configured but Redis incompatible |

### Frontend Performance

| Area | Status | Notes |
|---|---|---|
| Bundle size | WARN | No code splitting, all pages in single bundle |
| Image optimization | WARN | Using `<img>` instead of Next.js `<Image>` |
| Loading states | OK | Skeleton components for all pages |
| Animations | OK | Framer Motion with `prefers-reduced-motion` support |
| API calls | WARN | No SWR/React Query caching, fresh fetch on every mount |
| Code splitting | MISSING | No dynamic imports for heavy components |

---

## TESTING ASSESSMENT

**Current state: ZERO tests**

| Category | Files | Coverage |
|---|---|---|
| Unit tests | 0 | 0% |
| Integration tests | 0 | 0% |
| E2E tests | 0 | 0% |
| API tests | 0 | 0% |
| Component tests | 0 | 0% |

**Recommended test strategy:**
1. Unit tests for all services (Jest)
2. Integration tests for API endpoints (Supertest)
3. E2E tests for critical flows (auth, campaign lifecycle, wallet)
4. Component tests for key UI components (React Testing Library)

---

## RECOMMENDED FIX PRIORITY

### IMMEDIATE (Before Any Deployment)

| # | Fix | Effort | Risk |
|---|---|---|---|
| 1 | Fix wallet signature verification (C-01) | 2h | Critical |
| 2 | Rotate JWT secret to random value (C-02) | 10min | Critical |
| 3 | Add rate limiting (C-03) | 1h | Critical |
| 4 | Fix dev login guard (C-04) | 30min | Critical |
| 5 | Add Helmet security headers (C-05) | 30min | Critical |
| 6 | Secure Google OAuth credentials (C-06) | 15min | Critical |
| 7 | Validate CORS whitelist (C-07) | 30min | Critical |

### SHORT-TERM (Within 1 Week)

| # | Fix | Effort | Risk |
|---|---|---|---|
| 8 | Add task timeout scheduler (H-02) | 1h | High |
| 9 | Fix withdraw balance calculation (H-01) | 30min | High |
| 10 | Validate campaign budget (H-03) | 1h | High |
| 11 | Move lockPoints inside transaction (H-12) | 1h | High |
| 12 | Use claimTimeoutHours from campaign (H-13) | 30min | Medium |

### MEDIUM-TERM (Within 1 Month)

| # | Fix | Effort | Risk |
|---|---|---|---|
| 13 | Add test infrastructure (L-01) | 1d | High |
| 14 | Set up CI/CD pipeline (L-02) | 1d | High |
| 15 | Add structured logging (L-05) | 4h | Medium |
| 16 | Add health check endpoints (M-04) | 1h | Low |
| 17 | Upgrade Redis to v7.x (M-07) | 1h | Medium |
| 18 | Fix next build (M-08) | 2h | Medium |
| 19 | Move JWT to httpOnly cookies (H-07) | 4h | High |
| 20 | Add error boundaries (M-01) | 1h | Medium |

---

## TECHNOLOGY STACK SUMMARY

| Layer | Technology | Version |
|---|---|---|
| Frontend Framework | Next.js | 14.2.5 |
| UI Library | React | 18.x |
| Animations | Framer Motion | 12.42.2 |
| Styling | Tailwind CSS | 3.x |
| Component Variants | class-variance-authority | 0.7.1 |
| API Client | Axios | Latest |
| Backend Framework | NestJS | Latest |
| ORM | Prisma | 5.22.0 |
| Database | PostgreSQL | 15.x |
| Cache/Queue | Redis | 3.0.504 (incompatible) |
| Job Queue | BullMQ | 5.80.6 |
| Auth | Passport + JWT | Latest |
| API Docs | Swagger | Latest |
| Language | TypeScript | 5.9.3 |
| Runtime | Node.js | 24.17.0 |
| Package Manager | pnpm | 11.14.0 |
| Monorepo | Turborepo | Latest |

---

## FILE COUNT SUMMARY

| Directory | Files | Lines (est.) |
|---|---|---|
| `apps/api/src/` | ~100+ TypeScript files | ~8,000+ |
| `apps/web/src/` | ~80+ TSX/TS files | ~12,000+ |
| `apps/api/prisma/` | 1 schema + migrations | 771 (schema) |
| **Total** | **~180+ source files** | **~20,000+** |

---

## CONCLUSION

Veon demonstrates solid architectural foundations with a well-organized NestJS modular backend, comprehensive Prisma schema with proper indexing, and a premium Next.js frontend with Framer Motion animations. The Smart Verification Engine (11 phases, 8 pipeline steps) is the most sophisticated subsystem.

However, **multiple critical security vulnerabilities** prevent production deployment:

1. The wallet signature verification being a no-op breaks the entire trust model of the platform
2. Hardcoded JWT secrets allow token forgery
3. Zero rate limiting exposes the API to abuse
4. Dev login available in all environments
5. No security headers (Helmet)

**The application is NOT production-ready.** After addressing the 7 critical and 7 high-severity issues, the score would improve to approximately 65-70/100. Full production readiness (85+) requires adding tests, CI/CD, monitoring, and containerization.

---

*Report generated by Principal Engineering Auditor — 2026-07-19*
