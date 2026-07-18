import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';

export interface ExtractResult {
  text: string;
  pageCount: number;
}

// Supported MIME types and extensions
export const SUPPORTED_EXTENSIONS = [
  '.pdf', '.docx', '.doc', '.txt', '.md', '.csv', '.xlsx', '.xls',
];

export const SUPPORTED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
];

export function getFileExtension(filename: string): string {
  return filename.toLowerCase().slice(filename.lastIndexOf('.')).trim();
}

export function isSupportedFile(filename: string): boolean {
  return SUPPORTED_EXTENSIONS.includes(getFileExtension(filename));
}

// ── PDF ──────────────────────────────────────────────────────────────────────
async function extractPdf(buffer: Buffer): Promise<ExtractResult> {
  const data = await pdf(buffer);
  return { text: data.text || '', pageCount: data.numpages || 1 };
}

// ── DOCX / DOC ───────────────────────────────────────────────────────────────
async function extractDocx(buffer: Buffer): Promise<ExtractResult> {
  const result = await mammoth.extractRawText({ buffer });
  const text = result.value || '';
  // Estimate page count: ~300 words per page
  const pageCount = Math.max(1, Math.ceil(countWords(text) / 300));
  return { text, pageCount };
}

// ── TXT / MD ─────────────────────────────────────────────────────────────────
function extractPlainText(buffer: Buffer): ExtractResult {
  const text = buffer.toString('utf-8');
  const pageCount = Math.max(1, Math.ceil(countWords(text) / 300));
  return { text, pageCount };
}

// ── CSV ───────────────────────────────────────────────────────────────────────
function extractCsv(buffer: Buffer): ExtractResult {
  const text = buffer.toString('utf-8');
  // Convert CSV rows into readable prose-like text
  const lines = text.split('\n').filter(Boolean);
  const headers = lines[0]?.split(',').map((h) => h.trim().replace(/"/g, '')) || [];
  const rows = lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim().replace(/"/g, ''));
    return headers.map((h, i) => `${h}: ${values[i] ?? ''}`).join(', ');
  });
  const readable = `CSV Data with columns: ${headers.join(', ')}.\n\n${rows.join('\n')}`;
  return { text: readable, pageCount: Math.max(1, Math.ceil(rows.length / 50)) };
}

// ── XLSX / XLS ────────────────────────────────────────────────────────────────
function extractXlsx(buffer: Buffer): ExtractResult {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const allText: string[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const rows: string[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    if (rows.length === 0) continue;

    const headers = (rows[0] as string[]).map(String);
    allText.push(`Sheet: ${sheetName}`);
    allText.push(`Columns: ${headers.join(', ')}`);

    for (const row of rows.slice(1)) {
      const line = headers
        .map((h, i) => `${h}: ${String((row as string[])[i] ?? '')}`)
        .filter((s) => !s.endsWith(': '))
        .join(', ');
      if (line) allText.push(line);
    }
    allText.push('');
  }

  const text = allText.join('\n');
  return { text, pageCount: Math.max(1, workbook.SheetNames.length) };
}

// ── Main extractor ────────────────────────────────────────────────────────────
export async function extractText(buffer: Buffer, filename: string): Promise<ExtractResult> {
  const ext = getFileExtension(filename);

  switch (ext) {
    case '.pdf':
      return extractPdf(buffer);
    case '.docx':
    case '.doc':
      return extractDocx(buffer);
    case '.txt':
    case '.md':
      return extractPlainText(buffer);
    case '.csv':
      return extractCsv(buffer);
    case '.xlsx':
    case '.xls':
      return extractXlsx(buffer);
    default:
      throw new Error(`Unsupported file type: ${ext}`);
  }
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// Keep backward compat for anything still importing pdfService functions
export const extractTextFromPdf = async (buffer: Buffer) => extractPdf(buffer);
