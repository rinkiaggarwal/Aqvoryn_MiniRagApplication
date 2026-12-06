# AQVORYN — Mini RAG Document Question-Answering API

> **"Your documents. Your questions. Grounded answers."**
>
> <img width="1446" height="838" alt="Screenshot 2026-12-06 at 5 06 04 PM" src="https://github.com/user-attachments/assets/785508eb-ec5b-44d1-b120-d104e8a0c37e" />

> An end-to-end **Retrieval-Augmented Generation (RAG)** web application powered by **Google Gemini** (`gemini-embedding-001` & `gemini-3.5-flash-lite`), **Express.js**, and **React 18 + Tailwind CSS** — delivering strictly context-grounded answers with verifiable chunk & page citations.

---

## Table of Contents
- [Overview](#-overview)
- [Screenshots](#-screenshots)
- [4-Page Application Flow](#-4-page-application-flow)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [RAG Pipeline & Math](#-rag-pipeline--math)
- [REST API Reference](#-rest-api-reference)
- [Local Setup & Execution](#-local-setup--execution)
- [Automated Testing](#-automated-testing)
- [Deploy on Render (Free Tier)](#-deploy-on-render-free-tier)
- [Limitations & Future Work](#-limitations--future-work)

---

## Overview

Large Language Models are trained on static datasets and can hallucinate when queried about private or domain-specific files. **AQVORYN** solves this with a genuine **Retrieval-Augmented Generation (RAG)** pipeline:

1. **Ingests** PDF and TXT documents (up to 10 MB) and cleans raw extracted text.
2. **Chunks** text into overlapping windows (~800 characters with 150-character boundary overlap) while preserving page metadata.
3. **Embeds** every chunk into dense semantic vectors via Google Gemini (`gemini-embedding-001`).
4. **Retrieves** the **Top-4** most relevant passages for any user query using **Cosine Similarity** inside a session-isolated in-memory vector store.
5. **Generates** strictly grounded answers with **Gemini Flash** (`gemini-3.5-flash-lite`), citing exact chunk IDs, page numbers, and similarity scores—and explicitly stating when an answer cannot be found in the uploaded document.

---

## Screenshots

> Add your screenshots inside the [`screenshots/`](./screenshots) directory using the filenames below and commit them—they will automatically render here on GitHub.

### 1. Home / Introduction Page (`/`)
![AQVORYN Home Page](<img width="1460" height="861" alt="Screenshot 2026-12-06 at 5 06 34 PM" src="https://github.com/user-attachments/assets/75e0a0c3-9879-4194-98a0-fa2719008d80" />
)

### 2. Document Q&A Workspace (`/tool`)
![AQVORYN Document Q&A Tool](<img width="1258" height="736" alt="Screenshot 2026-12-06 at 5 07 01 PM" src="https://github.com/user-attachments/assets/e905f14d-1483-4a31-92d4-dc7dd292503f" />
)

### 3. Expandable Source Citations & Similarity Scores
![AQVORYN Source Citations](<img width="891" height="577" alt="Screenshot 2026-12-06 at 5 09 09 PM" src="https://github.com/user-attachments/assets/667e1d18-a7bd-43a6-936c-15a523598a6a" />)

### 4. How It Works — 5-Step RAG Pipeline (`/how-it-works`)
![AQVORYN How It Works](<img width="1470" height="870" alt="Screenshot 2026-12-06 at 5 07 59 PM" src="https://github.com/user-attachments/assets/5bb9b1b4-5b38-457a-872a-fae72d2c4285" />
)

### 5. Architecture & REST API Reference (`/architecture` & `/docs`)
![AQVORYN Architecture and API](<img width="1464" height="798" alt="Screenshot 2026-12-06 at 5 09 48 PM" src="https://github.com/user-attachments/assets/1ce201f4-ccb2-45d4-80ec-fc44828f8a35" />
<img width="1455" height="807" alt="Screenshot 2026-12-06 at 5 10 04 PM" src="https://github.com/user-attachments/assets/e7c3ce90-7329-4661-8cd9-67e22d1d8c84" />

)

---

## 4-Page Application Flow

AQVORYN is organized into four dedicated pages accessible from the top navigation bar:

| Page | Route | Purpose |
| :--- | :--- | :--- |
| **Home** | `/` | Product introduction, RAG highlights, and primary **Launch AQVORYN Tool** CTA |
| **AQVORYN Tool** | `/tool` | Drag-and-drop PDF/TXT uploader, sample guide loader, grounded Q&A chat, and expandable source citations |
| **How It Works** | `/how-it-works` | Visual 5-step walkthrough of ingestion, chunking, embeddings, cosine retrieval, and grounded generation |
| **Architecture & API** | `/architecture` | Cosine similarity math, sliding-window chunking details, zero-hallucination prompt, and REST API reference |

---

## Key Features

- **Genuine Gemini RAG Pipeline**: Real vector embeddings (`gemini-embedding-001`) and grounded generation (`gemini-3.5-flash-lite`) via `@google/genai`—no mocked vectors or hardcoded responses.
- **PDF & TXT Ingestion**: Multi-page PDF text extraction (`pdf-parse`) with page-number tracking and UTF-8 plain text support up to 10 MB.
- **Boundary-Aware Chunking**: ~800-character chunks with 150-character overlap snapping cleanly to paragraph and sentence boundaries.
- **Session-Isolated In-Memory Vector Store**: Each browser session (`aqvoryn_session_id`) maintains an isolated vector index in server RAM with instant document replacement and deletion.
- **Strict Grounding Guardrails**: Refuses outside assumptions and replies *"The answer could not be found in the uploaded document."* when context is missing.
- **Rate Limiting & Validation**: `express-rate-limit` protection on general and AI endpoints, MIME/extension validation, and clean error responses.
- **Interactive OpenAPI Docs**: Built-in API documentation page at `/docs` and OpenAPI 3.0 JSON spec at `/docs/openapi.json`.

---

## Technology Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React | 4-page responsive SPA with persistent session state |
| **Backend** | Node.js, Express.js, Multer | REST API, file upload validation, rate limiting, SPA serving |
| **Document Processing** | `pdf-parse`, custom sliding-window chunker | Page-aware text extraction, cleaning, and overlapping chunking |
| **GenAI SDK & Models** | `@google/genai`, `gemini-embedding-001`, `gemini-3.5-flash-lite` | Vector embeddings and grounded answer synthesis |
| **Vector Search** | In-memory JavaScript `Map` + Cosine Similarity | Session-isolated Top-4 semantic retrieval |
| **Deployment** | Render (Free Tier) | Single Express web service serving API + built React client |

---

## System Architecture

```mermaid
flowchart TD
    subgraph Client["Client Tier (React 18 + Vite)"]
        Nav["Top Navigation Bar (4 Pages)"]
        Home["1. Home (/)"]
        Tool["2. AQVORYN Tool (/tool)"]
        How["3. How It Works (/how-it-works)"]
        Arch["4. Architecture & API (/architecture)"]
    end

    subgraph Server["Backend Tier (Express.js on Node.js)"]
        Router["REST Router (/upload, /ask, /document, /health, /docs)"]
        Limiter["Rate Limiter (generalLimiter & aiLimiter)"]
        Parser["Document Parser (pdf-parse & UTF-8)"]
        Chunker["Sliding Window Chunker (800 chars / 150 overlap)"]
        Store[("In-Memory Vector Store\nMap<sessionId, DocumentRecord>")]
        Similarity["Cosine Similarity Engine\nTop-4 Ranking"]
    end

    subgraph GoogleGenAI["Google Gemini Cloud"]
        EmbedAPI["Gemini Embedding\ngemini-embedding-001"]
        FlashAPI["Gemini Flash\ngemini-3.5-flash-lite"]
    end

    Home -->|Launch CTA| Tool
    Tool -->|POST /upload| Router
    Router --> Limiter --> Parser --> Chunker
    Chunker -->|Chunks| EmbedAPI
    EmbedAPI -->|Vectors| Store

    Tool -->|POST /ask| Router
    Router -->|Embed Question| EmbedAPI
    EmbedAPI -->|Query Vector| Similarity
    Similarity -->|Top-4 Chunks| Store
    Store -->|Grounded Context| FlashAPI
    FlashAPI -->|Answer + Citations| Tool
```

---

## RAG Pipeline & Math

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Client
    participant Backend as Express API
    participant Store as In-Memory Vector Store
    participant Gemini as Google Gemini AI

    User->>Frontend: Uploads PDF or TXT Document
    Frontend->>Backend: POST /upload (file, sessionId)
    Backend->>Backend: Extracts text & splits into ~800-char overlapping chunks
    Backend->>Gemini: Batch embedContent(chunks)
    Gemini-->>Backend: Vector arrays
    Backend->>Store: Stores chunks + vectors under sessionId
    Backend-->>Frontend: 201 Created (filename, chunksCount)

    User->>Frontend: Asks natural-language question
    Frontend->>Backend: POST /ask (question, sessionId)
    Backend->>Gemini: embedContent(question)
    Gemini-->>Backend: Query vector
    Backend->>Store: Ranks all chunks by Cosine Similarity
    Store-->>Backend: Top-4 relevant passages
    Backend->>Gemini: generateContent(Strict Grounded Prompt + Top-4 Context)
    Gemini-->>Backend: Grounded answer text
    Backend-->>Frontend: 200 OK (answer, sources, similarityScore, pageNumber)
    Frontend-->>User: Displays answer & expandable source citations
```

### Cosine Similarity Formula
Semantic relevance between a query vector $\mathbf{q}$ and a document chunk vector $\mathbf{d}$ is computed as:

$$\text{Cosine Similarity}(\mathbf{q}, \mathbf{d}) = \frac{\mathbf{q} \cdot \mathbf{d}}{\|\mathbf{q}\|_2 \|\mathbf{d}\|_2} = \frac{\sum_{i=1}^{n} q_i d_i}{\sqrt{\sum_{i=1}^{n} q_i^2} \sqrt{\sum_{i=1}^{n} d_i^2}}$$

---

## REST API Reference

Interactive documentation is available at **`GET /docs`** and the OpenAPI 3.0 JSON spec at **`GET /docs/openapi.json`**.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/upload` | Upload PDF/TXT (`multipart/form-data`: `file`, `sessionId`), chunk, embed, and store |
| `POST` | `/ask` | Ask question (`application/json`: `sessionId`, `question`), return grounded answer + Top-4 sources |
| `DELETE` | `/document` | Delete active document and embeddings for `sessionId` |
| `GET` | `/document/status` | Check whether an active document is indexed for `?sessionId=...` |
| `GET` | `/health` | Server health, uptime, active session count, and Gemini model configuration |
| `GET` | `/docs` | Interactive API documentation page |

<details>
<summary><strong>Sample cURL Requests</strong></summary>

```bash
# 1. Upload a document
curl -X POST http://localhost:5001/upload \
  -F "sessionId=session_101" \
  -F "file=@sample-data/machine_learning_fundamentals.txt"

# 2. Ask a grounded question
curl -X POST http://localhost:5001/ask \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session_101",
    "question": "What are the three primary learning paradigms in machine learning?"
  }'

# 3. Delete session document
curl -X DELETE http://localhost:5001/document \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "session_101"}'
```

</details>

---

## Local Setup & Execution

### Prerequisites
- **Node.js** v20+ (tested on v22.18.0) and **npm**
- A free Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/rinkiaggarwal/Aqvoryn_MiniRagApplication.git
cd Aqvoryn_MiniRagApplication
```

### 2. Install Dependencies
```bash
npm run install-all
```

### 3. Configure Environment Variables
```bash
cp .env.example .env
cp server/.env.example server/.env
```
Edit `.env` (and `server/.env` if running `dev:server`) and set your key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
EMBEDDING_MODEL=gemini-embedding-001
PORT=5001
NODE_ENV=development
```

### 4. Run the Application
- **Production Mode (single unified server on port `5001`):**
  ```bash
  npm run build
  npm start
  ```
  Open [http://localhost:5001](http://localhost:5001).

- **Development Mode (hot-reloading):**
  ```bash
  # Terminal 1 — Express Backend
  npm run dev:server

  # Terminal 2 — Vite Frontend (proxies API calls to :5001)
  npm run dev:client
  ```
  Open [http://localhost:5173](http://localhost:5173).

---

## Automated Testing

Run the unit and HTTP integration test suite (22 tests across 5 suites):

```bash
cd server && npm test
```

Covers cosine similarity math, sliding-window chunking, page tracking, session isolation, Top-4 ranking, document parser validation, and all REST endpoints.

---

## Deploy on Render (Free Tier)

This repository includes a [`render.yaml`](./render.yaml) Blueprint for single-service free deployment:

1. Push your code (and screenshots) to GitHub.
2. Open [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Web Service**.
3. Connect `rinkiaggarwal/Aqvoryn_MiniRagApplication`:
   - **Environment:** `Node`
   - **Build Command:** `npm run install-all && npm run build`
   - **Start Command:** `npm start`
   - **Plan:** `Free`
4. Add Environment Variables:
   - `GEMINI_API_KEY`: *(Your Google AI Studio key)*
   - `GEMINI_MODEL`: `gemini-3.5-flash-lite`
   - `EMBEDDING_MODEL`: `gemini-embedding-001`
   - `NODE_ENV`: `production`
5. Click **Create Web Service**.

---

## Limitations & Future Work

- **Ephemeral Memory**: Documents and vectors are stored in server RAM and cleared when deleted or when the server restarts/sleeps.
- **Single Active Document per Session**: Uploading a new file replaces the current document for that browser session.
- **Text-Layer PDFs Only**: Scanned image-only PDFs without embedded text require OCR (future enhancement via Tesseract.js).
- **Planned Enhancements**: Persistent vector DB (`pgvector` / Chroma), multi-document collections, hybrid BM25 + dense retrieval, and streaming responses.
