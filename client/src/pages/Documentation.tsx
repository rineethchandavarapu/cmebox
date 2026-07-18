import { useState } from 'react';
import { BookOpen, Zap, Database, Search, FileText, Code, Star, Terminal, ChevronRight, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const sections = [
  { id: 'getting-started', label: 'Getting Started', icon: Zap },
  { id: 'upload', label: 'Upload Documents', icon: Upload },
  { id: 'ai-search', label: 'AI Search', icon: Search },
  { id: 'rag', label: 'How RAG Works', icon: Database },
  { id: 'formats', label: 'Supported Formats', icon: FileText },
  { id: 'api', label: 'API Reference', icon: Code },
  { id: 'best-practices', label: 'Best Practices', icon: Star },
  { id: 'examples', label: 'Examples', icon: Terminal },
];

const apiEndpoints = [
  {
    method: 'POST',
    path: '/api/upload',
    desc: 'Upload a PDF document and ingest it into the vector store.',
    body: `FormData:
  file: <PDF File>
  session_id: string`,
    response: `{
  "doc_id": "uuid",
  "name": "report.pdf",
  "page_count": 24,
  "word_count": 8432,
  "chunk_count": 45,
  "size_bytes": 1048576,
  "status": "ready"
}`,
  },
  {
    method: 'POST',
    path: '/api/query',
    desc: 'Ask a question about your uploaded documents using RAG. (Alias: /api/chat)',
    body: `{
  "session_id": "string",
  "query": "What are the key risks?",
  "doc_ids": ["uuid"] // optional filter
}`,
    response: `{
  "answer": "The key risks identified are...",
  "sources": [
    {
      "doc_id": "uuid",
      "doc_name": "report.pdf",
      "excerpt": "Risk factors include...",
      "relevance": 0.94
    }
  ]
}`,
  },
  {
    method: 'POST',
    path: '/api/insights/{doc_id}',
    desc: 'Generate executive summary and structured insights for a document. (Alias: /api/summary/{doc_id})',
    body: `{ "session_id": "string" }`,
    response: `{
  "executive_summary": "...",
  "key_findings": ["..."],
  "action_items": ["..."],
  "recommendations": ["..."],
  "risk_factors": ["..."],
  "business_highlights": ["..."],
  "important_topics": ["..."]
}`,
  },
  {
    method: 'POST',
    path: '/api/compare',
    desc: 'Compare two documents and generate a structured analysis.',
    body: `{
  "session_id": "string",
  "doc_id_a": "uuid",
  "doc_id_b": "uuid"
}`,
    response: `{
  "similarities": ["..."],
  "differences": ["..."],
  "combined_summary": "...",
  "unique_to_a": ["..."],
  "unique_to_b": ["..."],
  "recommendation": "..."
}`,
  },
  {
    method: 'GET',
    path: '/api/analytics',
    desc: 'Retrieve session analytics: keyword frequency and topic distribution.',
    body: `?session_id=string`,
    response: `{
  "document_count": 3,
  "total_pages": 74,
  "total_words": 25400,
  "keywords": { "revenue": 45, ... },
  "topic_distribution": { "Q4 Report.pdf": 45, ... }
}`,
  },
];

const methodColor: Record<string, string> = {
  GET: 'bg-green-100 text-green-700',
  POST: 'bg-blue-100 text-blue-700',
  DELETE: 'bg-red-100 text-red-700',
};

export default function DocumentationPage() {
  const [active, setActive] = useState('getting-started');

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="pt-16 flex">
        {/* Sidebar */}
        <aside className="w-60 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-slate-100 bg-slate-50 hidden lg:block">
          <div className="p-5">
            <div className="flex items-center gap-2 mb-6">
              <BookOpen size={16} className="text-blue-600" />
              <h2 className="text-sm font-bold text-slate-800">Documentation</h2>
            </div>
            <nav className="space-y-1">
              {sections.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    setActive(id);
                    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-left transition-all cursor-pointer border-none ${
                    active === id
                      ? 'bg-blue-600 text-white font-medium shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 max-w-4xl px-8 py-12">
          {/* Getting Started */}
          <section id="getting-started" className="mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                <Zap size={18} className="text-blue-600" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Getting Started</h1>
            </div>
            <p className="text-slate-500 leading-relaxed mb-6">
              SeeMe is an enterprise document intelligence platform. No signup or login is required — simply open the workspace, upload your PDFs, and start asking questions.
            </p>
            <div className="space-y-3">
              {[
                { step: '1', title: 'Open the Workspace', desc: 'Navigate to /workspace or click "Get Started" in the navbar.' },
                { step: '2', title: 'Upload PDFs', desc: 'Drag & drop PDF files into the upload zone. Files are processed immediately.' },
                { step: '3', title: 'Ask Questions', desc: 'Type any question about your documents in the AI Chat tab. Answers include citations.' },
                { step: '4', title: 'Generate Insights', desc: 'Switch to the Insights tab, select a document, and click Generate.' },
              ].map((item) => (
                <div key={item.step} className="flex gap-4 p-4 border border-slate-100 rounded-xl hover:border-blue-100 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">{item.step}</div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Link to="/workspace" className="btn-primary" id="docs-cta">
                Open Workspace <ChevronRight size={16} />
              </Link>
            </div>
          </section>

          {/* Upload */}
          <section id="upload" className="mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                <Upload size={18} className="text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Upload Documents</h2>
            </div>
            <div className="prose-seeme">
              <p>Upload documents using drag & drop or the file browser. Each uploaded file is:</p>
              <ul>
                <li>Parsed in-memory on the Express backend (pdf-parse for PDF, mammoth for DOCX, xlsx for spreadsheets, plain text for TXT/MD/CSV)</li>
                <li>Split into semantic chunks using LangChain text splitters</li>
                <li>Embedded via Google Gemini API and stored in local ChromaDB</li>
                <li>Available for querying within seconds</li>
              </ul>
              <h3>Limits</h3>
              <ul>
                <li>Maximum file size: 50 MB per file</li>
                <li>PDF files must be text-based (scanned images without OCR are not supported)</li>
                <li>Multiple files can be uploaded simultaneously</li>
              </ul>
            </div>
          </section>

          {/* AI Search */}
          <section id="ai-search" className="mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                <Search size={18} className="text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">AI Search</h2>
            </div>
            <div className="prose-seeme">
              <p>SeeMe uses semantic search — not keyword matching. Your query is converted to a vector embedding and compared against all document chunks in ChromaDB using cosine similarity.</p>
              <h3>Query Tips</h3>
              <ul>
                <li>Ask in natural language: &quot;What are the revenue projections for Q4?&quot;</li>
                <li>Be specific to get better answers: &quot;What risks are mentioned in the contract&apos;s liability clause?&quot;</li>
                <li>Ask comparative questions: &quot;How do the two reports differ in their risk assessment?&quot;</li>
                <li>Request summaries: &quot;Summarize the main recommendations from all documents&quot;</li>
              </ul>
              <h3>Citations</h3>
              <p>Every answer includes source citations showing which document and passage the information came from, with a relevance score based on semantic vector similarity.</p>
            </div>
          </section>

          {/* RAG */}
          <section id="rag" className="mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                <Database size={18} className="text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">How RAG Works</h2>
            </div>
            <div className="prose-seeme">
              <p>Retrieval-Augmented Generation (RAG) combines the power of vector search with large language models to produce accurate, grounded answers.</p>
            </div>
            <div className="space-y-3 my-6">
              {[
                { title: '1. Indexing Phase', desc: 'Documents are chunked, embedded via Gemini Embeddings, and stored in ChromaDB. This happens once per document upload.' },
                { title: '2. Query Phase', desc: 'Your question is embedded using the same model and compared against stored vectors to find the most relevant chunks.' },
                { title: '3. Generation Phase', desc: 'Retrieved chunks are assembled into a context-rich prompt. Gemini 2.5 Flash generates an answer grounded in your documents.' },
              ].map((item) => (
                <div key={item.title} className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-slate-900 mb-1">{item.title}</h4>
                  <p className="text-sm text-slate-500">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Formats */}
          <section id="formats" className="mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                <FileText size={18} className="text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Supported Formats</h2>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { format: 'PDF', status: 'Supported', note: 'Text-based PDFs' },
                { format: 'DOCX', status: 'Supported', note: 'Word documents' },
                { format: 'DOC', status: 'Supported', note: 'Legacy Word files' },
                { format: 'XLSX', status: 'Supported', note: 'Excel spreadsheets' },
                { format: 'XLS', status: 'Supported', note: 'Legacy Excel files' },
                { format: 'CSV', status: 'Supported', note: 'Comma-separated data' },
                { format: 'TXT', status: 'Supported', note: 'Plain text files' },
                { format: 'MD', status: 'Supported', note: 'Markdown documents' },
                { format: 'PPTX', status: 'Coming Soon', note: 'PowerPoint slides' },
              ].map((f) => (
                <div key={f.format} className={`rounded-xl p-4 border ${f.status === 'Supported' ? 'border-green-200 bg-green-50' : 'border-slate-100 bg-slate-50'}`}>
                  <p className="font-mono font-bold text-slate-900">{f.format}</p>
                  <p className={`text-xs font-medium mt-1 ${f.status === 'Supported' ? 'text-green-600' : 'text-slate-400'}`}>{f.status}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{f.note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* API Reference */}
          <section id="api" className="mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                <Code size={18} className="text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">API Reference</h2>
            </div>
            <p className="text-slate-500 mb-6 text-sm">
              The Node.js Express backend is available at <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono">http://localhost:5000</code> (development) or your API server URL.
            </p>
            <div className="space-y-6">
              {apiEndpoints.map((ep) => (
                <div key={ep.path} className="border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-3 px-5 py-3 bg-slate-50 border-b border-slate-200">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${methodColor[ep.method]}`}>{ep.method}</span>
                    <code className="text-sm font-mono font-semibold text-slate-800">{ep.path}</code>
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-slate-500 mb-4">{ep.desc}</p>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Request</p>
                        <pre className="bg-slate-900 text-green-300 text-xs p-3 rounded-lg overflow-x-auto font-mono leading-relaxed">{ep.body}</pre>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Response</p>
                        <pre className="bg-slate-900 text-blue-300 text-xs p-3 rounded-lg overflow-x-auto font-mono leading-relaxed">{ep.response}</pre>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Best Practices */}
          <section id="best-practices" className="mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                <Star size={18} className="text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Best Practices</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: 'Use clear, specific questions', desc: 'Vague questions produce vague answers. The more specific your query, the more relevant the retrieved chunks will be.' },
                { title: 'Upload high-quality PDFs', desc: 'Text-extraction quality depends on the PDF quality. Scanned PDFs without OCR will not index correctly.' },
                { title: 'Group related documents', desc: 'Upload thematically related documents together for better cross-document analysis results.' },
                { title: 'Review citations', desc: 'Always check the source citations to verify the context and page reference for critical decisions.' },
                { title: 'Use Insights before Chat', desc: 'Generate insights first to understand document scope, then use Chat for deeper, specific questions.' },
                { title: 'Refresh for new sessions', desc: 'Each browser session has an isolated document context. Clear session storage to start fresh.' },
              ].map((bp) => (
                <div key={bp.title} className="flex gap-3 p-4 border border-slate-100 rounded-xl">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 shrink-0" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{bp.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{bp.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Examples */}
          <section id="examples" className="mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                <Terminal size={18} className="text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Examples</h2>
            </div>
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-800">Example Questions</h3>
              <div className="grid md:grid-cols-2 gap-2">
                {[
                  'What is the total revenue for Q4 2024?',
                  'Summarize all identified risk factors.',
                  'What are the contract termination clauses?',
                  'Compare the two research methodologies.',
                  'List all action items and responsible parties.',
                  'What are the strategic recommendations?',
                  'Identify all financial metrics mentioned.',
                  'What compliance requirements are outlined?',
                ].map((q) => (
                  <div key={q} className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                    <ChevronRight size={12} className="text-blue-400 shrink-0" />
                    <span className="text-xs text-slate-600">{q}</span>
                  </div>
                ))}
              </div>

              <h3 className="text-base font-semibold text-slate-800 mt-6">cURL Example</h3>
              <pre className="bg-slate-900 text-green-300 text-xs p-4 rounded-xl font-mono leading-relaxed overflow-x-auto">{`# Upload a document
curl -X POST http://localhost:5000/api/upload \\
  -F "file=@report.pdf" \\
  -F "session_id=my_session_001"

# Query the document
curl -X POST http://localhost:5000/api/query \\
  -H "Content-Type: application/json" \\
  -d '{
    "session_id": "my_session_001",
    "query": "What are the key findings?"
  }'`}</pre>
            </div>
          </section>
        </main>
      </div>

      <Footer />
    </div>
  );
}
