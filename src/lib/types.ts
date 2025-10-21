import type { ExtractReceiptDataOutput } from '@/ai/flows/extract-receipt-data';

export type Receipt = ExtractReceiptDataOutput & {
  id?: string;
  imageUrl: string;
};
