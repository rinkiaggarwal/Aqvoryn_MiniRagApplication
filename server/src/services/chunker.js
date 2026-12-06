import { config } from '../config/gemini.js';

/**
 * Normalizes and cleans raw text by consolidating whitespace and stripping unprintable characters.
 * @param {string} text
 * @returns {string}
 */
export function cleanText(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();
}

/**
 * Splits plain text into overlapping chunks with metadata.
 *
 * @param {string} text - Cleaned document text
 * @param {object} [options]
 * @param {number} [options.chunkSize] - Target characters per chunk (~800)
 * @param {number} [options.chunkOverlap] - Overlap in characters (~150)
 * @param {number|null} [options.pageNumber] - Page number if available
 * @param {number} [options.startOffset] - Global document offset
 * @param {number} [options.idStartIndex] - Starting index for chunk IDs
 * @returns {Array<{ id: string, text: string, charStart: number, charEnd: number, pageNumber: number|null }>}
 */
export function chunkText(
  text,
  {
    chunkSize = config.chunkSize || 800,
    chunkOverlap = config.chunkOverlap || 150,
    pageNumber = null,
    startOffset = 0,
    idStartIndex = 0,
  } = {}
) {
  const cleaned = cleanText(text);
  if (!cleaned) return [];

  const chunks = [];
  let start = 0;
  let chunkIndex = idStartIndex;
  const textLength = cleaned.length;

  while (start < textLength) {
    let end = start + chunkSize;

    // If we're not at the end of the text, try to find a natural break boundary (paragraph or sentence)
    if (end < textLength) {
      // Look back for paragraph boundary first
      const paragraphBoundary = cleaned.lastIndexOf('\n\n', end);
      if (paragraphBoundary > start + chunkSize * 0.5) {
        end = paragraphBoundary + 2;
      } else {
        // Look back for sentence boundary (. ! ? followed by space or newline)
        const sentenceBoundary = Math.max(
          cleaned.lastIndexOf('. ', end),
          cleaned.lastIndexOf('.\n', end),
          cleaned.lastIndexOf('? ', end),
          cleaned.lastIndexOf('! ', end)
        );
        if (sentenceBoundary > start + chunkSize * 0.6) {
          end = sentenceBoundary + 2;
        } else {
          // Look back for word boundary (space)
          const spaceBoundary = cleaned.lastIndexOf(' ', end);
          if (spaceBoundary > start + chunkSize * 0.7) {
            end = spaceBoundary + 1;
          }
        }
      }
    } else {
      end = textLength;
    }

    const chunkContent = cleaned.slice(start, end).trim();
    if (chunkContent.length > 0) {
      chunks.push({
        id: `chunk_${chunkIndex}`,
        text: chunkContent,
        charStart: startOffset + start,
        charEnd: startOffset + end,
        pageNumber: pageNumber !== null ? pageNumber : null,
      });
      chunkIndex += 1;
    }

    if (end >= textLength) {
      break;
    }

    // Advance start position by (end - start) minus overlap
    const step = Math.max(1, end - start - chunkOverlap);
    start += step;
  }

  return chunks;
}

/**
 * Chunks a multi-page document into structured passages.
 *
 * @param {Array<{ pageNumber: number, text: string }>} pages
 * @param {object} [options]
 * @returns {Array<{ id: string, text: string, charStart: number, charEnd: number, pageNumber: number }>}
 */
export function chunkPages(pages, options = {}) {
  const allChunks = [];
  let globalOffset = 0;

  for (const page of pages) {
    const pageChunks = chunkText(page.text, {
      ...options,
      pageNumber: page.pageNumber,
      startOffset: globalOffset,
      idStartIndex: allChunks.length,
    });

    allChunks.push(...pageChunks);
    globalOffset += page.text.length + 1;
  }

  return allChunks;
}
