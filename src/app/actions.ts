"use server";

import { extractReceiptData, type ExtractReceiptDataInput, type ExtractReceiptDataOutput } from '@/ai/flows/extract-receipt-data';

export async function extractDataFromReceipt(
  input: ExtractReceiptDataInput
): Promise<{ data: ExtractReceiptDataOutput | null; error: string | null }> {
  try {
    // Basic validation for data URI
    if (!input.receiptDataUri.startsWith('data:image/')) {
        return { data: null, error: 'Invalid file format. Please upload an image.' };
    }
    const data = await extractReceiptData(input);
    return { data, error: null };
  } catch (e) {
    console.error(e);
    // Provide a more user-friendly error message
    return { data: null, error: 'Failed to extract data from the receipt. The image might be unclear or the format not recognized. Please try again with a clearer picture.' };
  }
}
