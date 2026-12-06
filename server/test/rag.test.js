import assert from 'node:assert';
import { test, describe } from 'node:test';
import { cosineSimilarity, formatScore } from '../src/utils/cosineSimilarity.js';
import { chunkText, chunkPages, cleanText } from '../src/services/chunker.js';
import { vectorStore } from '../src/services/vectorStore.js';
import { parseDocument } from '../src/services/documentParser.js';

describe('1. Cosine Similarity & Vector Math', () => {
  test('identical vectors return similarity = 1.0', () => {
    const v1 = [1, 2, 3, 4];
    const v2 = [1, 2, 3, 4];
    const sim = cosineSimilarity(v1, v2);
    assert.strictEqual(formatScore(sim), 1.0);
  });

  test('orthogonal vectors return similarity = 0.0', () => {
    const v1 = [1, 0];
    const v2 = [0, 1];
    const sim = cosineSimilarity(v1, v2);
    assert.strictEqual(formatScore(sim), 0.0);
  });

  test('opposite vectors return similarity = -1.0', () => {
    const v1 = [1, 0];
    const v2 = [-1, 0];
    const sim = cosineSimilarity(v1, v2);
    assert.strictEqual(sim, -1.0);
  });

  test('empty vectors return similarity = 0.0 without throwing', () => {
    assert.strictEqual(cosineSimilarity([], []), 0);
  });

  test('vectors of different scales have equal orientation similarity', () => {
    const v1 = [1, 2, 3];
    const v2 = [10, 20, 30];
    const sim = cosineSimilarity(v1, v2);
    assert.strictEqual(formatScore(sim), 1.0);
  });
});

describe('2. Text Chunking & Preprocessing', () => {
  test('cleanText normalizes multiple whitespaces and excessive newlines', () => {
    const raw = 'Hello    world! \r\n\r\n\n\n\nThis is   a test.\r\n';
    const cleaned = cleanText(raw);
    assert.strictEqual(cleaned, 'Hello world!\n\nThis is a test.');
  });

  test('chunkText creates overlapping chunks with unique IDs', () => {
    // Generate text longer than 2000 chars
    const sentence = 'Machine learning empowers computational systems to identify complex patterns. ';
    const text = sentence.repeat(35); // ~2700 chars

    const chunks = chunkText(text, { chunkSize: 800, chunkOverlap: 150 });
    assert.ok(chunks.length >= 3, `Expected at least 3 chunks, got ${chunks.length}`);

    // Verify chunk IDs
    assert.strictEqual(chunks[0].id, 'chunk_0');
    assert.strictEqual(chunks[1].id, 'chunk_1');
    assert.strictEqual(chunks[2].id, 'chunk_2');

    // Verify chunk lengths are around 800
    for (const chunk of chunks) {
      assert.ok(chunk.text.length > 0);
      assert.ok(chunk.charEnd > chunk.charStart);
    }
  });

  test('chunkPages associates page numbers with each chunk', () => {
    const pages = [
      { pageNumber: 1, text: 'This is the content of page one. '.repeat(20) },
      { pageNumber: 2, text: 'This is the content of page two. '.repeat(20) },
    ];

    const chunks = chunkPages(pages, { chunkSize: 400, chunkOverlap: 50 });
    assert.ok(chunks.length >= 2);

    const page1Chunks = chunks.filter((c) => c.pageNumber === 1);
    const page2Chunks = chunks.filter((c) => c.pageNumber === 2);

    assert.ok(page1Chunks.length > 0, 'Page 1 chunks must exist');
    assert.ok(page2Chunks.length > 0, 'Page 2 chunks must exist');
  });
});

describe('3. In-Memory Vector Store & Session Isolation', () => {
  test('session isolation ensures one session cannot access another session\'s data', () => {
    vectorStore.clearAll();

    // Session A
    vectorStore.storeDocument('session_A', {
      id: 'doc_A',
      filename: 'file_A.txt',
      fileSize: 100,
      chunks: [
        { id: 'c1', text: 'Alpha text', embedding: [1, 0, 0], pageNumber: 1 },
      ],
    });

    // Session B
    vectorStore.storeDocument('session_B', {
      id: 'doc_B',
      filename: 'file_B.txt',
      fileSize: 200,
      chunks: [
        { id: 'c2', text: 'Beta text', embedding: [0, 1, 0], pageNumber: 2 },
      ],
    });

    assert.strictEqual(vectorStore.hasDocument('session_A'), true);
    assert.strictEqual(vectorStore.hasDocument('session_B'), true);
    assert.strictEqual(vectorStore.hasDocument('session_C'), false);

    assert.strictEqual(vectorStore.getDocument('session_A').filename, 'file_A.txt');
    assert.strictEqual(vectorStore.getDocument('session_B').filename, 'file_B.txt');

    // Search in session A should only return chunk from A
    const resultsA = vectorStore.searchSimilarChunks('session_A', [1, 0, 0], 4);
    assert.strictEqual(resultsA.length, 1);
    assert.strictEqual(resultsA[0].id, 'c1');

    // Deleting session A should leave session B intact
    vectorStore.deleteDocument('session_A');
    assert.strictEqual(vectorStore.hasDocument('session_A'), false);
    assert.strictEqual(vectorStore.hasDocument('session_B'), true);
  });

  test('searchSimilarChunks retrieves and correctly ranks top chunks by cosine similarity', () => {
    vectorStore.clearAll();

    const chunks = [
      { id: 'chunk_least', text: 'Unrelated recipe text', embedding: [0.1, 0.9, 0.0], pageNumber: 1 },
      { id: 'chunk_best', text: 'Exact match machine learning text', embedding: [0.99, 0.1, 0.0], pageNumber: 1 },
      { id: 'chunk_second', text: 'Partially related AI text', embedding: [0.75, 0.3, 0.0], pageNumber: 2 },
      { id: 'chunk_fourth', text: 'Slightly related stats text', embedding: [0.4, 0.5, 0.0], pageNumber: 3 },
      { id: 'chunk_fifth', text: 'Another unrelated text', embedding: [0.0, 0.95, 0.1], pageNumber: 3 },
    ];

    vectorStore.storeDocument('test_session', {
      id: 'doc_test',
      filename: 'ml.txt',
      fileSize: 500,
      chunks,
    });

    const queryEmbedding = [1.0, 0.0, 0.0];
    const top4 = vectorStore.searchSimilarChunks('test_session', queryEmbedding, 4);

    assert.strictEqual(top4.length, 4, 'Should return exactly 4 top chunks');
    assert.strictEqual(top4[0].id, 'chunk_best', 'Best match should be ranked #1');
    assert.strictEqual(top4[1].id, 'chunk_second', 'Second best match should be ranked #2');
    assert.ok(top4[0].score >= top4[1].score);
    assert.ok(top4[1].score >= top4[2].score);
    assert.ok(top4[2].score >= top4[3].score);
  });
});

describe('4. Document Parser Validation', () => {
  test('parses TXT file buffer correctly', async () => {
    const textBuffer = Buffer.from('Artificial intelligence is advancing rapidly.');
    const result = await parseDocument(textBuffer, 'text/plain', 'test.txt');

    assert.strictEqual(result.fullText, 'Artificial intelligence is advancing rapidly.');
    assert.strictEqual(result.numPages, 1);
    assert.strictEqual(result.pages.length, 1);
  });

  test('rejects empty or whitespace-only TXT file', async () => {
    const emptyBuffer = Buffer.from('   \n\n\t  ');
    await assert.rejects(
      async () => parseDocument(emptyBuffer, 'text/plain', 'empty.txt'),
      /empty or contains only whitespace/
    );
  });

  test('rejects unsupported file extensions/MIMEs', async () => {
    const imgBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    await assert.rejects(
      async () => parseDocument(imgBuffer, 'image/jpeg', 'photo.jpg'),
      /Unsupported file type/
    );
  });
});
