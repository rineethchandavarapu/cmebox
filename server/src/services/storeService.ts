export interface DocMetadata {
  doc_id: string;
  name: string;
  page_count: number;
  word_count: number;
  chunk_count: number;
  size_bytes: number;
  status: string;
}

export const SESSION_STORE: Record<string, DocMetadata[]> = {};
export const DOC_TEXTS: Record<string, string> = {};
