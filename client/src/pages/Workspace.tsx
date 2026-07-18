import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Upload, FileText, Trash2, MessageSquare, BarChart3, GitMerge,
  Sparkles, Send, Copy, CheckCircle,
  Loader2, AlertCircle, BookOpen, TrendingUp, Shield, Zap,
  Target, Star, PieChart, Activity,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { api, type DocumentMeta, type QueryResult, type DocumentInsights, type ComparisonResult, type Analytics } from '../lib/api';
import { getSessionId, formatBytes, formatNumber } from '../lib/session';
import { BarChart, Bar, PieChart as RPieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

// ─── Types ────────────────────────────────────────────────────────────────────
type Tab = 'chat' | 'insights' | 'compare' | 'analytics';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: QueryResult['sources'];
  timestamp: Date;
}

const SUGGESTED_QUESTIONS = [
  'What are the key findings in this document?',
  'Summarize the main risks and recommendations.',
  'What action items are mentioned?',
  'Compare the financial performance across documents.',
  'What are the strategic objectives outlined?',
];

const CHART_COLORS = ['#1d4ed8', '#3b82f6', '#93c5fd', '#1e40af', '#60a5fa', '#bfdbfe'];

// ─── Upload Zone ──────────────────────────────────────────────────────────────
const ACCEPTED_EXTENSIONS = '.pdf,.docx,.doc,.txt,.md,.csv,.xlsx,.xls';
const ACCEPTED_MIME = 'application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain,text/markdown,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel';

function UploadZone({ onUpload, uploading }: { onUpload: (files: File[]) => void; uploading: boolean }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isSupportedFile = (file: File) => {
    const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
    return ['.pdf','.docx','.doc','.txt','.md','.csv','.xlsx','.xls'].includes(ext);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(isSupportedFile);
    if (files.length) onUpload(files);
  }, [onUpload]);

  return (
    <div
      className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
        dragging ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
      }`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept={`${ACCEPTED_EXTENSIONS},${ACCEPTED_MIME}`}
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || []).filter(isSupportedFile);
          if (files.length) onUpload(files);
          e.target.value = '';
        }}
      />
      {uploading ? (
        <div className="flex flex-col items-center gap-2">
          <Loader2 size={28} className="text-blue-500 animate-spin" />
          <p className="text-sm text-blue-600 font-medium">Processing file...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mx-auto">
            <Upload size={22} className="text-blue-500" />
          </div>
          <p className="text-sm font-semibold text-slate-700">Drop files here or click to browse</p>
          <p className="text-xs text-slate-400">PDF, DOCX, TXT, MD, CSV, XLSX — up to 50MB</p>
        </div>
      )}
    </div>
  );
}

// ─── Document Item ─────────────────────────────────────────────────────────────
function DocItem({ doc, onDelete, onSelect, selected }: {
  doc: DocumentMeta;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
  selected: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
        selected ? 'border-blue-300 bg-blue-50' : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
      }`}
      onClick={() => onSelect(doc.doc_id)}
    >
      <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
        <FileText size={14} className="text-blue-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-slate-800 truncate">{doc.name}</p>
        <div className="flex gap-3 mt-0.5">
          <span className="text-[10px] text-slate-400">{doc.page_count} pages</span>
          <span className="text-[10px] text-slate-400">{formatNumber(doc.word_count)} words</span>
          <span className="text-[10px] text-slate-400">{formatBytes(doc.size_bytes)}</span>
        </div>
        <div className="flex items-center gap-1 mt-1">
          <div className="w-2 h-2 rounded-full bg-green-400" />
          <span className="text-[10px] text-green-600 font-medium">Ready</span>
        </div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(doc.doc_id); }}
        className="p-1 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-400 transition-colors"
        aria-label="Delete document"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

// ─── Markdown stripper ────────────────────────────────────────────────────────
function renderPlainText(text: string): React.ReactNode[] {
  // Split by lines, then within each line render **bold** as <strong>
  return text.split('\n').map((line, li) => {
    // Strip leading "* " or "- " list markers
    const stripped = line.replace(/^(\s*)[*\-]\s+/, '$1');
    // Split on **...** to render bold inline
    const parts = stripped.split(/\*\*(.+?)\*\*/g);
    return (
      <span key={li}>
        {parts.map((part, pi) =>
          pi % 2 === 1 ? <strong key={pi} className="font-semibold text-slate-800">{part}</strong> : part
        )}
        {li < text.split('\n').length - 1 && <br />}
      </span>
    );
  });
}

// ─── Chat Message ─────────────────────────────────────────────────────────────
function ChatMessage({ msg, onCopy }: { msg: Message; onCopy: (text: string) => void }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    onCopy(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (msg.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed">
          {msg.content}
        </div>
      </div>
    );
  }

  // Deduplicate sources by doc_name
  const uniqueSources = msg.sources
    ? msg.sources.filter((s, i, arr) => arr.findIndex(x => x.doc_name === s.doc_name) === i)
    : [];

  return (
    <div className="flex gap-3 max-w-[90%]">
      <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 mt-1">
        <span className="text-[9px] font-bold text-white leading-none">CME</span>
      </div>
      <div className="flex-1">
        <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
          <p className="text-sm text-slate-700 leading-relaxed">{renderPlainText(msg.content)}</p>

          {uniqueSources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">Sources</p>
              <div className="flex flex-wrap gap-1.5">
                {uniqueSources.map((s, i) => (
                  <div
                    key={i}
                    title={s.excerpt}
                    className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 rounded-full px-2.5 py-1"
                  >
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[8px] font-bold shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-[10px] font-medium text-blue-700 max-w-[140px] truncate">{s.doc_name}</span>
                    <span className="text-[9px] text-blue-400 font-medium">{Math.round(s.relevance * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="mt-1 ml-1 flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-600 transition-colors"
        >
          {copied ? <CheckCircle size={10} className="text-green-500" /> : <Copy size={10} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}

// ─── Insights Panel ───────────────────────────────────────────────────────────
function InsightsPanel({ doc, sessionId }: { doc: DocumentMeta | null; sessionId: string }) {
  const [insights, setInsights] = useState<DocumentInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInsights = async () => {
    if (!doc) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.insights(doc.doc_id, sessionId);
      setInsights(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to generate insights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setInsights(null);
    setError(null);
  }, [doc]);

  if (!doc) return (
    <div className="flex flex-col items-center justify-center h-full text-center py-16">
      <BookOpen size={32} className="text-slate-200 mb-3" />
      <p className="text-sm text-slate-400">Select a document to generate insights</p>
    </div>
  );

  const insightSections = insights ? [
    { icon: Star, label: 'Executive Summary', content: insights.executive_summary, type: 'text' as const },
    { icon: Target, label: 'Key Findings', content: insights.key_findings, type: 'list' as const },
    { icon: Zap, label: 'Action Items', content: insights.action_items, type: 'list' as const },
    { icon: TrendingUp, label: 'Recommendations', content: insights.recommendations, type: 'list' as const },
    { icon: Shield, label: 'Risk Factors', content: insights.risk_factors, type: 'list' as const },
    { icon: Activity, label: 'Business Highlights', content: insights.business_highlights, type: 'list' as const },
  ] : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Document Insights</h3>
          <p className="text-xs text-slate-400 truncate max-w-[200px]">{doc.name}</p>
        </div>
        <button
          onClick={loadInsights}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-all cursor-pointer border-none"
          id="generate-insights-btn"
        >
          {loading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl p-3">
          <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-xs text-red-600">{error}</p>
        </div>
      )}

      {!insights && !loading && !error && (
        <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Sparkles size={28} className="text-slate-200 mb-3" />
          <p className="text-sm text-slate-400 mb-1">AI-powered insights await</p>
          <p className="text-xs text-slate-300">Click &ldquo;Generate&rdquo; to analyze this document</p>
        </div>
      )}

      {insights && (
        <div className="space-y-4">
          {/* Topics */}
          {insights.important_topics.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {insights.important_topics.map((t) => (
                <span key={t} className="badge badge-blue text-[10px]">{t}</span>
              ))}
            </div>
          )}

          {insightSections.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.label} className="border border-slate-100 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={14} className="text-blue-500" />
                  <h4 className="text-xs font-semibold text-slate-700">{section.label}</h4>
                </div>
                {section.type === 'text' ? (
                  <p className="text-xs text-slate-600 leading-relaxed">{section.content as string}</p>
                ) : (
                  <ul className="space-y-1">
                    {(section.content as string[]).map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                        <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">{i + 1}</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Compare Panel ────────────────────────────────────────────────────────────
function ComparePanel({ docs, sessionId }: { docs: DocumentMeta[]; sessionId: string }) {
  const [docA, setDocA] = useState<string>('');
  const [docB, setDocB] = useState<string>('');
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = async () => {
    if (!docA || !docB || docA === docB) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.compare(sessionId, docA, docB);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Comparison failed');
    } finally {
      setLoading(false);
    }
  };

  if (docs.length < 2) return (
    <div className="flex flex-col items-center justify-center h-full text-center py-16">
      <GitMerge size={32} className="text-slate-200 mb-3" />
      <p className="text-sm text-slate-400">Upload at least 2 documents to compare</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Document A', value: docA, set: setDocA },
          { label: 'Document B', value: docB, set: setDocB },
        ].map(({ label, value, set }) => (
          <div key={label}>
            <label className="text-xs font-semibold text-slate-500 block mb-1">{label}</label>
            <select
              value={value}
              onChange={(e) => set(e.target.value)}
              className="w-full input text-xs py-2"
              id={`compare-${label.replace(' ', '-').toLowerCase()}`}
            >
              <option value="">Select document...</option>
              {docs.map((d) => (
                <option key={d.doc_id} value={d.doc_id}>{d.name}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <button
        onClick={handleCompare}
        disabled={!docA || !docB || docA === docB || loading}
        className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-60 transition-all border-none cursor-pointer"
        id="compare-btn"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <GitMerge size={14} />}
        {loading ? 'Analyzing...' : 'Compare Documents'}
      </button>

      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl p-3">
          <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-xs text-red-600">{error}</p>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="bg-blue-50 rounded-xl p-4">
            <h4 className="text-xs font-semibold text-blue-700 mb-2">Combined Summary</h4>
            <p className="text-xs text-slate-600 leading-relaxed">{result.combined_summary}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="border border-green-100 rounded-xl p-3">
              <h4 className="text-xs font-semibold text-green-700 mb-2">✓ Similarities</h4>
              <ul className="space-y-1">
                {result.similarities.map((s, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                    <span className="text-green-400 mt-0.5">•</span> {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-orange-100 rounded-xl p-3">
              <h4 className="text-xs font-semibold text-orange-700 mb-2">≠ Differences</h4>
              <ul className="space-y-1">
                {result.differences.map((d, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                    <span className="text-orange-400 mt-0.5">•</span> {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {result.recommendation && (
            <div className="border border-blue-100 rounded-xl p-4 bg-white">
              <h4 className="text-xs font-semibold text-slate-700 mb-2">Recommendation</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{result.recommendation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Analytics Panel ──────────────────────────────────────────────────────────
function AnalyticsPanel({ sessionId }: { sessionId: string }) {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.analytics(sessionId)
      .then(setData)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) return <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin text-blue-400" size={24} /></div>;
  if (error) return <div className="text-sm text-red-500 text-center py-8">{error}</div>;
  if (!data) return null;

  const topicData = Object.entries(data.topic_distribution).map(([name, value]) => ({ name: name.slice(0, 20), value }));
  const keywordData = Object.entries(data.keywords).slice(0, 10).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Documents', value: data.document_count, icon: FileText },
          { label: 'Total Pages', value: data.total_pages, icon: BookOpen },
          { label: 'Total Words', value: formatNumber(data.total_words), icon: Activity },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
            <Icon size={16} className="text-blue-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-slate-900">{value}</p>
            <p className="text-[10px] text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      {topicData.length > 0 && (
        <div className="border border-slate-100 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <PieChart size={14} className="text-blue-500" />
            <h4 className="text-xs font-semibold text-slate-700">Document Distribution</h4>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <RPieChart>
              <Pie data={topicData} cx="50%" cy="50%" outerRadius={60} dataKey="value" label={({ name }: { name?: string }) => (name ?? '').slice(0, 12)}>
                {topicData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => [v, 'Chunks']} />
            </RPieChart>
          </ResponsiveContainer>
        </div>
      )}

      {keywordData.length > 0 && (
        <div className="border border-slate-100 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 size={14} className="text-blue-500" />
            <h4 className="text-xs font-semibold text-slate-700">Top Keywords</h4>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={keywordData} layout="vertical" margin={{ left: 0, right: 10 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={70} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v) => [v, 'Frequency']} />
              <Bar dataKey="value" fill="#1d4ed8" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data.document_count === 0 && (
        <div className="text-center py-8">
          <BarChart3 size={28} className="text-slate-200 mx-auto mb-2" />
          <p className="text-sm text-slate-400">Upload documents to see analytics</p>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function WorkspacePage() {
  const [sessionId] = useState(() => getSessionId());
  const [docs, setDocs] = useState<DocumentMeta[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [querying, setQuerying] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load existing documents on mount
  useEffect(() => {
    api.listDocuments(sessionId).then((r) => setDocs(r.documents)).catch(() => {});
  }, [sessionId]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleUpload = async (files: File[]) => {
    setUploading(true);
    setUploadError(null);
    try {
      for (const file of files) {
        const doc = await api.uploadDocument(file, sessionId);
        setDocs((prev) => [...prev, doc]);
      }
    } catch (e: unknown) {
      setUploadError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (docId: string) => {
    try {
      await api.deleteDocument(docId, sessionId);
      setDocs((prev) => prev.filter((d) => d.doc_id !== docId));
      if (selectedDocId === docId) setSelectedDocId(null);
    } catch { /* silent */ }
  };

  const handleQuery = async (query: string) => {
    if (!query.trim() || querying || docs.length === 0) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: query, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setQuerying(true);
    try {
      const result = await api.query(sessionId, query);
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.answer,
        sources: result.sources,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (e: unknown) {
      const errMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: e instanceof Error ? e.message : 'An error occurred. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setQuerying(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery(inputValue);
    }
  };

  const selectedDoc = docs.find((d) => d.doc_id === selectedDocId) || null;

  const tabs: { id: Tab; icon: typeof MessageSquare; label: string }[] = [
    { id: 'chat', icon: MessageSquare, label: 'AI Chat' },
    { id: 'insights', icon: Sparkles, label: 'Insights' },
    { id: 'compare', icon: GitMerge, label: 'Compare' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="flex-1 flex flex-col pt-16">
        {/* Header */}
        <div className="bg-white border-b border-slate-100 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-slate-900">Document Workspace</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {docs.length} document{docs.length !== 1 ? 's' : ''} · Session scoped · No account needed
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="badge badge-green text-xs">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                Session Active
              </span>
              <Link to="/" className="btn-secondary text-xs py-2 px-3">← Home</Link>
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 flex flex-col lg:flex-row gap-6">
          {/* ── Left Panel – Documents ── */}
          <div className="w-full lg:w-72 shrink-0 flex flex-col gap-4">
            <UploadZone onUpload={handleUpload} uploading={uploading} />

            {uploadError && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl p-3">
                <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                <p className="text-xs text-red-600">{uploadError}</p>
              </div>
            )}

            <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-50">
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Documents ({docs.length})
                </h2>
              </div>
              <div className="p-3 space-y-2 overflow-y-auto max-h-[420px]">
                {docs.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText size={24} className="text-slate-200 mx-auto mb-2" />
                    <p className="text-xs text-slate-400">No documents yet</p>
                  </div>
                ) : (
                  docs.map((doc) => (
                    <DocItem
                      key={doc.doc_id}
                      doc={doc}
                      onDelete={handleDelete}
                      onSelect={setSelectedDocId}
                      selected={selectedDocId === doc.doc_id}
                    />
                  ))
                )}
              </div>
            </div>

            {docs.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Session Stats</h3>
                {[
                  { label: 'Documents', value: docs.length },
                  { label: 'Total Pages', value: docs.reduce((a, d) => a + d.page_count, 0) },
                  { label: 'Total Words', value: formatNumber(docs.reduce((a, d) => a + d.word_count, 0)) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">{label}</span>
                    <span className="text-xs font-semibold text-slate-800">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Right Panel – Main Content ── */}
          <div className="flex-1 min-w-0 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
            {/* Tab Bar */}
            <div className="border-b border-slate-100 px-4 flex gap-1 py-2">
              {tabs.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    tab === id
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                  }`}
                  id={`tab-${id}`}
                >
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* ── Chat Tab ── */}
              {tab === 'chat' && (
                <div className="flex flex-col h-full">
                  <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0" style={{ minHeight: '400px' }}>
                    {messages.length === 0 && (
                      <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                          <MessageSquare size={24} className="text-blue-400" />
                        </div>
                        <h3 className="text-sm font-semibold text-slate-700 mb-1">Ask anything about your documents</h3>
                        <p className="text-xs text-slate-400 mb-6 max-w-xs">
                          {docs.length === 0
                            ? 'Upload PDFs on the left to get started'
                            : 'Your documents are indexed and ready for questions'}
                        </p>
                        {docs.length > 0 && (
                          <div className="flex flex-wrap gap-2 justify-center max-w-md">
                            {SUGGESTED_QUESTIONS.map((q) => (
                              <button
                                key={q}
                                onClick={() => handleQuery(q)}
                                className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-xs text-slate-600 rounded-full hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50 transition-all cursor-pointer"
                              >
                                {q}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {messages.map((msg) => (
                      <ChatMessage
                        key={msg.id}
                        msg={msg}
                        onCopy={(text) => navigator.clipboard.writeText(text)}
                      />
                    ))}

                    {querying && (
                      <div className="flex gap-3">
                        <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
                          <span className="text-[9px] font-bold text-white leading-none">CME</span>
                        </div>
                        <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                          <div className="flex gap-1">
                            {[0, 0.2, 0.4].map((d) => (
                              <div
                                key={d}
                                className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                                style={{ animationDelay: `${d}s` }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>

                  {/* Input */}
                  <div className="border-t border-slate-100 p-4">
                    <div className="flex items-end gap-3">
                      <textarea
                        ref={inputRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={docs.length === 0 ? 'Upload documents first...' : 'Ask a question about your documents...'}
                        disabled={docs.length === 0 || querying}
                        rows={1}
                        className="flex-1 input resize-none py-3 max-h-32 overflow-y-auto text-sm"
                        id="chat-input"
                        style={{ minHeight: '48px' }}
                      />
                      <button
                        onClick={() => handleQuery(inputValue)}
                        disabled={!inputValue.trim() || docs.length === 0 || querying}
                        className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shrink-0 cursor-pointer border-none"
                        id="chat-send-btn"
                        aria-label="Send message"
                      >
                        {querying ? <Loader2 size={18} className="text-white animate-spin" /> : <Send size={18} className="text-white" />}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-300 mt-2 text-center">Press Enter to send · Shift+Enter for new line</p>
                  </div>
                </div>
              )}

              {/* ── Insights Tab ── */}
              {tab === 'insights' && (
                <div className="p-5">
                  {docs.length === 0 ? (
                    <div className="text-center py-16">
                      <Sparkles size={28} className="text-slate-200 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">Upload documents to generate insights</p>
                    </div>
                  ) : (
                    <>
                      {!selectedDocId && (
                        <div className="mb-4">
                          <label className="text-xs font-semibold text-slate-500 block mb-1">Select Document</label>
                          <select
                            value={selectedDocId || ''}
                            onChange={(e) => setSelectedDocId(e.target.value)}
                            className="input text-sm"
                            id="insights-doc-select"
                          >
                            <option value="">Choose a document...</option>
                            {docs.map((d) => (
                              <option key={d.doc_id} value={d.doc_id}>{d.name}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      <InsightsPanel doc={selectedDoc} sessionId={sessionId} />
                    </>
                  )}
                </div>
              )}

              {/* ── Compare Tab ── */}
              {tab === 'compare' && (
                <div className="p-5">
                  <ComparePanel docs={docs} sessionId={sessionId} />
                </div>
              )}

              {/* ── Analytics Tab ── */}
              {tab === 'analytics' && (
                <div className="p-5">
                  <AnalyticsPanel sessionId={sessionId} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
