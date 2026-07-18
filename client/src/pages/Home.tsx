import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  FileText, Search, Brain, Zap, BarChart3, GitMerge,
  Upload, ChevronRight, CheckCircle, Star, ArrowRight, Play,
  MessageSquare, Database, Layers, Target,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// ─── Animations ───────────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
};

const stagger = (delay = 0.1) => ({
  hidden: {},
  show: { transition: { staggerChildren: delay } },
});

function AnimatedSection({ children, className = '', immediate = false }: { children: React.ReactNode; className?: string; immediate?: boolean }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });
  return (
    <motion.div ref={ref} variants={stagger()} initial="hidden" animate={(inView || immediate) ? 'show' : 'hidden'} className={className}>
      {children}
    </motion.div>
  );
}

// ─── Dashboard Mockup ─────────────────────────────────────────────────────────
function DashboardMockup() {
  return (
    <div className="relative">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Top bar */}
        <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-300" />
            <div className="w-3 h-3 rounded-full bg-yellow-300" />
            <div className="w-3 h-3 rounded-full bg-green-300" />
          </div>
          <div className="ml-3 flex-1 bg-white rounded-md px-3 py-1 text-xs text-slate-400 border border-slate-200">
            seeme.ai/workspace
          </div>
        </div>

        <div className="grid grid-cols-3 gap-0 divide-x divide-slate-100">
          {/* Left panel */}
          <div className="p-4 space-y-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Documents</p>
            {[
              { name: 'Q4 Report.pdf', pages: 24, status: 'ready' },
              { name: 'Contract 2024.pdf', pages: 12, status: 'ready' },
              { name: 'Research Brief.pdf', pages: 38, status: 'indexing' },
            ].map((doc) => (
              <div key={doc.name} className="flex items-start gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                <FileText size={14} className="text-blue-500 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-700 truncate">{doc.name}</p>
                  <p className="text-[10px] text-slate-400">{doc.pages} pages</p>
                </div>
                <span className={`shrink-0 w-2 h-2 rounded-full mt-1 ${doc.status === 'ready' ? 'bg-green-400' : 'bg-yellow-400 animate-pulse'}`} />
              </div>
            ))}
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-3 text-center">
              <Upload size={14} className="text-slate-300 mx-auto mb-1" />
              <p className="text-[10px] text-slate-400">Drop PDF here</p>
            </div>
          </div>

          {/* Chat panel */}
          <div className="col-span-2 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center">
                <Brain size={12} className="text-white" />
              </div>
              <p className="text-xs font-semibold text-slate-700">AI Knowledge Assistant</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-blue-700">[Q4 Report]:</span> Revenue increased by 34% year-over-year, driven by enterprise client acquisitions and expansion in APAC markets...
            </div>
            <div className="flex justify-end">
              <div className="bg-blue-600 text-white rounded-xl px-3 py-2 text-xs max-w-[80%]">
                Summarize the key risks from Q4?
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-blue-700">[Q4 Report, p.18]:</span> Three primary risk factors identified: supply chain volatility, regulatory compliance in EU markets, and talent retention challenges in engineering...
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-2 mt-auto">
              {[
                { label: 'Accuracy', value: '99%' },
                { label: 'Chunks', value: '1,284' },
                { label: 'Sources', value: '3 docs' },
              ].map((s) => (
                <div key={s.label} className="bg-blue-50 rounded-lg p-2 text-center">
                  <p className="text-sm font-bold text-blue-700">{s.value}</p>
                  <p className="text-[10px] text-blue-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating badges */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3 }}
        className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg border border-slate-100 px-3 py-2 flex items-center gap-2"
      >
        <div className="w-2 h-2 bg-green-400 rounded-full" />
        <span className="text-xs font-semibold text-slate-700">RAG Active</span>
      </motion.div>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ repeat: Infinity, duration: 3.5, delay: 0.5 }}
        className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-lg border border-slate-100 px-3 py-2 flex items-center gap-2"
      >
        <BarChart3 size={14} className="text-blue-500" />
        <span className="text-xs font-semibold text-slate-700">99% Accuracy</span>
      </motion.div>
    </div>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
const features = [
  {
    icon: Brain,
    title: 'Document Intelligence',
    description: 'AI-powered understanding of your documents, extracting meaning, context, and relationships across your entire knowledge base.',
    color: 'blue',
  },
  {
    icon: Search,
    title: 'AI-Powered Search',
    description: 'Go beyond keyword matching with semantic search that understands the intent behind your questions.',
    color: 'indigo',
  },
  {
    icon: Database,
    title: 'Semantic Retrieval',
    description: 'Vector embeddings stored in ChromaDB enable lightning-fast retrieval of the most relevant document chunks.',
    color: 'violet',
  },
  {
    icon: FileText,
    title: 'Executive Summaries',
    description: 'Instantly generate professional executive summaries, key findings, and business highlights from any document.',
    color: 'blue',
  },
  {
    icon: Target,
    title: 'Citation-Based Answers',
    description: 'Every answer includes precise citations showing exactly which document and section the information came from.',
    color: 'indigo',
  },
  {
    icon: Zap,
    title: 'Knowledge Extraction',
    description: 'Automatically identify action items, risk factors, recommendations, and strategic insights from business documents.',
    color: 'violet',
  },
  {
    icon: GitMerge,
    title: 'Multi-Document Analysis',
    description: 'Compare, contrast, and synthesize insights across multiple documents simultaneously for comprehensive analysis.',
    color: 'blue',
  },
  {
    icon: BarChart3,
    title: 'Business Insights',
    description: 'Analytics dashboard with keyword maps, topic distribution, and knowledge coverage metrics.',
    color: 'indigo',
  },
];

const colorMap: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-600',
  indigo: 'bg-indigo-50 text-indigo-600',
  violet: 'bg-violet-50 text-violet-600',
};

// ─── Steps ────────────────────────────────────────────────────────────────────
const steps = [
  { step: '01', icon: Upload, title: 'Upload Documents', desc: 'Drag & drop PDF documents into your secure workspace. Support for business reports, contracts, research papers, and manuals.' },
  { step: '02', icon: Layers, title: 'AI Processes Content', desc: 'pdf-parse extracts text from every page, handling complex layouts, tables, and multi-column formats.' },
  { step: '03', icon: Database, title: 'Vector Embeddings Created', desc: 'Gemini Text Embeddings convert text chunks into high-dimensional vector embeddings capturing semantic meaning.' },
  { step: '04', icon: Search, title: 'Semantic Search Activated', desc: 'ChromaDB indexes your vectors enabling sub-second semantic search across thousands of document chunks.' },
  { step: '05', icon: MessageSquare, title: 'Receive Context-Aware Answers', desc: 'Gemini 2.5 Flash synthesizes retrieved context into precise, citation-backed answers to your questions.' },
];

// ─── Testimonials ─────────────────────────────────────────────────────────────
const testimonials = [
  {
    quote: 'Finally a tool that lets me ask plain English questions across all my reports and get cited answers. Saved me hours of digging through PDFs every week.',
    name: 'Alex R.',
    title: 'Business Analyst',
    company: 'Independent',
    rating: 5,
  },
  {
    quote: 'The document comparison feature is exactly what I needed for contract reviews. It highlights differences clearly and gives a combined summary instantly.',
    name: 'Jamie L.',
    title: 'Operations Manager',
    company: 'Startup',
    rating: 5,
  },
  {
    quote: 'Clean UI, fast responses, and the citations actually point to the right sections. Works great for research papers and technical documentation.',
    name: 'Sam K.',
    title: 'Researcher',
    company: 'University',
    rating: 5,
  },
];

// ─── FAQ ──────────────────────────────────────────────────────────────────────
const faqs = [
  {
    q: 'How does SeeMe work?',
    a: 'SeeMe uses Retrieval-Augmented Generation (RAG). Your PDFs are processed, chunked into semantic segments, and converted to vector embeddings stored in ChromaDB. When you ask a question, we retrieve the most relevant chunks and use Gemini AI to generate a precise, cited answer.',
  },
  {
    q: 'What file formats are supported?',
    a: 'SeeMe supports PDF, DOCX, DOC, XLSX, XLS, CSV, TXT, and Markdown (MD) files — covering the vast majority of business documents, reports, contracts, spreadsheets, and research papers.',
  },
  {
    q: 'How secure are my uploaded documents?',
    a: 'Documents are scoped to your unique browser session and stored temporarily in memory. No documents are persisted between sessions or shared with other users. For enterprise deployments, we support private hosting with your own ChromaDB and storage.',
  },
  {
    q: 'Can I upload multiple PDFs?',
    a: 'Yes. You can upload as many PDFs as needed. SeeMe will index all documents and can answer questions across your entire document collection simultaneously, with cross-document analysis and comparison capabilities.',
  },
  {
    q: 'Does SeeMe use RAG?',
    a: 'Absolutely. RAG (Retrieval-Augmented Generation) is at the core of SeeMe. We use LangChain for text splitting, Gemini Text Embeddings, ChromaDB as the vector store, and Gemini 2.5 Flash as the generation model.',
  },
  {
    q: 'How are answers generated?',
    a: 'Retrieved document chunks are assembled into a structured context prompt that is sent to Gemini 2.5 Flash. The model is instructed to answer based only on the provided context and include inline citations, ensuring accuracy and traceability.',
  },
];

// ─── Stats ────────────────────────────────────────────────────────────────────
const stats = [
  { value: 'PDF', label: 'Native Support' },
  { value: 'RAG', label: 'Powered Search' },
  { value: 'Gemini', label: '2.5 Flash AI' },
  { value: 'Free', label: 'No Login Needed' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-white to-white pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-blue-50/60 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left */}
            <AnimatedSection immediate>
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full border border-blue-100 mb-6">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-xs font-semibold text-blue-700">Powered by Powerfull AI + RAG</span>
              </motion.div>

              <motion.h1 variants={fadeUp} className="text-5xl lg:text-6xl font-bold text-slate-900 leading-[1.1] tracking-tight mb-6">
                Unlock Intelligence Hidden Inside Your{' '}
                <span className="gradient-text">Documents</span>
              </motion.h1>

              <motion.p variants={fadeUp} className="text-lg text-slate-500 leading-relaxed mb-8 max-w-xl">
                SeeMe helps organizations search, analyze, summarize, and retrieve insights from business documents using enterprise-grade AI and Retrieval-Augmented Generation.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-wrap gap-3 mb-10">
                <Link
                  to="/workspace"
                  className="btn-primary text-base px-6 py-3"
                  id="hero-upload-cta"
                >
                  <Upload size={18} />
                  Upload Documents
                </Link>
                <Link
                  to="/documentation"
                  className="btn-secondary text-base px-6 py-3"
                  id="hero-demo-cta"
                >
                  <Play size={16} className="text-slate-500" />
                  See How It Works
                </Link>
              </motion.div>

              <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-6">
                {['No login required', 'PDF support', 'Citation-backed answers'].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle size={16} className="text-green-500" />
                    {item}
                  </div>
                ))}
              </motion.div>
            </AnimatedSection>

            {/* Right – Dashboard */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
            >
              <DashboardMockup />
            </motion.div>
          </div>

          {/* Stats */}
          <AnimatedSection className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((s) => (
              <motion.div key={s.label} variants={fadeUp} className="text-center">
                <div className="stat-value text-4xl mb-1">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </motion.div>
            ))}
          </AnimatedSection>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="section bg-slate-50">
        <div className="container-xl">
          <AnimatedSection className="text-center mb-14">
            <motion.div variants={fadeUp} className="badge badge-blue mb-4 mx-auto">Platform Features</motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold text-slate-900 mb-4">
              Everything you need for document intelligence
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-slate-500 max-w-2xl mx-auto">
              From semantic search to executive summaries, SeeMe delivers the full spectrum of enterprise document intelligence capabilities.
            </motion.p>
          </AnimatedSection>

          <AnimatedSection className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <motion.div key={f.title} variants={fadeUp} className="card group cursor-default">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${colorMap[f.color]}`}>
                    <Icon size={20} />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.description}</p>
                </motion.div>
              );
            })}
          </AnimatedSection>
        </div>
      </section>

      {/* ── How it Works ── */}
      <section id="how-it-works" className="section bg-white">
        <div className="container-xl">
          <AnimatedSection className="text-center mb-14">
            <motion.div variants={fadeUp} className="badge badge-blue mb-4 mx-auto">How It Works</motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold text-slate-900 mb-4">
              Five steps from upload to insight
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-slate-500 max-w-xl mx-auto">
              Our enterprise RAG pipeline processes your documents end-to-end in seconds.
            </motion.p>
          </AnimatedSection>

          <div className="relative">
            {/* Connector line */}
            <div className="absolute top-8 left-8 right-8 h-px bg-gradient-to-r from-blue-100 via-blue-300 to-blue-100 hidden lg:block" />

            <AnimatedSection className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {steps.map((s) => {
                const Icon = s.icon;
                return (
                  <motion.div key={s.step} variants={fadeUp} className="relative text-center lg:text-left">
                    <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto lg:mx-0 mb-4 relative z-10 shadow-lg shadow-blue-100">
                      <Icon size={24} className="text-white" />
                    </div>
                    <span className="text-xs font-bold text-blue-400 mb-2 block">{s.step}</span>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">{s.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
                  </motion.div>
                );
              })}
            </AnimatedSection>
          </div>

          <div className="mt-12 text-center">
            <Link to="/workspace" className="btn-primary text-base px-8 py-3" id="hiw-cta">
              Start Now <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="section bg-slate-50">
        <div className="container-xl">
          <AnimatedSection className="text-center mb-14">
            <motion.div variants={fadeUp} className="badge badge-blue mb-4 mx-auto">Testimonials</motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold text-slate-900 mb-4">
              Trusted by enterprise teams
            </motion.h2>
          </AnimatedSection>

          <AnimatedSection className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={fadeUp} className="card flex flex-col gap-4">
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <blockquote className="text-slate-700 text-sm leading-relaxed flex-1">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold">
                    {t.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.title} · {t.company}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatedSection>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="section bg-white">
        <div className="container-xl max-w-3xl">
          <AnimatedSection className="text-center mb-14">
            <motion.div variants={fadeUp} className="badge badge-blue mb-4 mx-auto">FAQ</motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold text-slate-900 mb-4">
              Frequently asked questions
            </motion.h2>
          </AnimatedSection>

          <AnimatedSection className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div key={i} variants={fadeUp} className="border border-slate-200 rounded-xl overflow-hidden">
                <button
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer border-none"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  id={`faq-${i}`}
                  aria-expanded={openFaq === i}
                >
                  <span className="text-sm font-semibold text-slate-900">{faq.q}</span>
                  <ChevronRight
                    size={16}
                    className={`shrink-0 text-slate-400 transition-transform duration-200 ${openFaq === i ? 'rotate-90' : ''}`}
                  />
                </button>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="px-6 pb-4 text-sm text-slate-500 leading-relaxed border-t border-slate-100"
                  >
                    <p className="pt-3">{faq.a}</p>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatedSection>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20 px-6 bg-blue-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4 tracking-tight">
            Ready to unlock your document intelligence?
          </h2>
          <p className="text-blue-200 text-lg mb-8 max-w-xl mx-auto">
            Upload your first PDF and start getting AI-powered answers in seconds. No account required.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/workspace" className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-blue-700 font-semibold rounded-xl hover:bg-blue-50 transition-all shadow-lg" id="bottom-cta-upload">
              <Upload size={18} />
              Upload Documents
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-3.5 border-2 border-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition-all" id="bottom-cta-sales">
              Contact<ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
