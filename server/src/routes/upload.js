import express from 'express';
import { upload } from '../middleware/upload.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { parseDocument } from '../services/documentParser.js';
import { chunkPages } from '../services/chunker.js';
import { batchGenerateEmbeddings } from '../services/geminiService.js';
import { vectorStore } from '../services/vectorStore.js';
import { assertGeminiConfigured } from '../config/gemini.js';

const router = express.Router();

/**
 * POST /upload
 * Ingests a PDF or TXT file, chunks it, generates Gemini vector embeddings, and stores in memory.
 */
router.post('/', aiLimiter, upload.single('file'), async (req, res, next) => {
  try {
    // 1. Validate session ID
    const sessionId = req.body?.sessionId || req.headers['x-session-id'];
    if (!sessionId || typeof sessionId !== 'string' || sessionId.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameter: sessionId is mandatory to isolate document storage.',
      });
    }

    // 2. Validate uploaded file
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded. Please upload a PDF or TXT document (field name: "file").',
      });
    }

    // 3. Validate Gemini API Key configuration
    assertGeminiConfigured();

    const { originalname, mimetype, size, buffer } = req.file;

    // 4. Parse document text and pages
    const parsed = await parseDocument(buffer, mimetype, originalname);

    // 5. Chunk the document with metadata
    const rawChunks = chunkPages(parsed.pages);
    if (!rawChunks || rawChunks.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No readable text content could be extracted from the uploaded document.',
      });
    }

    // 6. Generate actual Gemini embeddings for all chunks
    const embeddedChunks = await batchGenerateEmbeddings(rawChunks);

    // 7. Store document and vector index in session memory
    const documentRecord = vectorStore.storeDocument(sessionId.trim(), {
      id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      filename: originalname,
      fileSize: size,
      mimeType: mimetype,
      numPages: parsed.numPages,
      chunks: embeddedChunks,
    });

    return res.status(201).json({
      success: true,
      document: documentRecord,
      message: `Successfully ingested "${originalname}" and indexed ${documentRecord.chunksCount} chunks into memory.`,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
