import { Injectable } from '@nestjs/common';
import { VERIFICATION_CONFIG } from '../config/verification.config';
import { FraudSignal, RiskFactor } from '../pipeline/pipeline.types';

@Injectable()
export class RiskScorer {
  private readonly config = VERIFICATION_CONFIG.SCORING.RISK;

  calculate(fraudSignals: FraudSignal[], riskFactors: RiskFactor[]): number {
    let totalRisk = 0;
    const signalScores = new Map<string, number>();

    // Score fraud signals
    for (const signal of fraudSignals) {
      const existing = signalScores.get(signal.signalType) || 0;
      signalScores.set(signal.signalType, existing + signal.severity);
    }

    // Map signal types to risk scores
    for (const [type, score] of signalScores) {
      switch (type) {
        case 'DUPLICATE_SCREENSHOT':
          totalRisk += Math.min(score, this.config.DUPLICATE_SCREENSHOT);
          break;
        case 'DUPLICATE_URL':
          totalRisk += Math.min(score, this.config.DUPLICATE_URL);
          break;
        case 'DUPLICATE_COMMENT':
          totalRisk += Math.min(score, this.config.DUPLICATE_COMMENT);
          break;
        case 'VPN':
          totalRisk += Math.min(score, this.config.VPN);
          break;
        case 'PROXY':
          totalRisk += Math.min(score, this.config.PROXY);
          break;
        case 'TOR':
          totalRisk += Math.min(score, this.config.TOR);
          break;
        case 'MULTIPLE_ACCOUNTS':
          totalRisk += Math.min(score, this.config.MULTIPLE_ACCOUNTS);
          break;
        case 'RAPID_SUBMISSION':
          totalRisk += Math.min(score, this.config.RAPID_SUBMISSION);
          break;
        case 'REPEATED_PATTERN':
          totalRisk += Math.min(score, this.config.REPEATED_PATTERN);
          break;
        case 'SUSPICIOUS_OCR':
          totalRisk += Math.min(score, this.config.SUSPICIOUS_OCR);
          break;
        case 'EDITED_SCREENSHOT':
          totalRisk += Math.min(score, this.config.EDITED_SCREENSHOT);
          break;
        default:
          totalRisk += Math.min(score, 20);
      }
    }

    // Add risk factors
    for (const factor of riskFactors) {
      totalRisk += factor.score;
    }

    return Math.min(totalRisk, this.config.MAX);
  }
}
