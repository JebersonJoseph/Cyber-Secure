'use server';

import { z } from 'zod';
import { analyzePhishingScam } from '@/ai/flows/analyze-phishing-scam';
import { generateThreatImage } from '@/ai/flows/generate-threat-image';

const FormSchema = z.object({
  text: z.string().optional(),
  image: z.instanceof(File).optional(),
});

export type AnalysisState = {
  result?: {
    isPhishing: boolean;
    reasoning: string;
    threatImage: string;
    submittedText?: string;
    submittedImage?: string;
  };
  error?: string;
  message?: string;
};

async function fileToDataUri(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return `data:${file.type};base64,${buffer.toString('base64')}`;
}

export async function analyzeContentAction(
  prevState: AnalysisState,
  formData: FormData
): Promise<AnalysisState> {
  const validatedFields = FormSchema.safeParse({
    text: formData.get('text') as string,
    image: formData.get('image') as File,
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid input data.',
    };
  }

  const { text, image } = validatedFields.data;

  if (!text && (!image || image.size === 0)) {
    return {
      error: 'Please provide text or an image to analyze.',
    };
  }
  
  if (image && image.size > 4 * 1024 * 1024) { // 4MB limit
      return {
          error: 'Image file size must be less than 4MB.',
      }
  }

  try {
    let imageUri: string | undefined;
    if (image && image.size > 0) {
      imageUri = await fileToDataUri(image);
    }
    
    const analysisResult = await analyzePhishingScam({
      text: text,
      imageUri: imageUri,
    });
    
    if (!analysisResult) {
        return { error: 'Analysis failed to produce a result. The AI model may be unavailable.' };
    }

    const verdict = analysisResult.isPhishing ? 'Danger' : 'Secure';
    
    const threatImageResult = await generateThreatImage({ verdict });

    if (!threatImageResult || !threatImageResult.imageUrl) {
        return { error: 'Failed to generate threat image. The AI model may be unavailable.' };
    }

    return {
      result: {
        isPhishing: analysisResult.isPhishing,
        reasoning: analysisResult.reasoning,
        threatImage: threatImageResult.imageUrl,
        submittedText: text,
        submittedImage: imageUri,
      },
    };
  } catch (e) {
    console.error(e);
    // This will catch network errors or errors from the AI flow itself
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      error: `An unexpected error occurred during analysis: ${errorMessage}`,
    };
  }
}
