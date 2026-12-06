import React from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Cpu,
  Search,
  Sparkles,
  FileCheck,
  UploadCloud,
  MessageSquareText,
  BookOpenCheck,
} from 'lucide-react';

export default function Hero({ onNavigate }) {
  return (
    <section className="relative overflow-hidden py-14 md:py-20 bg-gradient-to-b from-white via-indigo-50/25 to-slate-50">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-tr from-indigo-200/30 via-violet-200/20 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Product Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-indigo-100 shadow-sm text-xs font-semibold text-indigo-700 mb-6 hover:border-indigo-200 transition-all">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>AQVORYN &bull; Retrieval-Augmented Generation</span>
        </div>

        {/* Primary Heading */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
          Ask Anything.{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 bg-clip-text text-transparent">
            Find Answers in Your Documents.
          </span>
        </h1>

        {/* Product Tagline & Description */}
        <p className="mt-4 text-lg sm:text-xl font-medium text-indigo-900/80 max-w-2xl mx-auto">
          "Your documents. Your questions. Grounded answers."
        </p>

        <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          AQVORYN implements an end-to-end Retrieval-Augmented Generation pipeline.
          Upload your PDF or TXT files, generate real mathematical vector embeddings with Google Gemini,
          and ask questions answered strictly with verified source citations.
        </p>

        {/* Action CTAs: Navigate directly from Home (Page 1) to Tool (Page 2) */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('tool')}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            Launch AQVORYN Tool
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white text-slate-700 font-semibold text-sm border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2"
          >
            Explore How It Works
          </button>
        </div>

        {/* Value Proposition Pills */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/85 border border-slate-200/80 shadow-xs">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">Strictly Grounded</div>
              <div className="text-[11px] text-slate-500">Zero outside hallucinations</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/85 border border-slate-200/80 shadow-xs">
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">Gemini Embeddings</div>
              <div className="text-[11px] text-slate-500">Continuous vector space</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/85 border border-slate-200/80 shadow-xs">
            <div className="p-2 rounded-lg bg-violet-50 text-violet-600">
              <Search className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">Top-4 Cosine Retrieval</div>
              <div className="text-[11px] text-slate-500">Mathematical similarity</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/85 border border-slate-200/80 shadow-xs">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <FileCheck className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">Source Passages</div>
              <div className="text-[11px] text-slate-500">Chunk & page attribution</div>
            </div>
          </div>
        </div>

        {/* 3-Card Introduction Overview */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-indigo-200 transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <UploadCloud className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 mb-1.5">1. Upload Any PDF or TXT</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Drop files up to 10 MB or test instantly with the built-in Machine Learning study guide. Text is extracted, cleaned, and split into overlapping 800-character chunks.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-indigo-200 transition-all">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-4">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 mb-1.5">2. Ask Natural Questions</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your question is embedded in real time using Gemini embeddings and matched against your document via cosine similarity to surface the top-4 passages.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-indigo-200 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-bold text-slate-900 mb-1.5">3. Verify Every Source</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Expand the citations drawer under any response to inspect exact chunk IDs, page numbers, similarity percentages, and verbatim source excerpts.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
