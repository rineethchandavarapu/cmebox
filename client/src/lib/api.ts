const API_BASE = import.meta.env.VITE_API_URL || '';

export interface DocumentMeta {
  doc_id: string;
  name: string;
  page_count: number;
  word_count: number;
  chunk_count: number;
  size_bytes: number;
  status: string;
}

export interface QueryResult {
  answer: string;
  sources: Array<{
    doc_id: string;
    doc_name: string;
    excerpt: string;
    relevance: number;
  }>;
}

export interface DocumentInsights {
  executive_summary: string;
  key_findings: string[];
  important_topics: string[];
  action_items: string[];
  recommendations: string[];
  risk_factors: string[];
  business_highlights: string[];
}

export interface ComparisonResult {
  doc_a_name: string;
  doc_b_name: string;
  similarities: string[];
  differences: string[];
  combined_summary: string;
  unique_to_a: string[];
  unique_to_b: string[];
  recommendation: string;
}

export interface Analytics {
  document_count: number;
  total_pages: number;
  total_words: number;
  documents: DocumentMeta[];
  keywords: Record<string, number>;
  topic_distribution: Record<string, number>;
}

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(err.detail || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export const api = {
  /** Health check */
  health: () => request<{ status: string }>('/api/health'),

  /** Upload a PDF file */
  uploadDocument: (file: File, sessionId: string): Promise<DocumentMeta> => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('session_id', sessionId);
    return request<DocumentMeta>('/api/upload', { method: 'POST', body: fd });
  },

  /** List documents for a session */
  listDocuments: (sessionId: string): Promise<{ documents: DocumentMeta[] }> =>
    request(`/api/documents?session_id=${encodeURIComponent(sessionId)}`),

  /** Delete a document */
  deleteDocument: (docId: string, sessionId: string) =>
    request(`/api/documents/${docId}?session_id=${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    }),

  /** RAG query */
  query: (sessionId: string, query: string, docIds?: string[]): Promise<QueryResult> =>
    request('/api/query', {
      method: 'POST',
      body: JSON.stringify({ session_id: sessionId, query, doc_ids: docIds }),
    }),

  /** Document insights */
  insights: (docId: string, sessionId: string): Promise<DocumentInsights> =>
    request(`/api/insights/${docId}`, {
      method: 'POST',
      body: JSON.stringify({ session_id: sessionId }),
    }),

  /** Compare two documents */
  compare: (sessionId: string, docIdA: string, docIdB: string): Promise<ComparisonResult> =>
    request('/api/compare', {
      method: 'POST',
      body: JSON.stringify({ session_id: sessionId, doc_id_a: docIdA, doc_id_b: docIdB }),
    }),

  /** Session analytics */
  analytics: (sessionId: string): Promise<Analytics> =>
    request(`/api/analytics?session_id=${encodeURIComponent(sessionId)}`),
};
