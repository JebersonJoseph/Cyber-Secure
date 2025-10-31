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
      'The URL of the generated threat image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type GenerateThreatImageOutput = z.infer<typeof GenerateThreatImageOutputSchema>;

export async function generateThreatImage(
  input: GenerateThreatImageInput
): Promise<GenerateThreatImageOutput> {
  return generateThreatImageFlow(input);
}

const generateThreatImagePrompt = ai.definePrompt({
  name: 'generateThreatImagePrompt',
  input: {schema: GenerateThreatImageInputSchema},
  output: {schema: GenerateThreatImageOutputSchema},
  prompt: `Generate an image representing the threat level based on the verdict: {{{verdict}}}.

  If the verdict is "Danger", create an image that evokes a sense of high risk and urgency, incorporating elements like warning signs, malicious symbols, or compromised systems.
  If the verdict is "Secure", create an image that conveys safety and protection, using elements like shields, locks, or secure networks.
  The image should be returned as a data URI.
  `,
});

const generateThreatImageFlow = ai.defineFlow(
  {
    name: 'generateThreatImageFlow',
    inputSchema: GenerateThreatImageInputSchema,
    outputSchema: GenerateThreatImageOutputSchema,
  },
  async input => {
    const {
      media: {url: imageUrl},
    } = await ai.generate({
      prompt: `Generate an image based on the following description: ${generateThreatImagePrompt.prompt(input)}`,
      model: 'googleai/imagen-4.0-fast-generate-001',
    });

    return {imageUrl: imageUrl!};
  }
);
