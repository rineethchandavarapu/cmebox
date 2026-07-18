import pdf from 'pdf-parse';

export async function extractTextFromPdf(fileBuffer: Buffer): Promise<{ text: string; pageCount: number }> {
  try {
    const data = await pdf(fileBuffer);
    return {
      text: data.text || '',
      pageCount: data.numpages || 1,
    };
  } catch (error) {
    console.error('Failed to parse PDF:', error);
    throw new Error('Could not parse PDF document.');
  }
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
