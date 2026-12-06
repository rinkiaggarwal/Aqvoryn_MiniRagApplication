/**
 * Client API service for AQVORYN.
 * Handles session tracking and communication with the backend REST endpoints.
 */

const STORAGE_KEY = 'aqvoryn_session_id';

/**
 * Retrieves the persistent session ID or creates a new one.
 * @returns {string}
 */
export function getSessionId() {
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}

/**
 * Resets the session ID.
 * @returns {string}
 */
export function resetSessionId() {
  const newId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  localStorage.setItem(STORAGE_KEY, newId);
  return newId;
}

const BASE_URL = '';

/**
 * Uploads a document (PDF or TXT) to the backend.
 *
 * @param {File} file
 * @param {string} sessionId
 * @returns {Promise<{ success: boolean, document: object, message: string }>}
 */
export async function uploadDocument(file, sessionId = getSessionId()) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('sessionId', sessionId);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
    headers: {
      'x-session-id': sessionId,
    },
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Upload failed with HTTP status ${res.status}`);
  }
  return data;
}

/**
 * Submits a question to the RAG Q&A pipeline.
 *
 * @param {string} question
 * @param {string} sessionId
 * @returns {Promise<{ success: boolean, answer: string, sources: Array<object>, query: string }>}
 */
export async function askQuestion(question, sessionId = getSessionId()) {
  const res = await fetch(`${BASE_URL}/ask`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-session-id': sessionId,
    },
    body: JSON.stringify({
      sessionId,
      question,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Question processing failed (${res.status})`);
  }
  return data;
}

/**
 * Deletes the active document and embeddings for the session.
 *
 * @param {string} sessionId
 * @returns {Promise<{ success: boolean, message: string }>}
 */
export async function deleteDocument(sessionId = getSessionId()) {
  const res = await fetch(`${BASE_URL}/document`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'x-session-id': sessionId,
    },
    body: JSON.stringify({ sessionId }),
  });

  const data = await res.json();
  if (!res.ok && res.status !== 404) {
    throw new Error(data.error || 'Failed to remove document.');
  }
  return data;
}

/**
 * Checks if a document is currently active for this session.
 *
 * @param {string} sessionId
 * @returns {Promise<{ success: boolean, hasDocument: boolean, document: object|null }>}
 */
export async function getDocumentStatus(sessionId = getSessionId()) {
  try {
    const res = await fetch(`${BASE_URL}/document/status?sessionId=${encodeURIComponent(sessionId)}`, {
      headers: { 'x-session-id': sessionId },
    });
    if (!res.ok) return { success: false, hasDocument: false };
    return await res.json();
  } catch (err) {
    return { success: false, hasDocument: false, error: err.message };
  }
}

/**
 * Checks server health and Gemini configuration.
 *
 * @returns {Promise<object>}
 */
export async function checkHealth() {
  try {
    const res = await fetch(`${BASE_URL}/health`);
    if (!res.ok) return { status: 'down' };
    return await res.json();
  } catch (err) {
    return { status: 'offline', error: err.message };
  }
}
