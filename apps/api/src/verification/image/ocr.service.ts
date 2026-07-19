import { Injectable, Logger } from '@nestjs/common';
import { OcrResult } from '../pipeline/pipeline.types';

@Injectable()
export class OcrService {
  private readonly logger = new Logger(OcrService.name);

  async extractText(imageUrl: string): Promise<OcrResult> {
    // In production, integrate with Tesseract.js or cloud OCR API
    // For now, return a mock result
    this.logger.log(`OCR extraction requested for: ${imageUrl}`);
    
    return {
      text: '',
      confidence: 0,
      extractedFields: {},
    };
  }

  async compareWithExpected(
    ocrText: string,
    expectedData: Record<string, any>,
  ): Promise<{ match: boolean; discrepancies: string[] }> {
    const discrepancies: string[] = [];
    
    if (expectedData.username) {
      const username = expectedData.username as string;
      if (!ocrText.toLowerCase().includes(username.toLowerCase())) {
        discrepancies.push(`Username "${username}" not found in OCR text`);
      }
    }

    if (expectedData.action) {
      const action = expectedData.action as string;
      // Check if the action type is mentioned
      if (!ocrText.toLowerCase().includes(action.toLowerCase())) {
        discrepancies.push(`Action "${action}" not verified in OCR text`);
      }
    }

    return {
      match: discrepancies.length === 0,
      discrepancies,
    };
  }
}
