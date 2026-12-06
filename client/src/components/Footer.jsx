import React from 'react';
import { Sparkles } from 'lucide-react';

export default function Footer({ onNavigate, onOpenDocs }) {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-slate-900">
              AQVORYN
            </span>
          </button>
          <p className="text-xs text-slate-500 mt-1">
            "Your documents. Your questions. Grounded answers."
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-indigo-600 transition-colors"
          >
            Home
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => onNavigate('tool')}
            className="hover:text-indigo-600 transition-colors"
          >
            Tool
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="hover:text-indigo-600 transition-colors"
          >
            How It Works
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => onNavigate('architecture')}
            className="hover:text-indigo-600 transition-colors"
          >
            Architecture
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={onOpenDocs}
            className="hover:text-indigo-600 transition-colors"
          >
            API Docs
          </button>
          <span>&bull;</span>
          <a
            href="/health"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-indigo-600 transition-colors"
          >
            Health
          </a>
        </div>
      </div>
    </footer>
  );
}
