import assert from 'node:assert';
import { test, describe, before, after } from 'node:test';
import http from 'node:http';
import app from '../src/index.js';

describe('5. Backend API HTTP Integration Tests', () => {
  let server;
  let baseUrl;

  before(async () => {
    // Start test server on random ephemeral port
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;
    baseUrl = `http://localhost:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  test('GET /health returns 200 OK with server metadata', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.strictEqual(res.status, 200);

    const data = await res.json();
    assert.strictEqual(data.status, 'ok');
    assert.strictEqual(data.service, 'AQVORYN – Mini RAG API');
    assert.ok(typeof data.uptimeSeconds === 'number');
    assert.ok(data.config);
  });

  test('GET /docs returns 200 OK with HTML content', async () => {
    const res = await fetch(`${baseUrl}/docs`);
    assert.strictEqual(res.status, 200);
    const contentType = res.headers.get('content-type');
    assert.ok(contentType.includes('text/html'));
    const body = await res.text();
    assert.ok(body.includes('AQVORYN – REST API Documentation'));
  });

  test('GET /docs/openapi.json returns 200 OK with valid OpenAPI spec', async () => {
    const res = await fetch(`${baseUrl}/docs/openapi.json`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.openapi, '3.0.3');
    assert.strictEqual(data.info.title, 'AQVORYN – Mini RAG API');
    assert.ok(data.paths['/upload']);
    assert.ok(data.paths['/ask']);
  });

  test('POST /upload without sessionId returns 400 Bad Request', async () => {
    const formData = new FormData();
    formData.append('file', new Blob(['Sample text']), 'test.txt');

    const res = await fetch(`${baseUrl}/upload`, {
      method: 'POST',
      body: formData,
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.success, false);
    assert.ok(data.error.includes('sessionId'));
  });

  test('POST /upload without file returns 400 Bad Request', async () => {
    const formData = new FormData();
    formData.append('sessionId', 'test_sess');

    const res = await fetch(`${baseUrl}/upload`, {
      method: 'POST',
      body: formData,
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.success, false);
    assert.ok(data.error.includes('No file uploaded'));
  });

  test('POST /ask without question returns 400 Bad Request', async () => {
    const res = await fetch(`${baseUrl}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: 'sess_1' }),
    });

    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.success, false);
    assert.ok(data.error.includes('question'));
  });

  test('POST /ask without indexed document returns 404 Not Found', async () => {
    const res = await fetch(`${baseUrl}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: 'unindexed_session', question: 'What is ML?' }),
    });

    assert.strictEqual(res.status, 404);
    const data = await res.json();
    assert.strictEqual(data.success, false);
    assert.ok(data.error.includes('No active document found'));
  });

  test('DELETE /document returns 404 when no document exists for session', async () => {
    const res = await fetch(`${baseUrl}/document`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: 'empty_session' }),
    });

    assert.strictEqual(res.status, 404);
    const data = await res.json();
    assert.strictEqual(data.success, false);
  });

  test('GET /document/status returns hasDocument: false for new session', async () => {
    const res = await fetch(`${baseUrl}/document/status?sessionId=brand_new_session`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.hasDocument, false);
  });
});
