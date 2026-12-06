import dotenv from 'dotenv';
dotenv.config();

export const config = {
  apiKey: process.env.GEMINI_API_KEY || '',
  keyName: process.env.GEMINI_KEY_NAME || 'MiniRagAPIKey',
  projectName: process.env.GOOGLE_CLOUD_PROJECT || '',
  projectNumber: process.env.GOOGLE_CLOUD_PROJECT_NUMBER || '',
  modelName: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  embeddingModel: process.env.EMBEDDING_MODEL || 'gemini-embedding-001',
  port: parseInt(process.env.PORT || '5001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  chunkSize: parseInt(process.env.CHUNK_SIZE || '800', 10),
  chunkOverlap: parseInt(process.env.CHUNK_OVERLAP || '150', 10),
  topK: parseInt(process.env.TOP_K_CHUNKS || '4', 10),
  maxUploadSizeMB: parseInt(process.env.MAX_UPLOAD_SIZE_MB || '10', 10),
};

/**
 * Checks whether the Gemini API key is configured.
 * @returns {boolean}
 */
export function isGeminiConfigured() {
  return Boolean(config.apiKey && config.apiKey.trim().length > 0 && config.apiKey !== 'your_gemini_api_key_here');
}

/**
 * Validates that the API key is present; throws an informative error if not.
 */
export function assertGeminiConfigured() {
  if (!isGeminiConfigured()) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please set your Gemini API key in the server .env file or environment variables. Get a free key at https://aistudio.google.com/'
    );
  }
}
