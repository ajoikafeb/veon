import { FraudSignalType } from '@prisma/client';
import { PipelineContext, FraudSignal } from '../pipeline/pipeline.types';

export interface IFraudDetector {
  readonly name: string;
  readonly signalType: FraudSignalType;
  readonly weight: number;
  detect(context: PipelineContext): Promise<FraudSignal | null>;
}
