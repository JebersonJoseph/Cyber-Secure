'use server';
/**
 * @fileOverview An AI agent that generates automated verdicts on content safety.
 *
 * - generateVerdict - A function that generates a verdict on whether content is safe or dangerous.
 * - VerdictInput - The input type for the generateVerdict function.
 * - VerdictOutput - The return type for the generateVerdict function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerdictInputSchema = z.object({
  content: z.string().describe('The content to analyze for safety.'),
});
export type VerdictInput = z.infer<typeof VerdictInputSchema>;

const VerdictOutputSchema = z.object({
  isSafe: z.boolean().describe('Whether the content is safe or dangerous.'),
  reasoning: z.string().describe('The reasoning behind the verdict.'),
});
export type VerdictOutput = z.infer<typeof VerdictOutputSchema>;

export async function generateVerdict(input: VerdictInput): Promise<VerdictOutput> {
  return automatedVerdictGenerationFlow(input);
}

const verdictPrompt = ai.definePrompt({
  name: 'verdictPrompt',
  input: {schema: VerdictInputSchema},
  output: {schema: VerdictOutputSchema},
  prompt: `You are an AI agent specializing in cybersecurity.

You will analyze the provided content and determine if it is safe or dangerous.
Provide a verdict and the reasoning behind your decision.

Content: {{{content}}}
`,
});

const automatedVerdictGenerationFlow = ai.defineFlow(
  {
    name: 'automatedVerdictGenerationFlow',
    inputSchema: VerdictInputSchema,
    outputSchema: VerdictOutputSchema,
  },
  async input => {
    const {output} = await verdictPrompt(input);
    return output!;
  }
);
