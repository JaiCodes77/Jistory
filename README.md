# Jistory

Local-first memory for your AI chats. Jistory imports your ChatGPT, Claude and Cursor history into a local SQLite database, lets you browse and search it with keyword and semantic search, maps how conversations relate, and answers questions using only excerpts from that history.

## Stack

- **Backend:** Python 3.11–3.13 (3.12 is pinned in `backend/.python-version`), FastAPI, SQLAlchemy 2, Pydantic Settings, Alembic, uv
- **Storage & search:** SQLite with an FTS5 full-text index (`porter unicode61` tokenizer)
- **Embeddings:** local FastEmbed (`BAAI/bge-small-en-v1.5` by default). `EMBEDDING_PROVIDER=gemini` is optional and sends chunk text to Gemini
- **LLM (Ask only):** Google Gemini (`gemini-2.5-flash` by default)
- **Frontend:** Next.js 16, Tailwind CSS 4, shadcn/ui
- **Tests:** pytest (133 tests, all passing on Dec 14, 2026), ruff

## Architecture

```text
 ChatGPT export / share link   Claude export / share link   Cursor state.vscdb
                 │                        │                        │
                 └────────────┬───────────┴────────────────────────┘
                              ▼
                 Import & parse  (app/imports/*)
                   validate ZIP, reject path traversal,
                   parse per source, store conversations
                              │
              ┌───────────────┼───────────────────────────┐
              ▼               ▼                           ▼
     SQLite tables     FTS5 (messages_fts)      Background embedding job
     conversations,    insert and delete        (single-worker thread pool,
     messages,         triggers                 app/embeddings/jobs.py)
     memory_chunks,                                    │
     conversation edges,                               ▼
     ask sessions              │                   embeddings
              │                └─────────┬─────────────┘
              ▼                          ▼
     Conversation graph          Hybrid retrieval (app/retrieval/hybrid.py)
     (app/graph/builder.py)      keyword + semantic → reciprocal rank fusion
              │                  → recency weighting → de-duplication
              │                          │
              ▼                          ▼
        Next.js UI  ◄──────── FastAPI (/api) ────────►  Ask (Gemini, with sources)
```

### Backend layout

| Module | Role |
| --- | --- |
| `app/main.py` | App factory, CORS, `AppError` handler, router mounting under `/api` |
| `app/imports/` | Upload, share-link and Cursor imports; per-source parsers; validation |
| `app/db/` | Engine, sessions, FTS5 table and triggers |
| `app/embeddings/` | Provider interface, local/Gemini/hash providers, chunking, indexing, background jobs |
| `app/retrieval/hybrid.py` | Keyword search (FTS5, with a LIKE fallback), semantic search, fusion |
| `app/search/`, `app/conversations/`, `app/graph/`, `app/ask/`, `app/dashboard/`, `app/user_settings/` | API routes and services |

### How search works

1. **Keyword:** SQLite FTS5 over message content and titles. If FTS5 isn't available, it falls back to `LIKE`.
2. **Semantic:** the query is embedded with the configured provider (local FastEmbed by default), then compared with stored chunk embeddings.
3. **Fusion:** the two ranked lists are merged with reciprocal rank fusion (equal weights, `k = 60`). The score is then multiplied by a recency weight with a 90-day half-life, and overlapping chunks are de-duplicated.

`GET /api/search` takes `mode` (default `hybrid`; `keyword` skips semantic search; any other value is treated as hybrid) and can filter by `source`, `date_from` and `date_to`, with `page`/`page_size` pagination.

### Import flow

An import is uploaded, then parsed. Parsing stores the conversations right away and schedules embedding indexing in the background on a single-worker thread pool, so keyword search works as soon as parsing finishes. That job also rebuilds the conversation graph. Re-indexing an import is available through the API.

### Graph

Conversations become nodes, using the 600 most recently active conversations. An edge is kept when two conversations share title topics, or when their embeddings are similar enough (cosine similarity of at least 0.58, or 0.40 when they also share body topics). Edge weights combine similarity, shared topics and closeness in time, and each edge stores a readable reason (for example "shared topic: … · similar content"). Each conversation keeps its 10 strongest links, and a link also stays when the other conversation ranks it in its own top 10. The graph is rebuilt after embedding indexing, on `POST /api/graph/rebuild`, and on the first graph read if it has never been built.

### Ask

Ask retrieves excerpts with hybrid retrieval, optionally restricted to conversations you pin with `@`, and sends only those excerpts and recent turns from that Ask session (the last 8 by default) to Gemini. Answers come with their sources. If nothing relevant is found, it says so instead of answering from general knowledge. `POST /api/ask/stream` streams the answer as server-sent events. Ask sessions are stored locally.

### Privacy

Exports, conversations, the search index and embeddings stay on the machine when embeddings use the local provider (the default). Ask sends retrieved excerpts and recent session turns (the last 8 by default) to Gemini. Setting `EMBEDDING_PROVIDER=gemini` also sends chunk text to Gemini to build embeddings. The API never returns the Gemini key.

## Setup

```bash
# terminal 1: API
cd backend
uv sync --group dev
cp .env.example .env          # set GEMINI_API_KEY if you want Ask
uv run uvicorn app.main:app --reload --port 8000
# health: http://127.0.0.1:8000/api/health

# terminal 2: app
cd frontend
pnpm install
echo 'NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api' > .env.local
pnpm dev --hostname 127.0.0.1
# open http://127.0.0.1:3000
```

Use the same hostname (`localhost` or `127.0.0.1`) for the app and the API. If those two hosts differ, the frontend rewrites the API host to match the page.

### Configuration (`backend/.env`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | empty | Needed only for Ask, and for Gemini embeddings if you select that provider |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Model used by Ask |
| `CORS_ORIGINS` | localhost:3000 / 127.0.0.1:3000 | Allowed browser origins. A built-in check also allows any port on `localhost` and `127.0.0.1` |
| `EMBEDDING_PROVIDER` | `local` | `local` (default), `gemini`, or `hash` (tests only). `gemini` sends chunk text off the machine and uses `gemini-embedding-001` unless `EMBEDDING_MODEL` starts with `gemini`. A value in `settings.json` overrides this variable |
| `EMBEDDING_MODEL` | `BAAI/bge-small-en-v1.5` | Local embedding model |

You can also save the Gemini key, model, retrieval limit, and Cursor import path from Settings. They are written to `settings.json` next to the database (`backend/data/settings.json` with the default database URL). An environment `GEMINI_API_KEY` wins over a key saved there. A model, retrieval limit, Cursor path, or embedding provider stored in that file overrides the matching environment variable.

The schema is created at startup. `uv run alembic upgrade head` is optional and only adds schema.

### Tests and lint

```bash
cd backend && uv run pytest && uv run ruff check app tests
cd frontend && pnpm lint && pnpm exec tsc --noEmit
```

## API overview

All routes are under `/api`.

| Area | Endpoints |
| --- | --- |
| Health | `GET /health` |
| Import | `POST /import/chatgpt`, `POST /import/chatgpt/share`, `POST /import/claude`, `POST /import/claude/share`, `POST /import/cursor`, `POST /import/cursor/upload`, `POST /import/{import_id}/parse`, `GET /import/{import_id}`, `DELETE /import/{import_id}`, `POST /import/{import_id}/reindex` |
| Conversations | `GET /conversations`, `GET /conversations/sources`, `GET /conversations/{id}`, `GET /conversations/{id}/messages`, `GET /conversations/{id}/related`, `DELETE /conversations/{id}` (forget) |
| Search | `GET /search?q=...&mode=hybrid\|keyword&source=...&date_from=...&date_to=...&page=...&page_size=...` |
| Graph | `GET /graph`, `POST /graph/rebuild` |
| Ask | `POST /ask`, `POST /ask/stream`, `GET /ask/sessions`, `GET /ask/sessions/{id}`, `DELETE /ask/sessions/{id}` |
| Dashboard | `GET /dashboard` |
| Settings | `GET /settings`, `PATCH /settings` |

There is no authentication. The API is meant to run on this machine. Default browser origins are `http://localhost:3000` and `http://127.0.0.1:3000`, and a built-in check also accepts any port on `localhost` and `127.0.0.1`. `CORS_ORIGINS` adds further origins.
