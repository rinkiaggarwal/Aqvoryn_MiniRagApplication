import { cosineSimilarity, formatScore } from '../utils/cosineSimilarity.js';

/**
 * In-Memory Vector Store for AQVORYN.
 *
 * Stores session-isolated document representations and embedding vectors.
 * Map<sessionId, DocumentRecord>
 */
class InMemoryVectorStore {
  constructor() {
    this.store = new Map();
  }

  /**
   * Stores or replaces an indexed document for a session.
   *
   * @param {string} sessionId
   * @param {object} docData
   * @param {string} docData.id
   * @param {string} docData.filename
   * @param {number} docData.fileSize
   * @param {string} docData.mimeType
   * @param {number} docData.numPages
   * @param {Array<{ id: string, text: string, embedding: number[], pageNumber: number|null, charStart: number, charEnd: number }>} docData.chunks
   * @returns {object} Document summary
   */
  storeDocument(sessionId, docData) {
    if (!sessionId) throw new Error('sessionId is required to store document in vector store.');

    const record = {
      id: docData.id || `doc_${Date.now()}`,
      filename: docData.filename,
      fileSize: docData.fileSize,
      mimeType: docData.mimeType,
      numPages: docData.numPages || 1,
      uploadedAt: new Date().toISOString(),
      chunks: docData.chunks || [],
    };

    this.store.set(sessionId, record);

    return {
      id: record.id,
      filename: record.filename,
      fileSize: record.fileSize,
      numPages: record.numPages,
      chunksCount: record.chunks.length,
      uploadedAt: record.uploadedAt,
    };
  }

  /**
   * Retrieves active document metadata for a session.
   * @param {string} sessionId
   * @returns {object|null}
   */
  getDocument(sessionId) {
    if (!sessionId || !this.store.has(sessionId)) {
      return null;
    }
    const record = this.store.get(sessionId);
    return {
      id: record.id,
      filename: record.filename,
      fileSize: record.fileSize,
      numPages: record.numPages,
      chunksCount: record.chunks.length,
      uploadedAt: record.uploadedAt,
    };
  }

  /**
   * Checks whether a session has an active document indexed.
   * @param {string} sessionId
   * @returns {boolean}
   */
  hasDocument(sessionId) {
    return Boolean(sessionId && this.store.has(sessionId));
  }

  /**
   * Deletes a document and its embeddings for a session.
   * @param {string} sessionId
   * @returns {boolean} True if a document was removed, false if none existed.
   */
  deleteDocument(sessionId) {
    if (!sessionId || !this.store.has(sessionId)) {
      return false;
    }
    return this.store.delete(sessionId);
  }

  /**
   * Performs top-K semantic retrieval using cosine similarity.
   *
   * @param {string} sessionId
   * @param {number[]} queryEmbedding - Vector representation of the user's question
   * @param {number} [topK=4] - Number of top chunks to return
   * @returns {Array<{ id: string, text: string, score: number, pageNumber: number|null, rank: number }>}
   */
  searchSimilarChunks(sessionId, queryEmbedding, topK = 4) {
    if (!sessionId || !this.store.has(sessionId)) {
      throw new Error(`No indexed document found for session "${sessionId}". Please upload a document first.`);
    }

    if (!Array.isArray(queryEmbedding) || queryEmbedding.length === 0) {
      throw new Error('A valid query embedding array is required for semantic vector search.');
    }

    const doc = this.store.get(sessionId);
    const chunks = doc.chunks;

    if (!chunks || chunks.length === 0) {
      return [];
    }

    // Compute cosine similarity for each chunk
    const scoredChunks = chunks.map((chunk) => {
      const rawScore = cosineSimilarity(queryEmbedding, chunk.embedding);
      return {
        id: chunk.id,
        text: chunk.text,
        score: formatScore(rawScore),
        pageNumber: chunk.pageNumber,
        charStart: chunk.charStart,
        charEnd: chunk.charEnd,
      };
    });

    // Rank descending by similarity score
    scoredChunks.sort((a, b) => b.score - a.score);

    // Take top K
    const topChunks = scoredChunks.slice(0, Math.max(1, topK));

    return topChunks.map((chunk, index) => ({
      ...chunk,
      rank: index + 1,
    }));
  }

  /**
   * Returns total active sessions currently loaded in memory.
   * @returns {number}
   */
  getActiveSessionsCount() {
    return this.store.size;
  }

  /**
   * Clears all session data (useful for test resets).
   */
  clearAll() {
    this.store.clear();
  }
}

export const vectorStore = new InMemoryVectorStore();
