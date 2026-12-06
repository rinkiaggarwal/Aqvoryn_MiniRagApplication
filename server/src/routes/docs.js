import express from 'express';

const router = express.Router();

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'AQVORYN – Mini RAG API',
    version: '1.0.0',
    description:
      'Document Question Answering API powered by Google Gemini and In-Memory Vector Search (Cosine Similarity). Grounded answers with exact chunk citations and page metadata.',
    contact: {
      name: 'AQVORYN Support',
    },
  },
  servers: [
    {
      url: '/',
      description: 'Current Environment Server',
    },
  ],
  paths: {
    '/health': {
      get: {
        summary: 'Server Health & Diagnostics',
        description: 'Returns server operational status, uptime, active session count, and GenAI model configuration.',
        responses: {
          '200': {
            description: 'Server is healthy',
          },
        },
      },
    },
    '/upload': {
      post: {
        summary: 'Upload & Index Document',
        description: 'Uploads a PDF or TXT file (up to 10MB), chunks text (~800 chars / 150 overlap), generates Gemini embeddings, and stores in the session vector index.',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['file', 'sessionId'],
                properties: {
                  file: {
                    type: 'string',
                    format: 'binary',
                    description: 'PDF or TXT document (max 10MB)',
                  },
                  sessionId: {
                    type: 'string',
                    description: 'Unique client session identifier to isolate documents',
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Document uploaded and indexed successfully' },
          '400': { description: 'Invalid file or missing sessionId' },
          '413': { description: 'File exceeds 10MB limit' },
        },
      },
    },
    '/ask': {
      post: {
        summary: 'Ask Question via RAG',
        description: 'Embeds user question, retrieves the 4 most relevant chunks via cosine similarity, and queries Gemini Flash with strict grounding prompt.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['sessionId', 'question'],
                properties: {
                  sessionId: { type: 'string' },
                  question: { type: 'string', example: 'What is overfitting and how can it be prevented?' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Grounded answer with source citations' },
          '400': { description: 'Missing sessionId or question' },
          '404': { description: 'No document uploaded for session' },
        },
      },
    },
    '/document': {
      delete: {
        summary: 'Delete Session Document',
        description: 'Removes the uploaded document and all in-memory vector embeddings for the specified session.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['sessionId'],
                properties: {
                  sessionId: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Document deleted successfully' },
          '404': { description: 'No active document found' },
        },
      },
    },
    '/document/status': {
      get: {
        summary: 'Check Document Status',
        description: 'Checks if an active document is indexed for the specified session.',
        parameters: [
          {
            name: 'sessionId',
            in: 'query',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Returns document status' },
        },
      },
    },
  },
};

router.get('/openapi.json', (req, res) => {
  res.json(openApiSpec);
});

router.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AQVORYN – API Documentation</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #4f46e5;
      --primary-hover: #4338ca;
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --text: #0f172a;
      --text-muted: #64748b;
      --border: #e2e8f0;
      --code-bg: #1e293b;
      --code-text: #f8fafc;
      --method-post: #10b981;
      --method-get: #3b82f6;
      --method-del: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      padding: 2rem 1rem;
    }
    .container {
      max-width: 960px;
      margin: 0 auto;
    }
    header {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
      padding: 2.5rem;
      border-radius: 1rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 25px -5px rgba(79, 70, 229, 0.25);
    }
    header h1 { font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem; }
    header p { opacity: 0.9; font-size: 1.05rem; }
    .badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.8rem;
      font-weight: 600;
      background: rgba(255, 255, 255, 0.2);
      margin-top: 1rem;
    }
    .endpoint-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 0.75rem;
      margin-bottom: 1.5rem;
      overflow: hidden;
      box-shadow: 0 2px 4px rgba(0,0,0,0.02);
    }
    .endpoint-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid var(--border);
      background: #fafafa;
    }
    .method {
      padding: 0.25rem 0.6rem;
      border-radius: 0.375rem;
      font-size: 0.8rem;
      font-weight: 700;
      color: white;
      font-family: 'JetBrains Mono', monospace;
    }
    .method-POST { background: var(--method-post); }
    .method-GET { background: var(--method-get); }
    .method-DELETE { background: var(--method-del); }
    .path {
      font-family: 'JetBrains Mono', monospace;
      font-weight: 600;
      font-size: 1.05rem;
    }
    .endpoint-body {
      padding: 1.5rem;
    }
    .desc { margin-bottom: 1rem; color: var(--text-muted); font-size: 0.95rem; }
    h4 {
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      margin: 1.25rem 0 0.5rem 0;
    }
    pre {
      background: var(--code-bg);
      color: var(--code-text);
      padding: 1rem;
      border-radius: 0.5rem;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.85rem;
      overflow-x: auto;
      margin-top: 0.5rem;
    }
    .footer-actions {
      text-align: center;
      margin-top: 3rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border);
    }
    .btn {
      display: inline-block;
      padding: 0.6rem 1.25rem;
      background: var(--primary);
      color: white;
      text-decoration: none;
      border-radius: 0.5rem;
      font-weight: 500;
      margin: 0 0.5rem;
      transition: background 0.15s ease;
    }
    .btn:hover { background: var(--primary-hover); }
    .btn-secondary {
      background: white;
      color: var(--text);
      border: 1px solid var(--border);
    }
    .btn-secondary:hover { background: #f1f5f9; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>AQVORYN – REST API Documentation</h1>
      <p>Mini RAG Engine: Document Ingestion, Gemini Embeddings, Cosine Similarity Retrieval & Grounded Generation.</p>
      <div class="badge">OpenAPI 3.0 Compatible</div>
    </header>

    <!-- POST /upload -->
    <div class="endpoint-card">
      <div class="endpoint-header">
        <span class="method method-POST">POST</span>
        <span class="path">/upload</span>
      </div>
      <div class="endpoint-body">
        <div class="desc">Upload a PDF or TXT document (max 10MB). Extracts text, chunks with 800 chars / 150 overlap, computes Gemini embeddings, and indexes in memory.</div>
        <h4>Headers</h4>
        <pre>Content-Type: multipart/form-data</pre>
        <h4>Form Data Fields</h4>
        <pre>file: [Binary PDF or TXT file]
sessionId: "session_user_123"</pre>
        <h4>Sample cURL</h4>
        <pre>curl -X POST http://localhost:5001/upload \\
  -F "sessionId=session_123" \\
  -F "file=@/path/to/document.pdf"</pre>
        <h4>Success Response (201 Created)</h4>
        <pre>{
  "success": true,
  "document": {
    "id": "doc_1740000000_abcde",
    "filename": "machine_learning.pdf",
    "fileSize": 104230,
    "numPages": 3,
    "chunksCount": 18,
    "uploadedAt": "2026-11-19T04:00:00.000Z"
  },
  "message": "Successfully ingested \\"machine_learning.pdf\\" and indexed 18 chunks into memory."
}</pre>
      </div>
    </div>

    <!-- POST /ask -->
    <div class="endpoint-card">
      <div class="endpoint-header">
        <span class="method method-POST">POST</span>
        <span class="path">/ask</span>
      </div>
      <div class="endpoint-body">
        <div class="desc">Ask a natural-language question. Embeds the question, retrieves top-4 most semantically similar chunks, and generates a grounded response with Gemini Flash.</div>
        <h4>Headers</h4>
        <pre>Content-Type: application/json</pre>
        <h4>Request Body</h4>
        <pre>{
  "sessionId": "session_123",
  "question": "What is the difference between supervised and unsupervised learning?"
}</pre>
        <h4>Sample cURL</h4>
        <pre>curl -X POST http://localhost:5001/ask \\
  -H "Content-Type: application/json" \\
  -d '{"sessionId": "session_123", "question": "What is overfitting?"}'</pre>
        <h4>Success Response (200 OK)</h4>
        <pre>{
  "success": true,
  "answer": "According to the uploaded document, overfitting occurs when a model memorizes noise...",
  "sources": [
    {
      "chunkId": "chunk_3",
      "text": "Overfitting happens when a model learns the detail and noise in the training data...",
      "similarityScore": 0.8842,
      "pageNumber": 2,
      "rank": 1
    }
  ],
  "query": "What is overfitting?",
  "metadata": {
    "model": "gemini-3.5-flash-lite",
    "embeddingModel": "gemini-embedding-001",
    "retrievedCount": 4
  }
}</pre>
      </div>
    </div>

    <!-- DELETE /document -->
    <div class="endpoint-card">
      <div class="endpoint-header">
        <span class="method method-DELETE">DELETE</span>
        <span class="path">/document</span>
      </div>
      <div class="endpoint-body">
        <div class="desc">Remove the currently active document and its in-memory vector embeddings for the specified session.</div>
        <h4>Sample cURL</h4>
        <pre>curl -X DELETE http://localhost:5001/document \\
  -H "Content-Type: application/json" \\
  -d '{"sessionId": "session_123"}'</pre>
        <h4>Success Response (200 OK)</h4>
        <pre>{
  "success": true,
  "message": "Document and vector embeddings removed successfully from memory."
}</pre>
      </div>
    </div>

    <!-- GET /document/status -->
    <div class="endpoint-card">
      <div class="endpoint-header">
        <span class="method method-GET">GET</span>
        <span class="path">/document/status?sessionId=...</span>
      </div>
      <div class="endpoint-body">
        <div class="desc">Check if an active document is indexed for the given session.</div>
        <h4>Success Response (200 OK)</h4>
        <pre>{
  "success": true,
  "hasDocument": true,
  "document": {
    "id": "doc_123",
    "filename": "guide.pdf",
    "chunksCount": 12
  }
}</pre>
      </div>
    </div>

    <!-- GET /health -->
    <div class="endpoint-card">
      <div class="endpoint-header">
        <span class="method method-GET">GET</span>
        <span class="path">/health</span>
      </div>
      <div class="endpoint-body">
        <div class="desc">Server health, active session count, and Gemini API readiness check.</div>
        <h4>Success Response (200 OK)</h4>
        <pre>{
  "status": "ok",
  "service": "AQVORYN – Mini RAG API",
  "uptimeSeconds": 345,
  "activeSessions": 1,
  "geminiConfigured": true
}</pre>
      </div>
    </div>

    <div class="footer-actions">
      <a href="/docs/openapi.json" class="btn btn-secondary" target="_blank">Download OpenAPI Spec (JSON)</a>
      <a href="/" class="btn">Go to AQVORYN Web App</a>
    </div>
  </div>
</body>
</html>`);
});

export default router;
