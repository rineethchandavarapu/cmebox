import { GoogleGenAI } from '@google/genai';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set.');
  }
  return new GoogleGenAI({ apiKey });
}

export async function getEmbeddings(texts: string[]): Promise<number[][]> {
  const ai = getClient();
  try {
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: texts,
    });

    if (!response.embeddings) {
      throw new Error('No embeddings returned from Gemini API.');
    }

    return response.embeddings.map((e) => e.values || []);
  } catch (error) {
    console.error('Failed to get embeddings:', error);
    throw error;
  }
}

export async function generateContent(prompt: string, temperature: number = 0.2): Promise<string> {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature,
        maxOutputTokens: 1500,
      },
    });

    return response.text || '';
  } catch (error) {
    console.error('Failed to generate content:', error);
    throw error;
  }
}
