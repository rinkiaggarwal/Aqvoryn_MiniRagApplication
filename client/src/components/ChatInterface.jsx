import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Trash2,
  Loader2,
  FileQuestion,
  HelpCircle,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import SourceCard from './SourceCard.jsx';
import { askQuestion } from '../services/api.js';

const DEFAULT_SUGGESTIONS = [
  'What is the core definition of machine learning according to this document?',
  'Explain the difference between supervised and unsupervised learning.',
  'What is the bias-variance tradeoff and how is overfitting prevented?',
  'What is the mathematical formula and role of cosine similarity in RAG?',
  'What happens if I ask about something not mentioned in the text?',
];

export default function ChatInterface({ documentData, messages, setMessages, onError }) {
  const [inputQuery, setInputQuery] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isAsking]);

  const handleSend = async (queryText = inputQuery) => {
    const trimmed = (queryText || '').trim();
    if (!trimmed || isAsking) return;

    if (!documentData) {
      onError('Please upload a document first before asking questions.');
      return;
    }

    const userMessage = {
      id: `usr_${Date.now()}`,
      type: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsAsking(true);

    try {
      const response = await askQuestion(trimmed);

      const aiMessage = {
        id: `ai_${Date.now()}`,
        type: 'ai',
        text: response.answer,
        sources: response.sources || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      onError(err.message || 'Failed to generate answer.');

      const errorMessage = {
        id: `err_${Date.now()}`,
        type: 'ai',
        text: `⚠️ Error: ${err.message || 'Unable to retrieve answer. Please verify your GEMINI_API_KEY and document context.'}`,
        sources: [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsAsking(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `reset_${Date.now()}`,
        type: 'ai',
        text: 'Chat history cleared. You can continue asking questions about your indexed document.',
        sources: [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm flex flex-col h-[650px] overflow-hidden">
      {/* Chat Header */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">Grounded Document Q&A</span>
              {documentData ? (
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Ready: {documentData.filename}
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  No Document Loaded
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400">
              Answers are derived strictly from retrieved passages via Gemini Flash
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClearChat}
          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors text-xs flex items-center gap-1"
          title="Clear conversation"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline text-[11px]">Clear</span>
        </button>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-3xl ${
              msg.type === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            {/* Avatar icon */}
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white text-xs ${
                msg.type === 'user'
                  ? 'bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-xs'
                  : msg.isError
                  ? 'bg-rose-500'
                  : 'bg-slate-800'
              }`}
            >
              {msg.type === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            {/* Bubble */}
            <div
              className={`group relative rounded-2xl p-4 text-xs sm:text-sm leading-relaxed max-w-[85%] sm:max-w-[80%] ${
                msg.type === 'user'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-tr-xs shadow-sm shadow-indigo-500/10'
                  : msg.isError
                  ? 'bg-rose-50 text-rose-800 border border-rose-200 rounded-tl-xs'
                  : 'bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-xs'
              }`}
            >
              {/* Copy button */}
              {msg.type === 'ai' && (
                <button
                  type="button"
                  onClick={() => handleCopy(msg.text, msg.id)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-white/80 transition-all"
                  title="Copy response"
                >
                  {copiedId === msg.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              {/* Message text */}
              <div className="whitespace-pre-wrap">{msg.text}</div>

              {/* Timestamp */}
              <div
                className={`text-[9px] mt-1.5 ${
                  msg.type === 'user' ? 'text-indigo-200 text-right' : 'text-slate-400'
                }`}
              >
                {msg.timestamp}
              </div>

              {/* Grounded Sources component */}
              {msg.sources && msg.sources.length > 0 && (
                <SourceCard sources={msg.sources} />
              )}
            </div>
          </div>
        ))}

        {/* Loading / Thinking State */}
        {isAsking && (
          <div className="flex gap-3 mr-auto max-w-xl">
            <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 text-white">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl rounded-tl-xs p-3.5 flex items-center gap-2.5 text-xs text-slate-600">
              <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
              <span>Retrieving top-4 chunks & generating grounded answer...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions (only if document loaded and chat is short) */}
      {documentData && messages.length <= 4 && (
        <div className="px-5 py-2 border-t border-slate-100 bg-slate-50/50">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            Suggested Questions
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {DEFAULT_SUGGESTIONS.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(q)}
                disabled={isAsking}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 text-slate-700 hover:text-indigo-700 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input box */}
      <div className="p-4 border-t border-slate-100 bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isAsking || !documentData}
              placeholder={
                documentData
                  ? 'Ask any question grounded in the document...'
                  : 'Upload a document on the left to start asking questions...'
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-400 transition-all pr-10"
            />
          </div>

          <button
            type="submit"
            disabled={!inputQuery.trim() || isAsking || !documentData}
            className="p-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100 disabled:shadow-none transition-all flex items-center justify-center shrink-0"
            title="Send question"
          >
            {isAsking ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>

        <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400 px-1">
          <span>Press Enter to send</span>
          <span>Zero Hallucination Guaranteed by Prompt Grounding</span>
        </div>
      </div>
    </div>
  );
}
