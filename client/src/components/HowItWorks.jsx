import React from 'react';
import { UploadCloud, Scissors, Cpu, Search, CheckCircle, ArrowRight } from 'lucide-react';

const steps = [
  {
    step: '01',
    title: 'Document Ingestion',
    desc: 'Upload PDF or TXT files up to 10 MB. Text is extracted, normalized, and stripped of unreadable formatting or empty artifacts.',
    icon: UploadCloud,
    badge: 'pdf-parse & UTF-8',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    step: '02',
    title: 'Text Chunking',
    desc: 'The document is split into overlapping passages (~800 characters each with a 150-character overlap window) to prevent loss of boundary context.',
    icon: Scissors,
    badge: '800 chars / 150 overlap',
    color: 'from-indigo-600 to-violet-600',
  },
  {
    step: '03',
    title: 'Gemini Vector Embeddings',
    desc: 'Each chunk is transformed into high-dimensional numerical vectors using Google Gemini embedding-001, capturing semantic essence.',
    icon: Cpu,
    badge: 'gemini-embedding-001',
    color: 'from-violet-600 to-purple-600',
  },
  {
    step: '04',
    title: 'Cosine Similarity Retrieval',
    desc: 'User queries are converted into vectors in real time. The mathematical dot product and Euclidean norm rank the top-4 most relevant chunks.',
    icon: Search,
    badge: 'Top-4 Nearest Neighbors',
    color: 'from-purple-600 to-pink-600',
  },
  {
    step: '05',
    title: 'Grounded Answer Generation',
    desc: 'Gemini Flash synthesizes an answer using strictly the top-4 retrieved passages, accompanied by source chunk IDs, similarity scores, and page citations.',
    icon: CheckCircle,
    badge: 'Gemini Flash & Citations',
    color: 'from-emerald-500 to-teal-600',
  },
];

export default function HowItWorks({ onNavigate }) {
  return (
    <section className="py-12 md:py-16 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-xs font-bold text-indigo-700 uppercase tracking-wider mb-3">
            Core Technical Pipeline
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            The 5-Step Retrieval-Augmented Generation Workflow
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            How AQVORYN turns raw unstructured documents into verifiable, zero-hallucination answers.
          </p>
        </div>

        {/* 5-step cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative p-5 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black text-slate-300 group-hover:text-indigo-400 transition-colors">
                      {item.step}
                    </span>
                    <div
                      className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${item.color} text-white flex items-center justify-center shadow-xs`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <h2 className="text-sm font-bold text-slate-900 mb-2">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200/60">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide bg-slate-50 px-2 py-1 rounded border border-slate-200/60">
                    {item.badge}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Page Navigation Footer CTA */}
        <div className="mt-12 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Ready to test the pipeline live?</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload a PDF or TXT document in the AQVORYN Tool or inspect the underlying system architecture.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('tool')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all flex items-center gap-1.5"
            >
              Open AQVORYN Tool
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('architecture')}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold transition-colors"
            >
              View Architecture & API
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
