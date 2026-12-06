import { config, assertGeminiConfigured } from '../config/gemini.js';

const SYSTEM_INSTRUCTION =
  'You are a document-based question-answering assistant. Answer using ONLY the retrieved context. Do not use outside knowledge or make assumptions. If the answer is unavailable in the context, explicitly say that it could not be found in the uploaded document. Never fabricate facts, quotations or references.';

let genAIClient = null;
let sdkType = null; // 'genai' or 'generative-ai'

/**
 * Initializes and caches the Gemini SDK client.
 */
async function getClient() {
  assertGeminiConfigured();

  if (genAIClient) {
    return { client: genAIClient, type: sdkType };
  }

  // Attempt to use official @google/genai first
  try {
    const { GoogleGenAI } = await import('@google/genai');
    genAIClient = new GoogleGenAI({ apiKey: config.apiKey });
    sdkType = 'genai';
    return { client: genAIClient, type: sdkType };
  } catch (errGenAI) {
    // Fallback to @google/generative-ai
    try {
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      genAIClient = new GoogleGenerativeAI(config.apiKey);
      sdkType = 'generative-ai';
      return { client: genAIClient, type: sdkType };
    } catch (errGenerativeAI) {
      throw new Error(
        `Failed to initialize Gemini SDK. Neither @google/genai nor @google/generative-ai could be loaded: ${errGenAI.message}`
      );
    }
  }
}

/**
 * Generates an embedding vector for a single text passage.
 *
 * @param {string} text - The text string to embed
 * @returns {Promise<number[]>} Array of floating point numbers
 */
export async function generateEmbedding(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Text is required to generate an embedding.');
  }

  const { client, type } = await getClient();
  const embeddingModel = config.embeddingModel || 'gemini-embedding-001';

  try {
    if (type === 'genai') {
      const response = await client.models.embedContent({
        model: embeddingModel,
        contents: text,
      });

      if (response?.embeddings?.[0]?.values && Array.isArray(response.embeddings[0].values)) {
        return response.embeddings[0].values;
      }
      if (response?.embedding?.values && Array.isArray(response.embedding.values)) {
        return response.embedding.values;
      }
      if (Array.isArray(response?.values)) {
        return response.values;
      }
      throw new Error('Invalid embedding response structure from @google/genai SDK.');
    } else {
      // @google/generative-ai
      const model = client.getGenerativeModel({ model: embeddingModel });
      const result = await model.embedContent(text);
      if (result && result.embedding && Array.isArray(result.embedding.values)) {
        return result.embedding.values;
      }
      throw new Error('Invalid embedding response structure from @google/generative-ai SDK.');
    }
  } catch (error) {
    // Check if the embedding model name might need text-embedding-004 fallback
    if (
      (error.message && error.message.includes('not found')) ||
      (error.message && error.message.includes('404'))
    ) {
      // Try fallback to text-embedding-004 if gemini-embedding-001 fails
      const fallbackModel = 'text-embedding-004';
      if (embeddingModel !== fallbackModel) {
        console.warn(`[GeminiService] ${embeddingModel} failed, trying fallback to ${fallbackModel}`);
        return generateEmbeddingWithModel(text, fallbackModel);
      }
    }
    throw formatGeminiError('Embedding generation failed', error);
  }
}

/**
 * Helper to generate embedding with a specific fallback model name
 */
async function generateEmbeddingWithModel(text, modelName) {
  const { client, type } = await getClient();
  if (type === 'genai') {
    const res = await client.models.embedContent({ model: modelName, contents: text });
    return res.embeddings?.[0]?.values || res.embedding?.values || res.values;
  } else {
    const model = client.getGenerativeModel({ model: modelName });
    const res = await model.embedContent(text);
    return res.embedding?.values;
  }
}

/**
 * Batch generates embeddings for a collection of chunk objects.
 * Embeds in sequential batches to avoid hitting rate limits.
 *
 * @param {Array<{ id: string, text: string, [key: string]: any }>} chunks
 * @param {function} [onProgress] - Optional progress callback: (completed, total) => void
 * @returns {Promise<Array<{ id: string, text: string, embedding: number[], [key: string]: any }>>}
 */
export async function batchGenerateEmbeddings(chunks, onProgress) {
  if (!Array.isArray(chunks) || chunks.length === 0) {
    return [];
  }

  const results = [];
  const total = chunks.length;

  // Process in small batches of 3 to stay well within free tier rate limits
  const batchSize = 3;
  for (let i = 0; i < total; i += batchSize) {
    const currentBatch = chunks.slice(i, i + batchSize);
    const batchPromises = currentBatch.map(async (chunk) => {
      const vector = await generateEmbedding(chunk.text);
      return {
        ...chunk,
        embedding: vector,
      };
    });

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    if (typeof onProgress === 'function') {
      onProgress(Math.min(i + batchSize, total), total);
    }

    // Small delay between batches to respect free tier RPM limits
    if (i + batchSize < total) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }

  return results;
}

/**
 * Generates a grounded answer from Gemini Flash given the question and retrieved context passages.
 *
 * @param {string} question - The user's question
 * @param {Array<{ id: string, text: string, score: number, pageNumber: number|null }>} retrievedChunks
 * @returns {Promise<string>} Grounded answer text
 */
export async function generateGroundedAnswer(question, retrievedChunks) {
  if (!question || typeof question !== 'string') {
    throw new Error('A valid question string is required.');
  }

  if (!Array.isArray(retrievedChunks) || retrievedChunks.length === 0) {
    return 'No relevant context passages could be retrieved from the document to answer your question.';
  }

  const { client, type } = await getClient();
  const modelName = config.modelName || 'gemini-3.5-flash-lite';

  // Construct structured context block with citations
  const contextBlock = retrievedChunks
    .map((chunk, index) => {
      const pageInfo = chunk.pageNumber ? ` | Page: ${chunk.pageNumber}` : '';
      const scoreInfo = chunk.score !== undefined ? ` | Relevance: ${(chunk.score * 100).toFixed(1)}%` : '';
      return `--- CONTEXT PASSAGE ${index + 1} [ID: ${chunk.id}${pageInfo}${scoreInfo}] ---\n${chunk.text}\n`;
    })
    .join('\n');

  const prompt = `Use the retrieved context passages below to answer the user's question.

CRITICAL INSTRUCTIONS:
1. Answer using ONLY the retrieved context passages provided below.
2. Do not use outside knowledge, prior training information, or make unverified assumptions.
3. If the answer cannot be found in the context passages, explicitly reply:
   "The answer could not be found in the uploaded document."
4. Attribute specific facts to the relevant passages or pages whenever applicable.

RETRIEVED CONTEXT PASSAGES:
${contextBlock}

USER QUESTION:
${question}

GROUNDED ANSWER:`;

  try {
    let answerText = '';

    if (type === 'genai') {
      const response = await client.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.2, // Low temperature for high factual grounding
          maxOutputTokens: 1024,
        },
      });

      answerText = response.text || (response.candidates?.[0]?.content?.parts?.[0]?.text) || '';
    } else {
      // @google/generative-ai
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction: SYSTEM_INSTRUCTION,
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1024,
        },
      });

      const response = await model.generateContent(prompt);
      answerText = response.response.text();
    }

    if (!answerText || answerText.trim().length === 0) {
      return 'The model was unable to generate an answer based on the provided document context.';
    }

    return answerText.trim();
  } catch (error) {
    // If the configured model fails with not found (e.g. deprecated or unavailable variant), try fallback Flash models
    if (
      (error.message && error.message.includes('not found')) ||
      (error.message && error.message.includes('no longer available')) ||
      (error.message && error.message.includes('404'))
    ) {
      const fallbacks = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash-lite'].filter(
        (m) => m !== modelName
      );
      for (const fallback of fallbacks) {
        try {
          console.warn(`[GeminiService] ${modelName} failed, retrying with ${fallback}...`);
          return await generateWithModel(client, type, fallback, prompt);
        } catch (fbErr) {
          console.warn(`[GeminiService] Fallback ${fallback} also failed:`, fbErr.message);
        }
      }
    }
    throw formatGeminiError('Gemini answer generation failed', error);
  }
}

/**
 * Helper to call generateContent with a specific model name
 */
async function generateWithModel(client, type, modelName, prompt) {
  if (type === 'genai') {
    const response = await client.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2,
        maxOutputTokens: 1024,
      },
    });
    return response.text?.trim() || '';
  } else {
    const model = client.getGenerativeModel({
      model: modelName,
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
    });
    const res = await model.generateContent(prompt);
    return res.response.text().trim();
  }
}

/**
 * Standardizes Gemini API errors into clean user-friendly messages.
 */
function formatGeminiError(context, error) {
  const msg = error.message || String(error);

  if (msg.includes('API_KEY_INVALID') || msg.includes('API key not valid')) {
    return new Error(`${context}: Provided GEMINI_API_KEY is invalid. Please check your key at https://aistudio.google.com/`);
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota') || msg.includes('429')) {
    return new Error(`${context}: Gemini API rate limit or quota exceeded. Please wait a moment before trying again.`);
  }
  if (msg.includes('PERMISSION_DENIED')) {
    return new Error(`${context}: Gemini API permission denied. Ensure your API key has access to the requested models.`);
  }

  return new Error(`${context}: ${msg}`);
}
