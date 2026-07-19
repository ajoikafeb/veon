import { Injectable } from '@nestjs/common';
import { FraudSignalType } from '@prisma/client';
import { IFraudDetector } from '../fraud-detector.interface';
import { PipelineContext, FraudSignal } from '../../pipeline/pipeline.types';
import { DeviceFingerprintService } from '../../device-fingerprint/device-fingerprint.service';

@Injectable()
export class DeviceFingerprintDetector implements IFraudDetector {
  readonly name = 'Device Fingerprint Detector';
  readonly signalType = FraudSignalType.DEVICE_FINGERPRINT_REUSE;
  readonly weight = 40;

  constructor(private readonly fingerprintService: DeviceFingerprintService) {}

  async detect(context: PipelineContext): Promise<FraudSignal | null> {
    const metadata = context.proofData.metadata || {};
    const fingerprint = metadata.deviceFingerprint;
    if (!fingerprint) return null;

    const users = await this.fingerprintService.findUsersByFingerprint(fingerprint);
    const otherUsers = users.filter(u => u !== context.workerId);

    if (otherUsers.length > 0) {
      return {
        signalType: this.signalType,
        severity: this.weight,
        description: `Device fingerprint shared with ${otherUsers.length} other account(s)`,
        source: this.name,
        metadata: { fingerprint, otherUserIds: otherUsers },
      };
    }
    return null;
  }
}
