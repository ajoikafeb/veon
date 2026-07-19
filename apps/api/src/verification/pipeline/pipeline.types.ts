import { VerificationCheckpoint, VerificationMode, VerificationStatus, SocialPlatform, FraudSignalType } from '@prisma/client';

export interface PipelineContext {
  verificationId: string;
  campaignTaskId: string;
  workerId: string;
  campaignId: string;
  campaign: any; // Campaign with template
  worker: any; // User with trustScore, identityTier, reputationScore
  proofData: Record<string, any>;
  socialAccounts: any[];
  mode: VerificationMode;
  platform: SocialPlatform;
  checkpoints: Map<VerificationCheckpoint, CheckpointResult>;
  imageAnalyses: any[];
  fraudSignals: any[];
  riskFactors: any[];
  startTime: Date;
}

export interface CheckpointResult {
  checkpoint: VerificationCheckpoint;
  status: 'PASSED' | 'FAILED' | 'SKIPPED' | 'PENDING';
  score: number;
  details: Record<string, any>;
  error?: string;
  startedAt: Date;
  completedAt?: Date;
}

export interface VerificationDecision {
  action: 'APPROVE' | 'REVIEW' | 'REJECT' | 'FREEZE';
  reason: string;
  shouldFreeze: boolean;
  shouldNotifyAdmin: boolean;
}

export interface FraudSignal {
  signalType: FraudSignalType;
  severity: number;
  description: string;
  source: string;
  metadata?: Record<string, any>;
}

export interface RiskFactor {
  factor: string;
  score: number;
  description?: string;
  metadata?: Record<string, any>;
}

export interface DuplicateMatch {
  matchType: string;
  confidence: number;
  matchedValue?: string;
  duplicateOfId?: string;
  duplicateOfProofId?: string;
  metadata?: Record<string, any>;
}

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  platformId?: string;
  error?: string;
}

export interface UsernameValidationResult {
  valid: boolean;
  profileExists: boolean;
  displayName?: string;
  error?: string;
}

export interface PostExistenceResult {
  exists: boolean;
  postedAt?: Date;
  content?: string;
  error?: string;
}

export interface EngagementResult {
  completed: boolean;
  actionType?: string;
  timestamp?: Date;
  error?: string;
}

export interface PostMetadata {
  postId: string;
  authorId?: string;
  content?: string;
  postedAt?: Date;
  mediaUrls?: string[];
}

export interface ImageAnalysisResult {
  imageUrl: string;
  phash?: string;
  md5Hash?: string;
  fileSize?: number;
  dimensions?: string;
  ocrText?: string;
  ocrConfidence?: number;
  isEdited: boolean;
  metadata?: Record<string, any>;
}

export interface OcrResult {
  text: string;
  confidence: number;
  extractedFields: Record<string, string>;
}

export interface IPipelineStep {
  readonly checkpoint: VerificationCheckpoint;
  readonly isAsync: boolean;
  execute(context: PipelineContext): Promise<CheckpointResult>;
}
