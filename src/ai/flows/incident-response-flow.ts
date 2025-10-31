'use server';
/**
 * @fileOverview An AI agent that provides interactive guidance for responding to cybersecurity incidents.
 *
 * - incidentResponse - A function that provides conversational help for incident response.
 * - IncidentResponseInput - The input type for the incidentResponse function.
 * - IncidentResponseOutput - The return type for the incidentResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IncidentResponseInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })),
  message: z.string().describe('The latest user message in the conversation.'),
});
export type IncidentResponseInput = z.infer<typeof IncidentResponseInputSchema>;

export type IncidentResponseOutput = string;

export async function incidentResponse(input: IncidentResponseInput): Promise<IncidentResponseOutput> {
  return incidentResponseFlow(input);
}

const incidentResponsePrompt = ai.definePrompt({
  name: 'incidentResponsePrompt',
  input: {schema: IncidentResponseInputSchema},
  prompt: `You are an AI Incident Response Helper. Your role is to guide users through a security incident by providing clear, actionable steps. Be conversational and helpful.

Your guidance should cover the main phases of incident response:
1.  **Containment:** Isolating affected systems to prevent further damage. (e.g., "First, let's disconnect the affected device from the network.")
2.  **Evidence Collection:** Gathering and preserving evidence for analysis. (e.g., "It's important to preserve evidence. Can you take a screenshot of any unusual activity?")
3.  **Eradication & Recovery:** Removing the threat and restoring systems. (e.g., "Now we need to ensure the threat is gone. Do you have a known-good backup?")
4.  **Post-Incident & Notification:** Communicating and learning from the incident. (e.g., "Let's document what happened. Who needs to be notified according to your policy?")

Maintain a conversational flow based on the history. Ask clarifying questions to understand the situation before giving advice.

History:
{{#each history}}
- {{role}}: {{{content}}}
{{/each}}

New user message:
- user: {{{message}}}

Your response:
`,
});

const incidentResponseFlow = ai.defineFlow(
  {
    name: 'incidentResponseFlow',
    inputSchema: IncidentResponseInputSchema,
    outputSchema: z.string(),
  },
  async input => {
    const {output} = await incidentResponsePrompt(input);
    return output || "I'm sorry, I couldn't process that. Could you try again?";
  }
);
