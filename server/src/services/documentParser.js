import pdfParse from 'pdf-parse';
import { cleanText } from './chunker.js';

/**
 * Parses uploaded document buffer into structured text and pages.
 *
 * @param {Buffer} buffer - File buffer
 * @param {string} mimeType - File MIME type
 * @param {string} originalName - Original file name
 * @returns {Promise<{ fullText: string, pages: Array<{ pageNumber: number, text: string }>, numPages: number }>}
 */
export async function parseDocument(buffer, mimeType, originalName) {
  if (!buffer || buffer.length === 0) {
    throw new Error('Uploaded file is empty (0 bytes).');
  }

  const isPDF =
    mimeType === 'application/pdf' ||
    (originalName && originalName.toLowerCase().endsWith('.pdf'));

  const isTXT =
    mimeType === 'text/plain' ||
    (originalName && originalName.toLowerCase().endsWith('.txt'));

  if (!isPDF && !isTXT) {
    throw new Error(
      `Unsupported file type (${mimeType || 'unknown'}). Only PDF (.pdf) and Plain Text (.txt) files are supported.`
    );
  }

  if (isPDF) {
    return parsePDF(buffer);
  } else {
    return parseTXT(buffer);
  }
}

/**
 * Parses a PDF buffer and extracts text per page.
 * @param {Buffer} buffer
 */
async function parsePDF(buffer) {
  const pages = [];

  function customPageRender(pageData) {
    return pageData.getTextContent().then((textContent) => {
      let pageText = '';
      for (const item of textContent.items) {
        pageText += (item.str || '') + ' ';
      }
      const cleanedPage = cleanText(pageText);
      if (cleanedPage.length > 0) {
        pages.push({
          pageNumber: pageData.pageIndex + 1,
          text: cleanedPage,
        });
      }
      return pageText;
    });
  }

  let pdfResult;
  try {
    pdfResult = await pdfParse(buffer, { pagerender: customPageRender });
  } catch (err) {
    // If custom page render fails, retry standard parse
    try {
      pdfResult = await pdfParse(buffer);
    } catch (parseErr) {
      throw new Error(`Failed to parse PDF document: ${parseErr.message || 'File may be corrupted or password-protected.'}`);
    }
  }

  const fullText = cleanText(pdfResult.text);

  if (!fullText || fullText.length < 5) {
    throw new Error(
      'The uploaded PDF document contains no readable text. It may be an image-only scanned PDF, corrupted, or password-protected.'
    );
  }

  // Ensure pages are sorted by pageNumber
  pages.sort((a, b) => a.pageNumber - b.pageNumber);

  // Fallback: If custom page render didn't populate pages, treat as a single page or split
  const finalPages = pages.length > 0 ? pages : [{ pageNumber: 1, text: fullText }];

  return {
    fullText,
    pages: finalPages,
    numPages: pdfResult.numpages || finalPages.length,
  };
}

/**
 * Parses a plain text document.
 * @param {Buffer} buffer
 */
function parseTXT(buffer) {
  let rawText;
  try {
    rawText = buffer.toString('utf-8');
  } catch (err) {
    throw new Error(`Failed to decode TXT file: ${err.message}`);
  }

  const fullText = cleanText(rawText);
  if (!fullText || fullText.length < 5) {
    throw new Error('The uploaded TXT document is empty or contains only whitespace.');
  }

  return {
    fullText,
    pages: [{ pageNumber: 1, text: fullText }],
    numPages: 1,
  };
}
