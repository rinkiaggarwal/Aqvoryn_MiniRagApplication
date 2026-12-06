import express from 'express';
import { vectorStore } from '../services/vectorStore.js';

const router = express.Router();

/**
 * DELETE /document
 * Removes the active document and its in-memory vector embeddings for the specified session.
 */
router.delete('/', (req, res) => {
  const sessionId = req.body?.sessionId || req.query?.sessionId || req.headers['x-session-id'];

  if (!sessionId || typeof sessionId !== 'string' || sessionId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Missing required parameter: sessionId is mandatory.',
    });
  }

  const deleted = vectorStore.deleteDocument(sessionId.trim());

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'No active document was found for the specified session.',
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Document and vector embeddings removed successfully from memory.',
  });
});

/**
 * GET /document/status
 * Checks if a document is currently loaded for the specified session.
 */
router.get('/status', (req, res) => {
  const sessionId = req.query?.sessionId || req.headers['x-session-id'];

  if (!sessionId) {
    return res.status(400).json({
      success: false,
      error: 'Missing required parameter: sessionId.',
    });
  }

  const doc = vectorStore.getDocument(sessionId.toString().trim());

  return res.status(200).json({
    success: true,
    hasDocument: Boolean(doc),
    document: doc || null,
  });
});

export default router;
