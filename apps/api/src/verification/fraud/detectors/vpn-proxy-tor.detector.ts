import { Injectable } from '@nestjs/common';
import { FraudSignalType } from '@prisma/client';
import { IFraudDetector } from '../fraud-detector.interface';
import { PipelineContext, FraudSignal } from '../../pipeline/pipeline.types';

@Injectable()
export class VpnProxyTorDetector implements IFraudDetector {
  readonly name = 'VPN/Proxy/TOR Detector';
  readonly signalType = FraudSignalType.VPN;
  readonly weight = 15;

  async detect(context: PipelineContext): Promise<FraudSignal | null> {
    const metadata = context.proofData.metadata || {};
    const ip = metadata.ipAddress;
    if (!ip) return null;

    // In production, integrate with IP quality service (e.g., ipqualityscore, maxmind)
    // For now, check against known datacenter IP ranges (simplified)
    const isVpn = this.checkVpn(ip);
    const isProxy = this.checkProxy(ip);
    const isTor = this.checkTor(ip);

    if (isTor) {
      return {
        signalType: FraudSignalType.TOR,
        severity: 25,
        description: 'TOR exit node detected',
        source: this.name,
        metadata: { ip, type: 'tor' },
      };
    }

    if (isProxy) {
      return {
        signalType: FraudSignalType.PROXY,
        severity: 15,
        description: 'Proxy server detected',
        source: this.name,
        metadata: { ip, type: 'proxy' },
      };
    }

    if (isVpn) {
      return {
        signalType: FraudSignalType.VPN,
        severity: 15,
        description: 'VPN connection detected',
        source: this.name,
        metadata: { ip, type: 'vpn' },
      };
    }

    return null;
  }

  private checkVpn(ip: string): boolean {
    // Simplified check — in production use IP quality API
    const datacenterPrefixes = ['10.', '172.16.', '192.168.'];
    return datacenterPrefixes.some(p => ip.startsWith(p));
  }

  private checkProxy(ip: string): boolean {
    return false; // Placeholder
  }

  private checkTor(ip: string): boolean {
    return false; // Placeholder — in production, check against Tor exit node list
  }
}
