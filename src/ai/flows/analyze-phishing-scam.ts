'use server';
/**
 * @fileOverview Analyzes text and images for potential phishing attempts or scams.
 *
 * - analyzePhishingScam - A function that analyzes content for phishing attempts or scams.
 * - AnalyzePhishingScamInput - The input type for the analyzePhishingScam function.
 * - AnalyzePhishingScamOutput - The return type for the analyzePhishingScam function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePhishingScamInputSchema = z.object({
  text: z.string().optional().describe('The text to analyze.'),
  imageUri: z
    .string()
    .optional()
    .describe(
      "An image to analyze, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzePhishingScamInput = z.infer<typeof AnalyzePhishingScamInputSchema>;

const AnalyzePhishingScamOutputSchema = z.object({
  isPhishing: z.boolean().describe('Whether the content is likely a phishing attempt or scam.'),
  reasoning: z.string().describe('The reasoning behind the verdict.'),
});
export type AnalyzePhishingScamOutput = z.infer<typeof AnalyzePhishingScamOutputSchema>;

export async function analyzePhishingScam(input: AnalyzePhishingScamInput): Promise<AnalyzePhishingScamOutput> {
  return analyzePhishingScamFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePhishingScamPrompt',
  input: {schema: AnalyzePhishingScamInputSchema},
  output: {schema: AnalyzePhishingScamOutputSchema},
  prompt: `You are an expert cybersecurity analyst specializing in detecting phishing attempts and scams.\n\nYou will analyze the provided text and image (if any) to determine if it is a phishing attempt or scam. Provide a reasoning for your verdict.\n\nConsider the following factors:\n- Suspicious links or URLs\n- Grammatical errors and typos\n- Urgent or threatening language\n- Requests for sensitive information\n- Unusual sender or domain\n- Image content (if provided): Look for logos, branding, or other visual cues that might indicate a phishing attempt.\n\nText: {{{text}}}\n\n{{#if imageUri}}\nImage: {{media url=imageUri}}\n{{/if}}\n\nBased on your analysis, determine if the content is likely a phishing attempt or scam.\nSet the isPhishing output field accordingly. Provide detailed reasoning in the reasoning output field.
`,
});

const analyzePhishingScamFlow = ai.defineFlow(
  {
    name: 'analyzePhishingScamFlow',
    inputSchema: AnalyzePhishingScamInputSchema,
    outputSchema: AnalyzePhishingScamOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
