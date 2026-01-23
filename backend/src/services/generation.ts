import { GoogleGenAI } from '@google/genai';
import { loadEnv } from '../config/env.js';

const env = loadEnv();
const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

export const generateChatReply = async (prompt: string, model: 'pro' | 'flash' | 'lite') => {
  const modelName = model === 'flash'
    ? 'gemini-3-flash-preview'
    : model === 'lite'
      ? 'gemini-flash-lite-latest'
      : 'gemini-3-pro-preview';

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      systemInstruction: 'You are a helpful, harmless, and honest AI assistant named Gemini.',
    },
  });

  return response.text || "I couldn't generate a response.";
};

export const generatePresentationHtml = async (prompt: string, templateId: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate a single-file HTML presentation about: "${prompt}". Use Tailwind CSS via CDN. Theme: ${templateId}. Return only HTML.`,
  });

  let text = response.text || '';
  if (text.startsWith('```html')) text = text.slice(7);
  if (text.startsWith('```')) text = text.slice(3);
  if (text.endsWith('```')) text = text.slice(0, -3);
  return text.trim();
};
