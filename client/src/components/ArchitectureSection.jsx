import React from 'react';
import {
  Database,
  ShieldAlert,
  Terminal,
  Code2,
  Layers,
  CheckSquare,
  ArrowRight,
  Server,
} from 'lucide-react';

const ENDPOINTS = [
  {
    method: 'POST',
    path: '/upload',
    badgeClass: 'bg-emerald-600 text-white',
    summary: 'Upload PDF/TXT (max 10 MB), extract text, chunk (~800 chars), embed & index in session RAM.',
  },
  {
    method: 'POST',
    path: '/ask',
    badgeClass: 'bg-emerald-600 text-white',
    summary: 'Embed user question, retrieve Top-4 chunks via cosine similarity, and generate grounded answer.',
  },
  {
    method: 'DELETE',
    path: '/document',
    badgeClass: 'bg-rose-600 text-white',
    summary: 'Remove active document and purge all associated embedding vectors for the current session.',
  },
  {
    method: 'GET',
    path: '/document/status',
    badgeClass: 'bg-blue-600 text-white',
    summary: 'Return whether an indexed document exists for a given sessionId.',
  },
  {
    method: 'GET',
    path: '/health',
    badgeClass: 'bg-blue-600 text-white',
    summary: 'Server operational status, uptime, active session count, and Gemini configuration.',
  },
  {
    method: 'GET',
    path: '/docs',
    badgeClass: 'bg-blue-600 text-white',
    summary: 'Interactive OpenAPI 3.0 REST API documentation page and JSON spec (/docs/openapi.json).',
  },
];

export default function ArchitectureSection({ onNavigate, onOpenDocs }) {
  return (
    <section className="py-12 md:py-16 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 border border-violet-100 text-xs font-bold text-violet-700 uppercase tracking-wider mb-3">
            System Architecture & REST API
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Engineered for Grounding, Privacy, and Speed
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Understanding the mathematics, in-memory vector indexing, prompt engineering, and REST API behind AQVORYN.
          </p>
        </div>

        {/* 3 Key Architecture Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Card 1: Vector Math */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Code2 className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 mb-2">Cosine Similarity Metric</h2>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Vector alignment is computed by normalizing the inner dot product of query and passage embeddings:
            </p>
            <div className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] leading-relaxed mb-3">
              similarity(A, B) = (A · B) / (||A|| · ||B||)
              <br />
              = Σ(Ai·Bi) / [√(ΣAi²) · √(ΣBi²)]
            </div>
            <p className="text-[11px] text-slate-500">
              Matches passages by geometric direction in high-dimensional semantic space rather than raw word frequency.
            </p>
          </div>

          {/* Card 2: Chunking Strategy */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 mb-2">Sliding Window Chunking</h2>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Preserves contextual coherence by breaking documents into targeted windows with deliberate overlap:
            </p>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckSquare className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span><strong>Window Size:</strong> ~800 characters per passage</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckSquare className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span><strong>Overlap Buffer:</strong> 150 characters to retain boundary sentences</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckSquare className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span><strong>Boundary Snapping:</strong> Splits at sentence and paragraph terminators</span>
              </li>
            </ul>
          </div>

          {/* Card 3: Strict Grounding */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 mb-2">Zero-Hallucination Prompt</h2>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              The generative foundation model operates under strict guardrails forbidding external assumptions:
            </p>
            <div className="p-3 rounded-lg bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-950 italic leading-relaxed">
              "Answer using ONLY the retrieved context. If the answer is unavailable in the context, explicitly say that it could not be found in the uploaded document."
            </div>
            <p className="text-[11px] text-slate-500 mt-3">
              Guarantees every answer is traceable to verified document excerpts.
            </p>
          </div>
        </div>

        {/* REST API Endpoints Overview Card */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Backend REST API Endpoints</h2>
                <p className="text-xs text-slate-500">Express.js API routes with validation and rate limiting</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenDocs}
                className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition-colors flex items-center gap-1.5"
              >
                <Terminal className="w-3.5 h-3.5" />
                cURL Quick Reference
              </button>
              <a
                href="/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
              >
                Full OpenAPI Docs
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ENDPOINTS.map((ep) => (
              <div
                key={`${ep.method}-${ep.path}`}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-start gap-3"
              >
                <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] shrink-0 mt-0.5 ${ep.badgeClass}`}>
                  {ep.method}
                </span>
                <div>
                  <div className="font-mono font-bold text-xs text-slate-900">{ep.path}</div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{ep.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* In-Memory Privacy & Session Isolation Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-semibold text-indigo-200">
              <Database className="w-3 h-3" />
              In-Memory Vector Store
            </div>
            <h3 className="text-lg font-bold">Session Isolation & Ephemeral Memory</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every browser session receives an isolated vector store. Documents and embeddings reside purely in volatile RAM and are automatically purged when you remove them or when the server restarts or sleeps.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('tool')}
            className="shrink-0 px-5 py-3 rounded-xl bg-white text-slate-900 font-semibold text-xs hover:bg-slate-100 transition-all flex items-center gap-2"
          >
            Try AQVORYN Tool
            <ArrowRight className="w-4 h-4 text-indigo-600" />
          </button>
        </div>
      </div>
    </section>
  );
}
