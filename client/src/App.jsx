import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import DocumentUpload from './components/DocumentUpload.jsx';
import ChatInterface from './components/ChatInterface.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import ArchitectureSection from './components/ArchitectureSection.jsx';
import ApiDocsModal from './components/ApiDocsModal.jsx';
import Footer from './components/Footer.jsx';
import { checkHealth, getDocumentStatus } from './services/api.js';
import { AlertCircle, X, ArrowRight } from 'lucide-react';

const PAGE_ROUTES = {
  '/': 'home',
  '/tool': 'tool',
  '/workspace': 'tool',
  '/how-it-works': 'how-it-works',
  '/architecture': 'architecture',
};

const ROUTE_PATHS = {
  home: '/',
  tool: '/tool',
  'how-it-works': '/how-it-works',
  architecture: '/architecture',
};

function getPageFromPath(pathname) {
  const normalized = (pathname || '/').replace(/\/+$/, '') || '/';
  return PAGE_ROUTES[normalized] || 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(() => getPageFromPath(window.location.pathname));
  const [documentData, setDocumentData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [serverStatus, setServerStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome_msg',
      type: 'ai',
      text: 'Hello! I am AQVORYN. Upload a document on the left panel or click "Load Sample Machine Learning Guide" to start asking questions.',
      sources: [],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(getPageFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    // 1. Initial health check
    checkHealth()
      .then((status) => setServerStatus(status))
      .catch((err) => console.error('Health check error:', err));

    // 2. Initial document check for current session
    getDocumentStatus()
      .then((res) => {
        if (res.success && res.hasDocument && res.document) {
          setDocumentData(res.document);
        }
      })
      .catch((err) => console.error('Document check error:', err));
  }, []);

  const navigateTo = (pageId) => {
    const targetPath = ROUTE_PATHS[pageId] || '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ page: pageId }, '', targetPath);
    }
    setCurrentPage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleError = (msg) => {
    setErrorMessage(msg);
    setTimeout(() => {
      setErrorMessage((curr) => (curr === msg ? '' : curr));
    }, 8000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white">
      {/* Toast Error Alert */}
      {errorMessage && (
        <div className="fixed top-20 right-4 z-50 max-w-md p-4 rounded-xl bg-rose-600 text-white shadow-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs leading-relaxed">
            <span className="font-bold">Error: </span>
            {errorMessage}
          </div>
          <button
            onClick={() => setErrorMessage('')}
            className="p-1 rounded-lg hover:bg-rose-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Navigation Bar across all 4 pages */}
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        serverStatus={serverStatus}
        onOpenDocs={() => setIsDocsOpen(true)}
      />

      <main className="flex-1">
        {/* Page 1: Home (Introduction) */}
        {currentPage === 'home' && <Hero onNavigate={navigateTo} />}

        {/* Page 2: Actual Tool (Document Q&A Workspace) */}
        {currentPage === 'tool' && (
          <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  AQVORYN Document Q&A Workspace
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Upload your document and ask questions grounded strictly in retrieved passages
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {serverStatus && !serverStatus.geminiConfigured && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Notice: Configure GEMINI_API_KEY in .env to enable AI responses.</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => navigateTo('how-it-works')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-700 text-xs font-semibold transition-colors"
                >
                  <span>How It Works</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Two-Column Grid: Left Ingestion, Right Chat */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 h-full">
                <DocumentUpload
                  documentData={documentData}
                  onDocumentChange={setDocumentData}
                  isProcessing={isProcessing}
                  setIsProcessing={setIsProcessing}
                  onError={handleError}
                />
              </div>

              <div className="lg:col-span-8">
                <ChatInterface
                  documentData={documentData}
                  messages={messages}
                  setMessages={setMessages}
                  onError={handleError}
                />
              </div>
            </div>
          </section>
        )}

        {/* Page 3: How It Works */}
        {currentPage === 'how-it-works' && <HowItWorks onNavigate={navigateTo} />}

        {/* Page 4: Architecture & API */}
        {currentPage === 'architecture' && (
          <ArchitectureSection
            onNavigate={navigateTo}
            onOpenDocs={() => setIsDocsOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={navigateTo}
        onOpenDocs={() => setIsDocsOpen(true)}
      />

      {/* API Reference Modal */}
      <ApiDocsModal
        isOpen={isDocsOpen}
        onClose={() => setIsDocsOpen(false)}
      />
    </div>
  );
}
