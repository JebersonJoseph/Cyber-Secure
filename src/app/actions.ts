'use server';

import { z } from 'zod';
import { generateVerdict } from '@/ai/flows/automated-verdict-generation';

const ChatSchema = z.object({
  message: z.string(),
});

export type ChatState = {
  response?: {
    isSafe: boolean;
    reasoning: string;
  };
  error?: string;
};

export async function chatAction(
  prevState: ChatState,
  formData: FormData
): Promise<ChatState> {
  const validatedFields = ChatSchema.safeParse({
    message: formData.get('message') as string,
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid message.',
    };
  }

  const { message } = validatedFields.data;

  if (!message) {
    return {
      error: 'Please enter a message.',
    };
  }

  try {
    const verdict = await generateVerdict({ content: message });
    return {
      response: {
        isSafe: verdict.isSafe,
        reasoning: verdict.reasoning,
      },
    };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      error: `An unexpected error occurred during analysis: ${errorMessage}`,
    };
  }
}
