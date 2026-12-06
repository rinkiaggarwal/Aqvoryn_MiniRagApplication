import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import { config, isGeminiConfigured } from './config/gemini.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

import healthRouter from './routes/health.js';
import uploadRouter from './routes/upload.js';
import askRouter from './routes/ask.js';
import documentRouter from './routes/document.js';
import docsRouter from './routes/docs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust proxy for Render / cloud deployment rate-limiting
app.set('trust proxy', 1);

// Security & CORS middleware
app.use(
  cors({
    origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(','),
    credentials: true,
  })
);

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Apply general rate limiter across all routes
app.use(generalLimiter);

// API Routes
app.use('/health', healthRouter);
app.use('/upload', uploadRouter);
app.use('/ask', askRouter);
app.use('/document', documentRouter);
app.use('/docs', docsRouter);

// Serve static React build files if client/dist exists
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  console.log(`[Static] Serving frontend from ${clientDistPath}`);
  app.use(express.static(clientDistPath));

  // SPA fallback for all non-API GET requests
  app.get('*', (req, res, next) => {
    if (
      req.path.startsWith('/health') ||
      req.path.startsWith('/upload') ||
      req.path.startsWith('/ask') ||
      req.path.startsWith('/document') ||
      req.path.startsWith('/docs')
    ) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  // If frontend not yet built, provide a helpful root route
  app.get('/', (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>AQVORYN Server</title></head>
        <body style="font-family: system-ui; max-width: 600px; margin: 40px auto; padding: 20px; line-height: 1.6;">
          <h2>🚀 AQVORYN – Mini RAG API Server</h2>
          <p>The backend API server is running successfully!</p>
          <ul>
            <li><a href="/docs">Interactive API Documentation (/docs)</a></li>
            <li><a href="/health">Health & Diagnostics (/health)</a></li>
          </ul>
          <p><em>To build and serve the React frontend, run <code>npm run build</code> in the root directory.</em></p>
        </body>
      </html>
    `);
  });
}

// Global error handling middleware
app.use(errorHandler);

const PORT = config.port;

let server;
// Only start HTTP listener if this file was executed directly from node CLI and not in test mode
const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMain || (process.env.NODE_ENV !== 'test' && !process.env.VITEST)) {
  server = app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`🧠 AQVORYN – Mini RAG Backend Server`);
    console.log(`🚀 Server listening on port ${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/health`);
    console.log(`📚 API Documentation: http://localhost:${PORT}/docs`);
    console.log(`🔑 Gemini API Key configured: ${isGeminiConfigured() ? 'YES ✅' : 'NO ⚠️ (Please configure GEMINI_API_KEY)'}`);
    console.log(`🤖 Gemini Model: ${config.modelName}`);
    console.log(`📐 Embedding Model: ${config.embeddingModel}`);
    console.log('====================================================');
  });
}

export { server };
export default app;
