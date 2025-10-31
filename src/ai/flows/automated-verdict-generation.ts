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
      "A photo, screenshot, or QR code image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    )
    .optional(),
});
export type VerdictInput = z.infer<typeof VerdictInputSchema>;

const VerdictOutputSchema = z.object({
  riskLevel: z
    .enum(['Low', 'Medium', 'High'])
    .describe(
      'A risk meter classification. "Low" for safe content, "Medium" for suspicious content, and "High" for content that is very likely malicious.'
    ),
  verdictType: z
    .enum(['safe', 'phishing', 'scam', 'fraud', 'suspicious', 'malware'])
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
    .describe('A detailed summary explanation of the reasoning behind the verdict.'),
  threats: z
    .array(
      z.object({
        category: z
          .enum([
            'Link Mismatch',
            'Sense of Urgency',
            'Spelling/Grammar',
            'Generic Greeting',
            'Unusual Request',
            'Suspicious Link',
            'Malware Indicators',
            'Other',
          ])
          .describe('The specific category of the detected threat.'),
        description: z
          .string()
          .describe('A brief explanation of the specific threat found.'),
      })
    )
    .describe(
      'A breakdown of specific red flags or threats identified in the content.'
    ),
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

You will analyze the provided content (which could be text or an image of text/QR code) and determine if it is safe or if it matches a known threat pattern. Your response must be structured according to the output schema.

Assign a 'riskLevel' based on the severity and number of red flags.
- 'High': Almost certainly a malicious scam, phishing attempt, or malware. Use for content with critical red flags like mismatched links pointing to suspicious domains, direct requests for credentials, or clear impersonation.
- 'Medium': Has several suspicious indicators but isn't definitively malicious. This is for content that uses urgency, has grammatical errors, or makes unusual but not overtly dangerous requests.
- 'Low': Appears safe and has no significant red flags.

For the 'threats' array, identify and list each specific red flag you find. For each threat, provide the category and a short description.

Parameters to consider for your analysis:
- Link Mismatch: A link's display text is different from its actual URL.
- Suspicious Link: The link itself looks suspicious (e.g., weird domain, random characters).
- Sense of Urgency: The message creates a false sense of urgency.
- Sender Impersonation: The sender is pretending to be someone they are not (e.g., a bank, a government agency).
- Unusual Request: It asks for sensitive personal information, credentials, gift cards, or money transfers.
- Generic Greetings: It uses "Dear Customer" instead of a personal name.
- Grammar and Spelling: There are errors that a professional organization would not make.
- Malware Indicators: It asks to download unexpected attachments or contains scripts.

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
