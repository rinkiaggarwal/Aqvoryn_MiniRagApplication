/**
 * Calculates the cosine similarity between two numeric vectors.
 *
 * Formula:
 *   cosine_similarity(A, B) = (A · B) / (||A|| * ||B||)
 *                           = sum(A[i] * B[i]) / (sqrt(sum(A[i]^2)) * sqrt(sum(B[i]^2)))
 *
 * @param {number[]} vecA - First vector
 * @param {number[]} vecB - Second vector
 * @returns {number} Cosine similarity score between -1.0 and 1.0 (clamped to 0.0 - 1.0 for normalized semantic vectors)
 */
export function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB)) {
    throw new TypeError('Both arguments to cosineSimilarity must be arrays of numbers.');
  }

  if (vecA.length === 0 || vecB.length === 0) {
    return 0;
  }

  const length = Math.min(vecA.length, vecB.length);
  let dotProduct = 0;
  let normASq = 0;
  let normBSq = 0;

  for (let i = 0; i < length; i++) {
    const a = vecA[i];
    const b = vecB[i];
    dotProduct += a * b;
    normASq += a * a;
    normBSq += b * b;
  }

  const denominator = Math.sqrt(normASq) * Math.sqrt(normBSq);
  if (denominator === 0 || Number.isNaN(denominator)) {
    return 0;
  }

  const similarity = dotProduct / denominator;
  // Numerical precision cleanup: clamp between -1 and 1
  return Math.max(-1, Math.min(1, similarity));
}

/**
 * Format similarity score as a percentage or clean 4-decimal value
 * @param {number} score
 * @returns {number}
 */
export function formatScore(score) {
  return Number(Math.max(0, score).toFixed(4));
}
