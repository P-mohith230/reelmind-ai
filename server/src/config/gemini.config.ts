import { GoogleGenerativeAI, GenerativeModel, SchemaType } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || '';

let genAI: GoogleGenerativeAI | null = null;
if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
}

export function isGeminiConfigured(): boolean {
  return !!apiKey && apiKey.trim().length > 0;
}

export function getGeminiModel(modelPreference: string = 'gemini-3.6-flash'): GenerativeModel | null {
  if (process.env.DISABLE_GEMINI_IN_TESTS === 'true') {
    return null;
  }
  if (!genAI) {
    if (apiKey) {
      genAI = new GoogleGenerativeAI(apiKey);
    } else {
      return null;
    }
  }

  let resolvedModel = 'gemini-3.6-flash';
  if (modelPreference.includes('3.7')) {
    resolvedModel = 'gemini-3.7-flash';
  } else if (modelPreference.includes('3.5')) {
    resolvedModel = 'gemini-3.5-flash';
  } else {
    resolvedModel = 'gemini-3.6-flash';
  }

  return genAI.getGenerativeModel({ model: resolvedModel });
}

export async function generateStructuredJson<T>(
  model: GenerativeModel,
  systemInstruction: string,
  userPrompt: string,
  responseSchema?: any,
  maxRetries: number = 2
): Promise<T> {
  const generationConfig: any = {
    temperature: 0.2,
    responseMimeType: 'application/json',
  };

  if (responseSchema) {
    generationConfig.responseSchema = responseSchema;
  }

  let lastError: any = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent({
        contents: [
          {
            role: 'user',
            parts: [
              { text: `SYSTEM INSTRUCTIONS:\n${systemInstruction}\n\nUSER PROMPT:\n${userPrompt}` }
            ]
          }
        ],
        generationConfig
      });

      const responseText = result.response.text();
      return JSON.parse(responseText) as T;
    } catch (error: any) {
      lastError = error;
      console.warn(`[GeminiConfig] Attempt ${attempt} failed: ${error.message || error}`);
      if (attempt < maxRetries) {
        // Wait 1 second before retrying
        await new Promise(res => setTimeout(res, 1000));
      }
    }
  }

  throw new Error(`Gemini structured generation failed after ${maxRetries} attempts: ${lastError}`);
}
