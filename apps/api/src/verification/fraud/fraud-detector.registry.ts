import { Injectable, Logger } from '@nestjs/common';
import { IFraudDetector } from './fraud-detector.interface';
import { FraudSignalType } from '@prisma/client';

@Injectable()
export class FraudDetectorRegistry {
  private readonly logger = new Logger(FraudDetectorRegistry.name);
  private readonly detectors = new Map<FraudSignalType, IFraudDetector>();

  register(detector: IFraudDetector) {
    this.detectors.set(detector.signalType, detector);
    this.logger.log(`Registered fraud detector: ${detector.name}`);
  }

  get(signalType: FraudSignalType): IFraudDetector | undefined {
    return this.detectors.get(signalType);
  }

  getAll(): IFraudDetector[] {
    return Array.from(this.detectors.values());
  }

  getSignalTypes(): FraudSignalType[] {
    return Array.from(this.detectors.keys());
  }
}
