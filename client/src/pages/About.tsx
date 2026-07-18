import { Brain, Target, Layers, Shield, Zap, Database, Search, FileText, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const techStack = [
  { name: 'Vite', role: 'Frontend Tooling', icon: Layers },
  { name: 'Express.js', role: 'Backend API', icon: Zap },
  { name: 'Gemini 2.5 Flash', role: 'AI Generation', icon: Brain },
  { name: 'LangChain', role: 'RAG Orchestration', icon: Search },
  { name: 'ChromaDB', role: 'Vector Database', icon: Database },
  { name: 'pdf-parse', role: 'PDF Processing', icon: FileText },
  { name: 'Gemini Embeddings', role: 'Text Embeddings', icon: Target },
  { name: 'TypeScript', role: 'Type Safety', icon: Shield },
];

const ragSteps = [
  { num: '01', title: 'Text Extraction', desc: 'pdf-parse extracts raw text from uploaded PDF buffers on the server side instantly.' },
  { num: '02', title: 'Semantic Chunking', desc: 'LangChain\'s RecursiveCharacterTextSplitter divides text into 800-character chunks with 150-character overlap.' },
  { num: '03', title: 'Vector Embeddings', desc: 'Gemini Text Embeddings (text-embedding-004) convert text chunks into high-dimensional semantic vectors.' },
  { num: '04', title: 'ChromaDB Indexing', desc: 'Vectors are stored in local ChromaDB collections with cosine similarity metric configured.' },
  { num: '05', title: 'Semantic Retrieval', desc: 'User query is embedded and compared against stored vectors to pull the top-K relevant contexts.' },
  { num: '06', title: 'AI Generation', desc: 'Context-enriched prompts are generated and resolved through Gemini 2.5 Flash for cited answers.' },
  { num: '07', title: 'Citation Extraction', desc: 'Source documents and text excerpts are mapped alongside the generated answer for traceability.' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16 px-6 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full border border-blue-100 mb-6">
            <Brain size={14} className="text-blue-600" />
            <span className="text-xs font-semibold text-blue-700">Enterprise Document Intelligence</span>
          </div>
          <h1 className="text-5xl font-bold text-slate-900 mb-6 tracking-tight">
            About SeeMe
          </h1>
          <p className="text-xl text-slate-500 leading-relaxed max-w-2xl mx-auto">
            SeeMe exists to bridge the gap between unstructured business data and actionable intelligence — making every document a searchable, queryable knowledge asset.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
          <div className="bg-blue-700 rounded-3xl p-8 text-white">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-6">
              <Target size={20} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-blue-100 leading-relaxed text-lg">
              To democratize document intelligence by giving every organization the power to extract, search, and reason over their institutional knowledge through enterprise-grade AI — without requiring data science expertise.
            </p>
          </div>
          <div className="bg-slate-900 rounded-3xl p-8 text-white">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-6">
              <Layers size={20} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
            <p className="text-slate-300 leading-relaxed text-lg">
              A world where organizations never lose knowledge locked in documents. Where every report, contract, and manual is instantly queryable, comparable, and summarizable — enabling faster decisions and deeper insights across every industry.
            </p>
          </div>
        </div>
      </section>

      {/* Why SeeMe Exists */}
      <section className="py-16 px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-6 text-center">Why SeeMe Exists</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                title: 'The Problem',
                content: 'Organizations produce thousands of documents — reports, contracts, policies, research — that contain critical knowledge. Finding specific information requires hours of manual search, leading to decisions made on incomplete data.'
              },
              {
                title: 'The Solution',
                content: 'SeeMe\'s RAG pipeline transforms static documents into a living, queryable knowledge base. Ask plain-English questions and receive precise answers with citations from the exact documents, instantly.'
              },
              {
                title: 'The Impact',
                content: 'Teams spend 80% less time searching documents and more time acting on insights. Institutional knowledge becomes accessible to everyone, not just those who\'ve read every report.'
              },
              {
                title: 'The Future',
                content: 'As organizations grow, their document libraries expand. SeeMe scales linearly — each new document enriches the knowledge base, making the system smarter over time.'
              }
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="text-base font-semibold text-slate-900 mb-3">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Our Technology</h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              SeeMe is built on a carefully curated stack of modern, battle-tested technologies designed for enterprise performance and reliability.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {techStack.map(({ name, role, icon: Icon }) => (
              <div key={name} className="card text-center group">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-100 transition-colors">
                  <Icon size={18} className="text-blue-600" />
                </div>
                <p className="text-sm font-semibold text-slate-900">{name}</p>
                <p className="text-xs text-slate-400 mt-1">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RAG Pipeline */}
      <section className="py-16 px-6 bg-slate-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Enterprise RAG Architecture</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              A seven-stage pipeline from raw PDF to precise, citation-backed answers.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {ragSteps.slice(0, 4).map((step) => (
              <div key={step.num} className="bg-slate-800 rounded-2xl p-5 border border-slate-700">
                <div className="text-blue-400 text-xs font-bold mb-2">{step.num}</div>
                <h3 className="text-sm font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            {ragSteps.slice(4).map((step) => (
              <div key={step.num} className="bg-slate-800 rounded-2xl p-5 border border-slate-700">
                <div className="text-blue-400 text-xs font-bold mb-2">{step.num}</div>
                <h3 className="text-sm font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Ready to get started?</h2>
          <p className="text-slate-500 mb-8">Upload your first PDF and experience enterprise document intelligence in seconds.</p>
          <Link to="/workspace" className="btn-primary text-base px-8 py-3" id="about-cta">
            Open Workspace <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
