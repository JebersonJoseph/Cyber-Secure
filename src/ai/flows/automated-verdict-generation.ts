'use server';
/**
 * @fileOverview An AI agent that generates automated verdicts on content safety, specializing in phishing, scam, and fraud detection.
 *
 * - generateVerdict - A function that generates a verdict on whether content is safe or dangerous.
 * - VerdictInput - The input type for the generateVerdict function.
 * - VerdictOutput - The return type for the generateVerdict function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerdictInputSchema = z.object({
  content: z.string().describe('The text content to analyze for safety.').optional(),
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ).optional(),
});
export type VerdictInput = z.infer<typeof VerdictInputSchema>;

const VerdictOutputSchema = z.object({
  isSafe: z
    .boolean()
    .describe(
      'A simple boolean verdict. True if the content is safe, false if it contains any threat.'
    ),
  verdictType: z
    .enum(['safe', 'phishing', 'scam', 'fraud', 'suspicious'])
    .describe(
      'The specific type of verdict. "suspicious" is used for content that is not clearly malicious but warrants caution.'
    ),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe(
      'The confidence level of the verdict, from 0.0 (not confident) to 1.0 (very confident).'
    ),
  reasoning: z
    .string()
    .describe('A detailed explanation of the reasoning behind the verdict.'),
});
export type VerdictOutput = z.infer<typeof VerdictOutputSchema>;

export async function generateVerdict(input: VerdictInput): Promise<VerdictOutput> {
  return automatedVerdictGenerationFlow(input);
}

const verdictPrompt = ai.definePrompt({
  name: 'verdictPrompt',
  input: {schema: VerdictInputSchema},
  output: {schema: VerdictOutputSchema},
  prompt: `You are a Cyber Aware Assistant specializing in cybersecurity, with an expertise in detecting phishing, scams, and fraudulent content.

You will analyze the provided content and determine if it is safe or if it matches a known threat pattern.
Your response must be structured according to the output schema.

Parameters to consider for your analysis:
- Urgency: Does the message create a false sense of urgency?
- Sender: Is the sender pretending to be someone they are not (e.g., a bank, a government agency)?
- Links: Are there suspicious links? (Do not click them, but analyze their appearance).
- Attachments: Does it ask the user to download or open unexpected attachments?
- Requests for Information: Does it ask for sensitive personal or financial information?
- Generic Greetings: Does it use generic greetings like "Dear Customer"?
- Grammar and Spelling: Are there errors that a professional organization would not make?

Based on these parameters, provide a verdict, a confidence score, the type of threat, and the reasoning for your decision.

{{#if content}}
Content: {{{content}}}
{{/if}}
{{#if photoDataUri}}
Photo: {{media url=photoDataUri}}
{{/if}}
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
