# Research Portal (MVP)

Personal "Research Portal" for applied AI engineers. Local-first, markdown-backed bookmarks + prompt library with room for future AI, RAG, and automation add-ons.

## Features
- Local markdown vault with YAML frontmatter for bookmarks and prompts.
- App shell with sidebar (Home, Bookmarks, Prompts, Search, Settings) and global search bar.
- Bookmark inbox and library views with filters (status, labels, domain, date range) and detail editor.
- Prompt library with variable detection (`{{var}}`), fill-and-render panel, copy to clipboard, and versioning folder placeholder.
- Keyword search across titles/labels/body plus stubbed semantic search endpoint.
- File operations for create/read/update/move using deterministic filenames (`YYYY-MM-DD__title__<shortid>.md`).
- Plugin skeleton with demo inbox labeler and AI service stubs (summarize, suggest labels, semantic search).
- Capture endpoint (`POST /api/capture`) for future browser extension.
- Sample vault with example markdown items and templates.

## Tech stack
- Next.js 15 (App Router) + TypeScript
- TailwindCSS + lightweight shadcn-style UI primitives
- gray-matter + remark/rehype stack ready via React Markdown
- Vitest for utility tests

## Getting started
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure environment**
   - Copy `.env.example` to `.env.local` and set `VAULT_PATH` (defaults to `./vault`).
3. **Run the app**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
4. **Build & start**
   ```bash
   npm run build
   npm start
   ```
5. **Tests**
   ```bash
   npm test
   ```

## Vault structure
```
vault/
  inbox/
  bookmarks/
  prompts/
  projects/
  templates/
  prompt_versions/
```

Example bookmark frontmatter:
```yaml
type: bookmark
id: <uuid>
url: "https://..."
title: "..."
added: "2025-12-28"
labels: ["rag", "papers"]
status: "inbox" # or library
source: "manual"
```

Example prompt frontmatter:
```yaml
type: prompt
id: <uuid>
title: "..."
created: "2025-12-28"
labels: ["evaluation", "github"]
vars: ["repo_url", "goal"]
```

## API surface
- `GET /api/items?type=&status=&label=` – list items with filters.
- `POST /api/items` – create bookmark or prompt.
- `GET /api/items/:id` – fetch item.
- `PUT /api/items/:id` – update item frontmatter/content.
- `POST /api/items/:id/move` – move bookmark status/folder.
- `GET /api/search?q=&label=&type=` – keyword search.
- `POST /api/capture` – capture from browser (url, title, selection, note, labels).

## Architecture notes
- `src/lib` contains vault utilities (slugged filenames), markdown parsing (gray-matter), indexer, storage layer, and variable detection.
- `src/services/ai.ts` exposes summarize/suggestLabels/semanticSearch stubs with clear interfaces for future model calls.
- `src/plugins` holds automation skeleton; `demoLabelPlugin` adds a `needs-review` label to new inbox bookmarks.
- UI uses small shadcn-like primitives in `src/components/ui` plus feature components for bookmarks, prompts, and search.
- Pages use server components to read from the filesystem and client components for editing/saving via API routes.

## Future enhancements
- Replace stubbed AI services with real model calls and persisted semantic index (SQLite/embeddings).
- Add RAG chat, RSS ingest, resurfacing jobs, and richer plugin triggers.
- Ship MV3 Chrome extension hitting `/api/capture`.
