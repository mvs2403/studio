'use server';

/**
 * @fileOverview This flow extracts data (date, amount, location, odometer, liters) from a petrol receipt image.
 *
 * - extractReceiptData - A function that handles the receipt data extraction process.
 * - ExtractReceiptDataInput - The input type for the extractReceiptData function.
 * - ExtractReceiptDataOutput - The return type for the extractReceiptData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractReceiptDataInputSchema = z.object({
  receiptDataUri: z
    .string()
    .describe(
      "A photo of a petrol receipt, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractReceiptDataInput = z.infer<typeof ExtractReceiptDataInputSchema>;

const ExtractReceiptDataOutputSchema = z.object({
  date: z.string().describe('The date on the receipt (YYYY-MM-DD).'),
  amount: z.number().describe('The total amount spent on petrol.'),
  location: z.string().describe('The name of the petrol station.'),
  currency: z.string().describe('The currency of the amount spent.'),
  odometer: z.number().describe('The odometer reading from the receipt.'),
  liters: z.number().describe('The volume of fuel in liters.'),
});
export type ExtractReceiptDataOutput = z.infer<typeof ExtractReceiptDataOutputSchema>;

export async function extractReceiptData(input: ExtractReceiptDataInput): Promise<ExtractReceiptDataOutput> {
  return extractReceiptDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractReceiptDataPrompt',
  input: {schema: ExtractReceiptDataInputSchema},
  output: {schema: ExtractReceiptDataOutputSchema},
  prompt: `You are an expert AI assistant specializing in extracting data from petrol receipts in South Africa.

  Given the image of the receipt, extract the following information:

  - Date: The date on the receipt (YYYY-MM-DD).
  - Amount: The total amount spent on petrol.
  - Location: The name of the petrol station.
  - Currency: The currency of the amount spent.
  - Odometer: The odometer or mileage reading from the receipt.
  - Liters: The volume of fuel purchased in liters.

  Receipt Image: {{media url=receiptDataUri}}

  Return the data in JSON format.
  `,
});

const extractReceiptDataFlow = ai.defineFlow(
  {
    name: 'extractReceiptDataFlow',
    inputSchema: ExtractReceiptDataInputSchema,
    outputSchema: ExtractReceiptDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
