import express from 'express';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { generateEmbedding, generateGroundedAnswer } from '../services/geminiService.js';
import { vectorStore } from '../services/vectorStore.js';
import { config, assertGeminiConfigured } from '../config/gemini.js';

const router = express.Router();

/**
 * POST /ask
 * Performs RAG: embeds the query, searches top-4 chunks, and generates a strictly grounded answer with citations.
 */
router.post('/', aiLimiter, async (req, res, next) => {
  try {
    // 1. Validate input parameters
    const sessionId = req.body?.sessionId || req.headers['x-session-id'];
    const question = req.body?.question;

    if (!sessionId || typeof sessionId !== 'string' || sessionId.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameter: sessionId is mandatory.',
      });
    }

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameter: question cannot be empty.',
      });
    }

    // 2. Verify that the session has an indexed document
    if (!vectorStore.hasDocument(sessionId.trim())) {
      return res.status(404).json({
        success: false,
        error: 'No active document found for this session. Please upload a PDF or TXT document first.',
      });
    }

    // 3. Validate Gemini API Key configuration
    assertGeminiConfigured();

    const trimmedQuestion = question.trim();

    // 4. Generate Gemini embedding for the user's question
    const queryEmbedding = await generateEmbedding(trimmedQuestion);

    // 5. Retrieve top-K most semantically relevant chunks via cosine similarity
    const topK = config.topK || 4;
    const retrievedChunks = vectorStore.searchSimilarChunks(sessionId.trim(), queryEmbedding, topK);

    if (retrievedChunks.length === 0) {
      return res.status(200).json({
        success: true,
        answer: 'The answer could not be found because no passages are available in the uploaded document.',
        sources: [],
        query: trimmedQuestion,
      });
    }

    // 6. Generate grounded answer via Gemini Flash using strictly retrieved passages
    const answer = await generateGroundedAnswer(trimmedQuestion, retrievedChunks);

    // 7. Format clean source citations
    const sources = retrievedChunks.map((chunk) => ({
      chunkId: chunk.id,
      text: chunk.text,
      similarityScore: chunk.score,
      pageNumber: chunk.pageNumber,
      rank: chunk.rank,
    }));

    return res.status(200).json({
      success: true,
      answer,
      sources,
      query: trimmedQuestion,
      metadata: {
        model: config.modelName,
        embeddingModel: config.embeddingModel,
        retrievedCount: sources.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
