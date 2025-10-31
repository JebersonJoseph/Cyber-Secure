'use server';

/**
 * @fileOverview A flow to generate a threat image based on the analysis results.
 *
 * - generateThreatImage - A function that generates a threat image.
 * - GenerateThreatImageInput - The input type for the generateThreatImage function.
 * - GenerateThreatImageOutput - The return type for the generateThreatImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateThreatImageInputSchema = z.object({
  verdict: z
    .enum(['Danger', 'Secure'])
    .describe('The verdict of the analysis (Danger or Secure).'),
});
export type GenerateThreatImageInput = z.infer<typeof GenerateThreatImageInputSchema>;

const GenerateThreatImageOutputSchema = z.object({
  imageUrl: z
    .string()
    .describe(
      "The URL of the generated threat image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
});
export type GenerateThreatImageOutput = z.infer<typeof GenerateThreatImageOutputSchema>;

export async function generateThreatImage(
  input: GenerateThreatImageInput
): Promise<GenerateThreatImageOutput> {
  return generateThreatImageFlow(input);
}

const generateThreatImageFlow = ai.defineFlow(
  {
    name: 'generateThreatImageFlow',
    inputSchema: GenerateThreatImageInputSchema,
    outputSchema: GenerateThreatImageOutputSchema,
  },
  async input => {
    let imageUrl: string;

    if (input.verdict === 'Danger') {
      imageUrl = 'https://picsum.photos/seed/danger/256/256';
    } else {
      imageUrl = 'https://picsum.photos/seed/secure/256/256';
    }

    // Since we are not generating a data URI anymore, we need to fetch the image and convert it.
    const response = await fetch(imageUrl);
    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    const mime = response.headers.get('content-type') || 'image/jpeg';
    const dataUri = `data:${mime};base64,${base64}`;

    return {imageUrl: dataUri};
  }
);
