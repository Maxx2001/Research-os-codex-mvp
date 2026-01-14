# Research Portal MVP

Local-first research portal for bookmarks and prompt libraries built with Next.js 15, TailwindCSS, and shadcn-inspired UI components. All content is stored in markdown files with YAML frontmatter inside a configurable vault directory.

## Features
- Bookmark and Prompt apps backed by markdown files with consistent frontmatter.
- Web UI to browse, filter, search, and edit items.
- Keyword search with type and label facets; semantic search stub for future embeddings.
- Server actions and API routes for CRUD, search, capture, and move operations.
- Plugin skeleton for automations plus AI service stubs (summaries, labels, semantic search).
- Sample vault with inbox/bookmark/prompt examples and templates.
- Basic tests for markdown parsing and vault file operations (Vitest).

## Getting started
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure environment**
   Create a `.env` file or set the environment variable:
   ```bash
   VAULT_PATH=./vault
   ```
   The default vault path is `./vault`.
3. **Run the dev server**
   ```bash
   npm run dev
   ```
4. **Build and start**
   ```bash
   npm run build
   npm start
   ```
5. **Tests and linting**
   ```bash
   npm run test
   npm run lint
   ```

## Vault structure
```
vault/
  inbox/
  bookmarks/
  prompts/
  projects/
  templates/
```

Each markdown file uses YAML frontmatter. Example bookmark:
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

## API routes
- `GET /api/items?type=bookmark` - list items with query filters
- `GET /api/items/:id` - retrieve item by id
- `POST /api/items` - create item `{ type, payload }`
- `PUT /api/items/:id` - update item
- `POST /api/search` - keyword search
- `POST /api/capture` - capture endpoint for future browser extension

## Future-ready architecture
- `src/services/ai.ts` exposes stubs for summarization, label suggestion, and semantic search.
- `src/plugins/` includes a demo automation that tags new inbox bookmarks.
- Index is maintained in `.data/index.json` and can be rebuilt from Settings.

## Notes
- The UI uses shadcn-inspired components in `src/components/ui` with TailwindCSS styling.
- Markdown parsing/writing preserves frontmatter and structured sections for summary, notes, highlights, and prompt bodies.
