import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen, Hash, Percent, FileText } from 'lucide-react';

export default function SourceCard({ sources }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!Array.isArray(sources) || sources.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 border border-indigo-100 rounded-xl bg-indigo-50/40 overflow-hidden text-xs transition-all">
      {/* Toggle button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between text-left font-medium text-indigo-900 hover:bg-indigo-50/80 transition-colors"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>
            View Sources ({sources.length} retrieved context passage{sources.length > 1 ? 's' : ''})
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-indigo-600 font-semibold">
          <span>{isOpen ? 'Hide' : 'Expand'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Expanded list of sources */}
      {isOpen && (
        <div className="p-3 pt-1 border-t border-indigo-100/70 space-y-2.5 bg-white/70">
          {sources.map((source, index) => {
            const similarityPercent = source.similarityScore !== undefined
              ? (source.similarityScore * 100).toFixed(1)
              : null;

            return (
              <div
                key={source.chunkId || index}
                className="p-3 rounded-lg border border-slate-200/90 bg-white shadow-xs hover:border-indigo-200 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 text-xs flex items-center gap-1">
                      <Hash className="w-3 h-3 text-indigo-500" />
                      {source.chunkId || `Chunk ${index + 1}`}
                    </span>
                    {source.pageNumber && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold flex items-center gap-1">
                        <FileText className="w-2.5 h-2.5 text-slate-500" />
                        Page {source.pageNumber}
                      </span>
                    )}
                  </div>

                  {similarityPercent && (
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-100">
                      <Percent className="w-2.5 h-2.5 text-emerald-500" />
                      <span>{similarityPercent}% Similarity</span>
                    </div>
                  )}
                </div>

                {/* Retrieved Text excerpt */}
                <p className="text-slate-700 text-[11px] leading-relaxed font-mono bg-slate-50/70 p-2 rounded border border-slate-100 max-h-36 overflow-y-auto whitespace-pre-wrap select-text">
                  {source.text}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
