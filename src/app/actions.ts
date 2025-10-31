
'use server';

import { z } from 'zod';
import { generateVerdict, type VerdictOutput } from '@/ai/flows/automated-verdict-generation';
import { incidentResponse, type IncidentResponseInput } from '@/ai/flows/incident-response-flow';


const ChatSchema = z.object({
  message: z.string().optional(),
  photoDataUri: z.string().optional(),
  timestamp: z.string().refine(val => !isNaN(parseInt(val, 10)), {
    message: 'Timestamp must be a number string.',
  }),
});

export type ChatState = {
  response?: VerdictOutput;
  error?: string;
  isImage?: boolean;
  timestamp?: number;
};

export async function chatAction(
  prevState: ChatState | undefined,
  formData: FormData
): Promise<ChatState> {
  const validatedFields = ChatSchema.safeParse({
    message: formData.get('message') as string | undefined,
    photoDataUri: formData.get('photoDataUri') as string | undefined,
    timestamp: formData.get('timestamp') as string,
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid message. ' + validatedFields.error.flatten().fieldErrors.timestamp?.[0] || '',
      timestamp: prevState?.timestamp
    };
  }

  const { message, photoDataUri, timestamp } = validatedFields.data;
  const numericTimestamp = parseInt(timestamp, 10);

  if (!message && !photoDataUri) {
    return {
      error: 'Please enter a message or upload an image.',
      timestamp: numericTimestamp,
    };
  }

  try {
    const verdict = await generateVerdict({ content: message, photoDataUri });
    return {
      response: verdict,
      isImage: !!photoDataUri,
      timestamp: numericTimestamp,
    };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      error: `An unexpected error occurred during analysis: ${errorMessage}`,
      timestamp: numericTimestamp,
    };
  }
}


const IncidentChatSchema = z.object({
  message: z.string(),
  history: z.string(), // JSON string of history
});

export type IncidentChatState = {
  response?: string;
  error?: string;
};

export async function incidentChatAction(
  prevState: IncidentChatState,
  formData: FormData
): Promise<IncidentChatState> {
  const validatedFields = IncidentChatSchema.safeParse({
    message: formData.get('message') as string,
    history: formData.get('history') as string,
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid input.',
    };
  }

  const { message, history } = validatedFields.data;

  if (!message) {
    return {
      error: 'Please enter a message.',
    };
  }

  try {
    const parsedHistory: IncidentResponseInput['history'] = JSON.parse(history);
    const aiResponse = await incidentResponse({ message, history: parsedHistory });
    return {
      response: aiResponse,
    };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      error: `An unexpected error occurred: ${errorMessage}`,
    };
  }
}

    