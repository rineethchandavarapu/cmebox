# SeeMe – Enterprise Document Intelligence Platform

> Transform Documents Into Intelligence

SeeMe is an enterprise-grade document intelligence platform powered by Retrieval-Augmented Generation (RAG), enabling organizations to transform unstructured documents into searchable, actionable knowledge through AI-powered retrieval and semantic understanding.

[![Vite](https://img.shields.io/badge/Vite-8-blue?logo=vite)](https://vite.dev)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-4-black)](https://expressjs.com)
[![Gemini](https://img.shields.io/badge/Gemini-2.5%20Flash-blue?logo=google)](https://ai.google.dev)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector%20DB-orange)](https://www.trychroma.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)

---

## Features

- **Drag & Drop PDF Upload** – Upload multiple PDFs with instant processing feedback
- **AI-Powered Semantic Search** – Natural language questions answered from document context
- **Citation-Based Answers** – Every response includes exact source references with relevance scores
- **Executive Insights** – Auto-generate summaries, key findings, risks, and recommendations
- **Multi-Document Comparison** – Compare documents side-by-side with AI-generated analysis
- **Analytics Dashboard** – Keyword frequency, topic distribution, and document statistics
- **No Authentication Required** – Session-scoped workspace, no account needed

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vite, React 19, TypeScript, Tailwind CSS v4, Framer Motion |
| Backend | Node.js, Express.js, TypeScript |
| AI Model | Gemini 2.5 Flash (Google) |
| RAG Framework | LangChain Text Splitters |
| Vector Database | ChromaDB (persistent) |
| Embeddings | Google Gemini Embeddings (`text-embedding-004`) |
| PDF Processing | `pdf-parse` (in-memory) |
| Charts | Recharts |
| Deployment | Vercel (frontend) + Railway (backend) |

## Project Structure

```
CME/
├── client/                   # Vite + React 19 Application
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx         # Landing Page
│   │   │   ├── Workspace.tsx    # Document Workspace
│   │   │   ├── About.tsx        # About Page
│   │   │   ├── Documentation.tsx# Documentation
│   │   │   └── Contact.tsx      # Contact Page
│   │   ├── components/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   └── lib/
│   │       ├── api.ts           # Typed API Client
│   │       └── session.ts       # Session Management
│   └── vite.config.ts
│
├── server/                   # Express + TypeScript Application
│   ├── src/
│   │   ├── routes/           # API routes (upload, chat, documents, etc.)
│   │   ├── services/         # Core logic (pdfService, geminiService, ragService)
│   │   └── index.ts          # Server entry point
│   ├── tsconfig.json
│   └── package.json
│
└── chroma/                   # ChromaDB persistence storage directory
```

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- A Gemini API Key ([get one here](https://ai.google.dev))

### Server Setup

1. Open a terminal in `server` directory:
   ```bash
   cd server
   npm install
   ```

2. Create a `.env` file in the `server` directory:
   ```env
   GEMINI_API_KEY="your_api_key_here"
   PORT=5000
   CHROMA_URL=http://localhost:8000
   ```

3. Start the server:
   ```bash
   npm run dev
   ```
   The backend API will run on http://localhost:5000.

### Client Setup

1. Open another terminal in `client` directory:
   ```bash
   cd client
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```
   The application is available at http://localhost:5173.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/upload` | Upload and ingest a PDF |
| `GET` | `/api/documents` | List session documents |
| `DELETE` | `/api/documents/:id` | Remove a document |
| `POST` | `/api/query` | RAG-powered question answering (alias: `/api/chat`) |
| `POST` | `/api/insights/:id` | Generate document insights (alias: `/api/summary/:id`) |
| `POST` | `/api/compare` | Compare two documents |
| `GET` | `/api/analytics` | Session analytics |

## Environment Variables

### Root / Workspace (`.env.example`)

A unified configuration template is available in the root folder as `.env.example`. Copy the relevant variables to the `/server` directory `.env` file.

## License

MIT License.
