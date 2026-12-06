import express from 'express';
import { isGeminiConfigured, config } from '../config/gemini.js';
import { vectorStore } from '../services/vectorStore.js';

const router = express.Router();

/**
 * GET /health
 * Returns server operational status, uptime, active session count, and GenAI readiness.
 */
router.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'AQVORYN – Mini RAG API',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    activeSessions: vectorStore.getActiveSessionsCount(),
    geminiConfigured: isGeminiConfigured(),
    config: {
      model: config.modelName,
      embeddingModel: config.embeddingModel,
      chunkSize: config.chunkSize,
      chunkOverlap: config.chunkOverlap,
      topK: config.topK,
    },
  });
});

export default router;
