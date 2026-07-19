import { Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { VerificationService } from './verification.service';
import { VerificationController } from './verification.controller';
import { VerificationAdminController } from './admin/verification-admin.controller';
import { PipelineOrchestrator } from './pipeline/pipeline.orchestrator';
import { RiskScorer } from './risk/risk-scorer';
import { ConfidenceScorer } from './confidence/confidence-scorer';
import { DecisionEngine } from './decision/decision-engine';
import { ImageAnalysisService } from './image/image-analysis.service';
import { OcrService } from './image/ocr.service';
import { PerceptualHashService } from './image/perceptual-hash.service';
import { DuplicateCheckService } from './duplicate/duplicate-check.service';
import { TrustScoreService } from './trust/trust-score.service';
import { BlacklistService } from './blacklist/blacklist.service';
import { WhitelistService } from './whitelist/whitelist.service';
import { DeviceFingerprintService } from './device-fingerprint/device-fingerprint.service';
import { FraudDetectorRegistry } from './fraud/fraud-detector.registry';
import { PlatformValidatorRegistry } from './validators/platform-validator.registry';
import { VerificationQueueService } from './queue/verification-queue.service';
import { VerificationQueueConsumer } from './queue/verification-queue.consumer';
import { OcrQueueConsumer } from './queue/ocr.queue.consumer';
import { ImageHashQueueConsumer } from './queue/image-hash.queue.consumer';
import { AiAnalysisQueueConsumer } from './queue/ai-analysis.queue.consumer';
import { VerificationCronService } from './cron/verification-cron.service';
import { VERIFICATION_CONFIG } from './config/verification.config';
// Pipeline steps
import { ValidationStep } from './pipeline/steps/validation.step';
import { FraudDetectionStep } from './pipeline/steps/fraud-detection.step';
import { DuplicateDetectionStep } from './pipeline/steps/duplicate-detection.step';
import { PlatformValidatorStep } from './pipeline/steps/platform-validator.step';
import { AiAnalysisStep } from './pipeline/steps/ai-analysis.step';
import { RiskScoringStep } from './pipeline/steps/risk-scoring.step';
import { ConfidenceScoringStep } from './pipeline/steps/confidence-scoring.step';
import { DecisionStep } from './pipeline/steps/decision.step';
// Fraud detectors
import { DuplicateScreenshotDetector } from './fraud/detectors/duplicate-screenshot.detector';
import { DuplicateUrlDetector } from './fraud/detectors/duplicate-url.detector';
import { DuplicateCommentDetector } from './fraud/detectors/duplicate-comment.detector';
import { IpAnalysisDetector } from './fraud/detectors/ip-analysis.detector';
import { DeviceFingerprintDetector } from './fraud/detectors/device-fingerprint.detector';
import { SocialAccountReuseDetector } from './fraud/detectors/social-account-reuse.detector';
import { WalletReuseDetector } from './fraud/detectors/wallet-reuse.detector';
import { BehavioralDetector } from './fraud/detectors/behavioral.detector';
import { VpnProxyTorDetector } from './fraud/detectors/vpn-proxy-tor.detector';
// Platform validators
import { TwitterValidator } from './validators/validators/twitter.validator';
import { InstagramValidator } from './validators/validators/instagram.validator';
import { TiktokValidator } from './validators/validators/tiktok.validator';
import { YoutubeValidator } from './validators/validators/youtube.validator';
import { FacebookValidator } from './validators/validators/facebook.validator';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: VERIFICATION_CONFIG.QUEUE.NAMES.VERIFICATION_PIPELINE },
      { name: VERIFICATION_CONFIG.QUEUE.NAMES.OCR_PROCESSING },
      { name: VERIFICATION_CONFIG.QUEUE.NAMES.IMAGE_HASHING },
      { name: VERIFICATION_CONFIG.QUEUE.NAMES.AI_ANALYSIS },
    ),
  ],
  controllers: [VerificationController, VerificationAdminController],
  providers: [
    VerificationService,
    PipelineOrchestrator,
    RiskScorer,
    ConfidenceScorer,
    DecisionEngine,
    ImageAnalysisService,
    OcrService,
    PerceptualHashService,
    DuplicateCheckService,
    TrustScoreService,
    BlacklistService,
    WhitelistService,
    DeviceFingerprintService,
    FraudDetectorRegistry,
    PlatformValidatorRegistry,
    VerificationQueueService,
    VerificationQueueConsumer,
    OcrQueueConsumer,
    ImageHashQueueConsumer,
    AiAnalysisQueueConsumer,
    VerificationCronService,
    // Pipeline steps
    ValidationStep,
    FraudDetectionStep,
    DuplicateDetectionStep,
    PlatformValidatorStep,
    AiAnalysisStep,
    RiskScoringStep,
    ConfidenceScoringStep,
    DecisionStep,
    // Fraud detectors
    DuplicateScreenshotDetector,
    DuplicateUrlDetector,
    DuplicateCommentDetector,
    IpAnalysisDetector,
    DeviceFingerprintDetector,
    SocialAccountReuseDetector,
    WalletReuseDetector,
    BehavioralDetector,
    VpnProxyTorDetector,
    // Platform validators
    TwitterValidator,
    InstagramValidator,
    TiktokValidator,
    YoutubeValidator,
    FacebookValidator,
  ],
  exports: [VerificationService, TrustScoreService, BlacklistService, WhitelistService, FraudDetectorRegistry, PlatformValidatorRegistry],
})
export class VerificationModule {
  constructor(
    private readonly fraudRegistry: FraudDetectorRegistry,
    private readonly platformRegistry: PlatformValidatorRegistry,
    // Inject all detectors for registration
    private readonly duplicateScreenshot: DuplicateScreenshotDetector,
    private readonly duplicateUrl: DuplicateUrlDetector,
    private readonly duplicateComment: DuplicateCommentDetector,
    private readonly ipAnalysis: IpAnalysisDetector,
    private readonly deviceFingerprint: DeviceFingerprintDetector,
    private readonly socialAccountReuse: SocialAccountReuseDetector,
    private readonly walletReuse: WalletReuseDetector,
    private readonly behavioral: BehavioralDetector,
    private readonly vpnProxyTor: VpnProxyTorDetector,
    // Inject all validators for registration
    private readonly twitterValidator: TwitterValidator,
    private readonly instagramValidator: InstagramValidator,
    private readonly tiktokValidator: TiktokValidator,
    private readonly youtubeValidator: YoutubeValidator,
    private readonly facebookValidator: FacebookValidator,
  ) {
    // Register fraud detectors
    this.fraudRegistry.register(this.duplicateScreenshot);
    this.fraudRegistry.register(this.duplicateUrl);
    this.fraudRegistry.register(this.duplicateComment);
    this.fraudRegistry.register(this.ipAnalysis);
    this.fraudRegistry.register(this.deviceFingerprint);
    this.fraudRegistry.register(this.socialAccountReuse);
    this.fraudRegistry.register(this.walletReuse);
    this.fraudRegistry.register(this.behavioral);
    this.fraudRegistry.register(this.vpnProxyTor);

    // Register platform validators
    this.platformRegistry.register(this.twitterValidator);
    this.platformRegistry.register(this.instagramValidator);
    this.platformRegistry.register(this.tiktokValidator);
    this.platformRegistry.register(this.youtubeValidator);
    this.platformRegistry.register(this.facebookValidator);
  }
}
