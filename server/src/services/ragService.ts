import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import * as geminiService from './geminiService.js';
import * as chromaService from './chromaService.js';

const CHUNK_SIZE = 800;
const CHUNK_OVERLAP = 150;
const TOP_K = 8;

export async function chunkText(text: string): Promise<string[]> {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: CHUNK_SIZE,
    chunkOverlap: CHUNK_OVERLAP,
    separators: ['\n\n', '\n', '. ', ' ', ''],
  });
  return await splitter.splitText(text);
}

export async function ingestDocument(
  sessionId: string,
  docId: string,
  docName: string,
  text: string
): Promise<number> {
  const chunks = await chunkText(text);
  if (chunks.length === 0) {
    return 0;
  }

  // Generate embeddings for all chunks
  const embeddings = await geminiService.getEmbeddings(chunks);

  const collection = await chromaService.getCollection(sessionId);

  const ids = chunks.map((_, i) => `${docId}__chunk_${i}`);
  const metadatas = chunks.map((_, i) => ({
    doc_id: docId,
    doc_name: docName,
    chunk_index: i,
  }));

  await collection.upsert({
    ids,
    embeddings,
    documents: chunks,
    metadatas,
  });

  return chunks.length;
}

export async function deleteDocument(sessionId: string, docId: string): Promise<void> {
  try {
    const collection = await chromaService.getCollection(sessionId);
    // Find matching chunks
    const getResult = await collection.get({
      where: { doc_id: docId },
    });
    if (getResult && getResult.ids && getResult.ids.length > 0) {
      await collection.delete({
        ids: getResult.ids,
      });
    }
  } catch (error) {
    console.error(`Failed to delete document ${docId} from session ${sessionId}:`, error);
  }
}

export interface Source {
  doc_id: string;
  doc_name: string;
  excerpt: string;
  relevance: number;
}

export interface QueryResult {
  answer: string;
  sources: Source[];
}

export async function semanticQuery(
  sessionId: string,
  query: string,
  docIds?: string[]
): Promise<QueryResult> {
  const collection = await chromaService.getCollection(sessionId);
  const count = await collection.count();
  if (count === 0) {
    return {
      answer: 'I could not find relevant information in your uploaded documents. Please upload documents first.',
      sources: [],
    };
  }

  const queryEmbeddings = await geminiService.getEmbeddings([query]);
  const queryEmbedding = queryEmbeddings[0];

  const whereFilter = docIds && docIds.length > 0 ? { doc_id: { $in: docIds } } : undefined;

  const results = await collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults: Math.min(TOP_K, count),
    where: whereFilter,
    include: ['documents', 'metadatas', 'distances'] as any,
  });

  const chunks = results.documents && results.documents[0] ? results.documents[0] : [];
  const metas = results.metadatas && results.metadatas[0] ? results.metadatas[0] : [];
  const distances = results.distances && results.distances[0] ? results.distances[0] : [];

  if (chunks.length === 0) {
    return {
      answer: 'No matching context could be retrieved for your query.',
      sources: [],
    };
  }

  const contextParts: string[] = [];
  const sources: Source[] = [];
  const seenDocs = new Set<string>();

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i] || '';
    const meta = (metas[i] || {}) as Record<string, any>;
    const dist = distances[i] !== undefined ? distances[i] : 1;

    contextParts.push(`[${meta.doc_name}]: ${chunk}`);

    if (meta.doc_id && !seenDocs.has(meta.doc_id)) {
      seenDocs.add(meta.doc_id);
      // Cosine distance to cosine similarity: 1 - dist
      const relevance = dist !== null ? Math.round((1 - dist) * 1000) / 1000 : 0;
      sources.push({
        doc_id: meta.doc_id,
        doc_name: meta.doc_name,
        excerpt: chunk.substring(0, 300).replace(/\n/g, ' '),
        relevance,
      });
    }
  }

  const context = contextParts.join('\n\n---\n\n');
  const prompt = `You are SeeMe, an enterprise document intelligence assistant.
Answer the user's question based ONLY on the provided document context.
Be concise, accurate, and professional. Cite sources inline using [Document Name] notation.

Document Context:
${context}

User Question: ${query}

Provide a clear, structured answer with inline citations.`;

  const answer = await geminiService.generateContent(prompt, 0.2);

  return {
    answer: answer || 'Unable to generate an answer.',
    sources,
  };
}

export async function generateInsights(
  sessionId: string,
  docId: string,
  docName: string,
  fullText: string
): Promise<any> {
  const truncated = fullText.substring(0, 12000); // approx 3000 tokens

  const prompt = `You are an enterprise document intelligence analyst.
Analyze the following document excerpt and return a JSON object with these keys:
- "executive_summary": 3-4 sentence executive summary
- "key_findings": array of 5 key findings (strings)
- "important_topics": array of 6 topic keywords
- "action_items": array of 4 recommended action items (strings)
- "recommendations": array of 4 strategic recommendations (strings)
- "risk_factors": array of 3 potential risk factors (strings)
- "business_highlights": array of 4 business highlights (strings)

Document: ${docName}
Content:
${truncated}

Return ONLY valid JSON, no markdown fences.`;

  const responseText = await geminiService.generateContent(prompt, 0.1);
  const cleaned = responseText
    .trim()
    .replace(/^```json\s*/, '')
    .replace(/\s*```$/, '');

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    console.error('Failed to parse insights JSON:', error, '\nRaw response:', responseText);
    return {
      executive_summary: 'Summary could not be generated.',
      key_findings: [],
      important_topics: [],
      action_items: [],
      recommendations: [],
      risk_factors: [],
      business_highlights: [],
    };
  }
}

export async function compareDocuments(
  sessionId: string,
  docA: { name: string; text: string },
  docB: { name: string; text: string }
): Promise<any> {
  const textA = docA.text.substring(0, 6000);
  const textB = docB.text.substring(0, 6000);

  const prompt = `You are an enterprise document analyst.
Compare the two documents below and return a JSON object with:
- "similarities": array of 4 similarities (strings)
- "differences": array of 4 key differences (strings)
- "combined_summary": 3-sentence combined summary
- "unique_to_a": array of 3 topics unique to ${docA.name}
- "unique_to_b": array of 3 topics unique to ${docB.name}
- "recommendation": one-paragraph recommendation based on combined insights

Document A (${docA.name}):
${textA}

Document B (${docB.name}):
${textB}

Return ONLY valid JSON.`;

  const responseText = await geminiService.generateContent(prompt, 0.1);
  const cleaned = responseText
    .trim()
    .replace(/^```json\s*/, '')
    .replace(/\s*```$/, '');

  try {
    const result = JSON.parse(cleaned);
    result.doc_a_name = docA.name;
    result.doc_b_name = docB.name;
    return result;
  } catch (error) {
    console.error('Failed to parse comparison JSON:', error, '\nRaw response:', responseText);
    return {
      similarities: [],
      differences: [],
      combined_summary: 'Comparison could not be generated.',
      unique_to_a: [],
      unique_to_b: [],
      recommendation: '',
      doc_a_name: docA.name,
      doc_b_name: docB.name,
    };
  }
}

export async function getSessionAnalytics(sessionId: string): Promise<any> {
  const collection = await chromaService.getCollection(sessionId);
  const count = await collection.count();
  if (count === 0) {
    return { keywords: {}, topic_distribution: {} };
  }

  const results = await collection.get({
    include: ['documents', 'metadatas'] as any,
  });

  const allTexts = (results.documents || []).filter((d: any): d is string => d !== null);
  const allText = allTexts.join(' ');

  // Simple keyword frequency calculation
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'is', 'it', 'that', 'this',
    'with', 'for', 'on', 'at', 'by', 'from', 'as', 'are', 'was', 'were', 'be',
    'been', 'has', 'have', 'had', 'not', 'but', 'we', 'our', 'their', 'its', 'about', 'more'
  ]);

  const words = allText.toLowerCase().match(/\b[a-zA-Z]{4,}\b/g) || [];
  const freq: Record<string, number> = {};
  for (const w of words) {
    if (!stopWords.has(w)) {
      freq[w] = (freq[w] || 0) + 1;
    }
  }

  const topKeywords = Object.fromEntries(
    Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
  );

  // Topic distribution (chunk count per document)
  const topicDistribution: Record<string, number> = {};
  const metadatas = results.metadatas || [];
  for (const meta of metadatas) {
    if (meta) {
      const name = (meta as Record<string, any>).doc_name || 'Unknown';
      topicDistribution[name] = (topicDistribution[name] || 0) + 1;
    }
  }

  return {
    keywords: topKeywords,
    topic_distribution: topicDistribution,
  };
}
