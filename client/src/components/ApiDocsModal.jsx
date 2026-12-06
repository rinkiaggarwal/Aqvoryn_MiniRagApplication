import React from 'react';
import { X, ExternalLink, Terminal, Copy, Check } from 'lucide-react';

export default function ApiDocsModal({ isOpen, onClose }) {
  const [copiedKey, setCopiedKey] = React.useState(null);

  if (!isOpen) return null;

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const uploadCurl = `curl -X POST http://localhost:5001/upload \\
  -F "sessionId=session_123" \\
  -F "file=@sample.pdf"`;

  const askCurl = `curl -X POST http://localhost:5001/ask \\
  -H "Content-Type: application/json" \\
  -d '{
    "sessionId": "session_123",
    "question": "What is overfitting?"
  }'`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">AQVORYN REST API Reference</h3>
              <p className="text-[11px] text-slate-500">Fast endpoints for RAG ingestion and question answering</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Endpoint 1 */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px]">
                  POST
                </span>
                <span className="font-mono font-bold text-slate-800">/upload</span>
              </div>
              <button
                onClick={() => handleCopy(uploadCurl, 'upload')}
                className="text-slate-500 hover:text-indigo-600 flex items-center gap-1 text-[11px]"
              >
                {copiedKey === 'upload' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                Copy cURL
              </button>
            </div>
            <p className="text-slate-600 mb-2">
              Ingests a PDF or TXT file (max 10MB), chunks into ~800 character passages with 150 overlap, generates Gemini vector embeddings, and indexes in session memory.
            </p>
            <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto">
              {uploadCurl}
            </pre>
          </div>

          {/* Endpoint 2 */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px]">
                  POST
                </span>
                <span className="font-mono font-bold text-slate-800">/ask</span>
              </div>
              <button
                onClick={() => handleCopy(askCurl, 'ask')}
                className="text-slate-500 hover:text-indigo-600 flex items-center gap-1 text-[11px]"
              >
                {copiedKey === 'ask' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                Copy cURL
              </button>
            </div>
            <p className="text-slate-600 mb-2">
              Submits a natural language query. Embeds query, performs cosine similarity search, retrieves top-4 chunks, and answers strictly grounded via Gemini Flash.
            </p>
            <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto">
              {askCurl}
            </pre>
          </div>

          {/* Other Endpoints summary */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold text-[9px]">
                  DELETE
                </span>
                <span className="font-mono font-bold text-slate-800">/document</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Purges active document and embeddings for specified session.
              </p>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white font-bold text-[9px]">
                  GET
                </span>
                <span className="font-mono font-bold text-slate-800">/health</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Returns server uptime, session count, and Gemini readiness.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <a
            href="/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1.5 text-xs"
          >
            <span>Open Full Interactive Web Docs</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 font-semibold text-slate-700 text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
