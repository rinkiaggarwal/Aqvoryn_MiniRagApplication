import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  FileCode,
  HardDrive,
  Layers,
  BookOpen,
} from 'lucide-react';
import { uploadDocument, deleteDocument } from '../services/api.js';

export default function DocumentUpload({
  documentData,
  onDocumentChange,
  isProcessing,
  setIsProcessing,
  onError,
}) {
  const [dragActive, setDragActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const fileInputRef = useRef(null);

  // Format bytes to human readable format
  const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file) => {
    // Client-side validations
    const validExtensions = ['.pdf', '.txt'];
    const fileName = file.name.toLowerCase();
    const isValidExt = validExtensions.some((ext) => fileName.endsWith(ext));

    if (!isValidExt) {
      onError('Unsupported file format. Please upload a PDF (.pdf) or Plain Text (.txt) file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      onError('File size exceeds 10 MB limit. Please upload a smaller document.');
      return;
    }

    try {
      setIsProcessing(true);
      setStatusMessage('Extracting document text...');
      setProgressPercent(25);

      // Simulate step progress for user feedback
      const timer1 = setTimeout(() => {
        setStatusMessage('Splitting into overlapping chunks (800 chars)...');
        setProgressPercent(50);
      }, 700);

      const timer2 = setTimeout(() => {
        setStatusMessage('Generating Gemini vector embeddings...');
        setProgressPercent(75);
      }, 1500);

      const result = await uploadDocument(file);

      clearTimeout(timer1);
      clearTimeout(timer2);

      setProgressPercent(100);
      setStatusMessage('Indexing completed!');
      onDocumentChange(result.document);
    } catch (err) {
      onError(err.message || 'Failed to upload and index document.');
    } finally {
      setIsProcessing(false);
      setProgressPercent(0);
      setStatusMessage('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = async () => {
    try {
      setIsProcessing(true);
      await deleteDocument();
      onDocumentChange(null);
    } catch (err) {
      onError(err.message || 'Failed to remove document.');
    } finally {
      setIsProcessing(false);
    }
  };

  // 1-Click Sample Document Loader
  const handleLoadSample = async () => {
    try {
      setIsProcessing(true);
      setStatusMessage('Fetching sample Machine Learning document...');
      setProgressPercent(20);

      const sampleContent = `================================================================================
FUNDAMENTALS OF MACHINE LEARNING AND RETRIEVAL-AUGMENTED GENERATION (RAG)
Document Reference: DOC-ML-2026-V1
================================================================================

1. INTRODUCTION TO MACHINE LEARNING
Machine Learning (ML) is a subfield of artificial intelligence that focuses on building systems that learn from data and improve their performance over time without being explicitly programmed. Modern machine learning is categorized into three primary learning paradigms: supervised learning, unsupervised learning, and reinforcement learning.

2. LEARNING PARADIGMS
2.1 Supervised Learning: Algorithms learn from labeled data pairs consisting of input features (X) and ground truth targets (Y). Common algorithms include Linear Regression, Logistic Regression, Support Vector Machines (SVM), Decision Trees, Random Forests, and Gradient Boosting machines (XGBoost).
2.2 Unsupervised Learning: Discovers inherent patterns in unlabeled data. Key tasks include Clustering (K-Means, DBSCAN) and Dimensionality Reduction (PCA, t-SNE).
2.3 Reinforcement Learning: Models an autonomous agent interacting with a dynamic environment through actions, state transitions, and scalar rewards.

3. MODEL GENERALIZATION, BIAS-VARIANCE TRADEOFF, AND REGULARIZATION
- Bias Error: The error stemming from erroneous assumptions or oversimplification in the learning algorithm, causing underfitting.
- Variance Error: The error stemming from sensitivity to fluctuations in training data, causing overfitting where the model memorizes noise.
- Regularization: Prevents overfitting by penalizing complexity:
  * L1 Regularization (Lasso): Adds sum of absolute weights (lambda * sum(|w_i|)), inducing weight sparsity and feature selection.
  * L2 Regularization (Ridge / Weight Decay): Adds sum of squared weights (lambda * sum(w_i^2)), preventing large weights.
  * Dropout: Randomly deactivates neurons during training.

4. RETRIEVAL-AUGMENTED GENERATION (RAG)
RAG addresses LLM knowledge cutoffs and hallucinations by pairing an information retrieval mechanism with a generative foundation model.
- Workflow: 1) Document Parsing, 2) Text Chunking (800 chars / 150 overlap), 3) Gemini Vector Embeddings, 4) Top-4 Semantic Retrieval via Cosine Similarity, 5) Context-Grounded Answer Generation.
- Mathematical Foundation: Cosine Similarity(A, B) = (A . B) / (||A|| * ||B||). Values closer to 1.0 indicate high semantic relevance.`;

      const sampleBlob = new Blob([sampleContent], { type: 'text/plain' });
      const sampleFile = new File([sampleBlob], 'sample_machine_learning_fundamentals.txt', {
        type: 'text/plain',
      });

      await processFile(sampleFile);
    } catch (err) {
      onError('Failed to load sample document: ' + err.message);
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">Document Ingestion</h2>
              <p className="text-[11px] text-slate-500">PDF or TXT up to 10 MB</p>
            </div>
          </div>

          {documentData && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              Indexed & Active
            </span>
          )}
        </div>

        {/* Active Document Card (if uploaded) */}
        {documentData ? (
          <div className="p-4 rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-violet-50/30 mb-4 transition-all">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2.5 rounded-lg bg-white shadow-xs text-indigo-600 border border-indigo-100/80">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate" title={documentData.filename}>
                    {documentData.filename}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                    <span>{formatSize(documentData.fileSize)}</span>
                    <span>•</span>
                    <span>{documentData.numPages || 1} {documentData.numPages > 1 ? 'Pages' : 'Page'}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRemove}
                disabled={isProcessing}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Remove document and purge vectors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Document stats */}
            <div className="mt-3 pt-3 border-t border-indigo-100/60 grid grid-cols-2 gap-2 text-center">
              <div className="bg-white/80 p-2 rounded-lg border border-indigo-100/50">
                <div className="text-[10px] uppercase font-semibold text-slate-400">Indexed Chunks</div>
                <div className="text-sm font-extrabold text-indigo-700 flex items-center justify-center gap-1 mt-0.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-500" />
                  {documentData.chunksCount || 0}
                </div>
              </div>

              <div className="bg-white/80 p-2 rounded-lg border border-indigo-100/50">
                <div className="text-[10px] uppercase font-semibold text-slate-400">Embedding Model</div>
                <div className="text-[11px] font-bold text-slate-700 mt-1 truncate" title="gemini-embedding-001">
                  gemini-embedding-001
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Drag and drop upload zone */
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
              dragActive
                ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01]'
                : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50/60'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              className="hidden"
              onChange={handleFileInput}
              disabled={isProcessing}
            />

            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 mx-auto flex items-center justify-center mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>

            <div className="text-xs font-bold text-slate-800">
              Drop your document here, or <span className="text-indigo-600 underline">browse</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Supports PDF (.pdf) and Plain Text (.txt) files
            </p>

            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] font-semibold text-slate-400">
              <span className="px-2 py-0.5 rounded bg-slate-100">Max 10 MB</span>
              <span>•</span>
              <span className="px-2 py-0.5 rounded bg-slate-100">800 Chars / Chunk</span>
            </div>
          </div>
        )}

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="mt-4 p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-100 text-xs">
            <div className="flex items-center gap-2 font-semibold text-indigo-900 mb-2">
              <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
              <span>{statusMessage || 'Processing document...'}</span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-indigo-200/50 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Quick Test: 1-Click Sample Document */}
      <div className="mt-5 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={handleLoadSample}
          disabled={isProcessing}
          className="w-full py-2.5 px-3 rounded-xl border border-slate-200 hover:border-indigo-300 bg-slate-50 hover:bg-indigo-50/40 text-slate-700 hover:text-indigo-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-2xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          Load Sample Machine Learning Guide
        </button>
        <p className="text-[10px] text-slate-400 text-center mt-1.5">
          One-click evaluation: loads pre-configured ML fundamentals text
        </p>
      </div>
    </div>
  );
}
