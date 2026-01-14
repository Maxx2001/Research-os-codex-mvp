import fs from "fs/promises";
import path from "path";
import { format } from "date-fns";
import { v4 as uuidv4 } from "uuid";
import { DEFAULT_VAULT_PATH } from "./utils";
import { parseMarkdownFile, serializeItem } from "./markdown";
import type {
  BookmarkFrontmatter,
  BookmarkItem,
  BookmarkStatus,
  IndexEntry,
  ItemType,
  ListOptions,
  PromptFrontmatter,
  PromptItem,
  SearchFilters,
  VaultItem
} from "./types";
import { runPlugins } from "@/plugins";

const DATA_DIR = path.join(process.cwd(), ".data");
const INDEX_FILE = path.join(DATA_DIR, "index.json");

const FOLDERS = {
  bookmark: "bookmarks",
  prompt: "prompts"
};

export async function ensureVault() {
  await fs.mkdir(DEFAULT_VAULT_PATH, { recursive: true });
  for (const folder of ["inbox", "bookmarks", "prompts", "projects", "templates"]) {
    await fs.mkdir(path.join(DEFAULT_VAULT_PATH, folder), { recursive: true });
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  if (!(await exists(INDEX_FILE))) {
    await saveIndex([]);
  }
}

async function exists(target: string) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

export function slugifyTitle(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60);
}

function filenameForItem(title: string) {
  const date = format(new Date(), "yyyy-MM-dd");
  const slug = slugifyTitle(title) || "untitled";
  const shortId = uuidv4().slice(0, 6);
  return `${date}__${slug}__${shortId}.md`;
}

async function readFileSafe(filePath: string) {
  const raw = await fs.readFile(filePath, "utf-8");
  return parseMarkdownFile(raw);
}

export async function rebuildIndex(): Promise<IndexEntry[]> {
  await ensureVault();
  const files: string[] = [];

  async function walk(dir: string) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        files.push(full);
      }
    }
  }

  await walk(DEFAULT_VAULT_PATH);

  const index: IndexEntry[] = [];
  for (const file of files) {
    const parsed = await readFileSafe(file);
    const fm = parsed.frontmatter as BookmarkFrontmatter | PromptFrontmatter;
    if (!fm?.id || !fm?.type) continue;
    index.push({
      id: fm.id,
      path: file,
      type: fm.type,
      title: fm.title,
      labels: fm.labels,
      url: (fm as BookmarkFrontmatter).url,
      created: (fm as PromptFrontmatter).created,
      added: (fm as BookmarkFrontmatter).added
    });
  }

  await saveIndex(index);
  return index;
}

export async function loadIndex(): Promise<IndexEntry[]> {
  if (!(await exists(INDEX_FILE))) {
    return rebuildIndex();
  }
  const raw = await fs.readFile(INDEX_FILE, "utf-8");
  return JSON.parse(raw) as IndexEntry[];
}

async function saveIndex(index: IndexEntry[]) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(INDEX_FILE, JSON.stringify(index, null, 2));
}

async function upsertIndex(entry: IndexEntry) {
  const index = await loadIndex();
  const next = index.filter((i) => i.id !== entry.id);
  next.push(entry);
  await saveIndex(next);
}

export async function getItemById(id: string): Promise<VaultItem | null> {
  const index = await loadIndex();
  const entry = index.find((i) => i.id === id);
  if (!entry) return null;
  const parsed = await readFileSafe(entry.path);
  const sections = parsed.sections;
  if (entry.type === "bookmark") {
    const bookmark: BookmarkItem = {
      ...(parsed.frontmatter as BookmarkFrontmatter),
      summary: sections.summary || sections["summary"],
      notes: sections.notes,
      highlights: sections.highlights,
      body: parsed.content.trim(),
      path: entry.path
    };
    return bookmark;
  }
  const prompt: PromptItem = {
    ...(parsed.frontmatter as PromptFrontmatter),
    prompt: sections.prompt,
    example: sections.example,
    notes: sections.notes,
    body: parsed.content.trim(),
    path: entry.path
  };
  return prompt;
}

function matchesFilters(item: VaultItem, filters?: SearchFilters) {
  if (!filters) return true;
  if (filters.type && item.type !== filters.type) return false;
  if (filters.status && item.type === "bookmark" && (item as BookmarkItem).status !== filters.status) return false;
  if (filters.labels?.length) {
    const labels = (item.labels || []).map((l) => l.toLowerCase());
    const required = filters.labels.map((l) => l.toLowerCase());
    if (!required.every((label) => labels.includes(label))) return false;
  }
  if (filters.domain && item.type === "bookmark") {
    try {
      const url = new URL((item as BookmarkItem).url);
      if (!url.hostname.includes(filters.domain)) return false;
    } catch {
      return false;
    }
  }
  if (filters.query) {
    const haystack = [item.title, item.labels?.join(" "), item.type, (item as BookmarkItem).url, (item as PromptItem).prompt, (item as BookmarkItem).summary, (item as PromptItem).example, (item as VaultItem as any).notes, (item as any).body]
      .filter(Boolean)
      .join("\n")
      .toLowerCase();
    if (!haystack.includes(filters.query.toLowerCase())) return false;
  }
  return true;
}

export async function listItems(options: ListOptions): Promise<VaultItem[]> {
  const index = await loadIndex();
  const filtered = index.filter((i) => i.type === options.type);
  const items: VaultItem[] = [];
  for (const entry of filtered) {
    const item = await getItemById(entry.id);
    if (item && matchesFilters(item, options.filters)) {
      items.push(item);
    }
  }
  return items;
}

export async function createItem(type: ItemType, payload: Partial<VaultItem>): Promise<VaultItem> {
  await ensureVault();
  const id = payload.id || uuidv4();
  const now = format(new Date(), "yyyy-MM-dd");
  const folder = type === "bookmark" ? "inbox" : FOLDERS[type];
  const fm: BookmarkFrontmatter | PromptFrontmatter =
    type === "bookmark"
      ? {
          type,
          id,
          title: payload.title || "Untitled",
          url: (payload as BookmarkItem).url || "",
          added: (payload as BookmarkItem).added || now,
          status: (payload as BookmarkItem).status || "inbox",
          labels: payload.labels || [],
          source: (payload as BookmarkItem).source || "manual"
        }
      : {
          type,
          id,
          title: payload.title || "Untitled",
          created: (payload as PromptItem).created || now,
          labels: payload.labels || [],
          vars: (payload as PromptItem).vars || []
        };

  const item: VaultItem = {
    ...(fm as VaultItem),
    summary: (payload as BookmarkItem).summary,
    notes: payload.notes,
    highlights: (payload as BookmarkItem).highlights,
    prompt: (payload as PromptItem).prompt,
    example: (payload as PromptItem).example,
    body: payload.body
  } as VaultItem;

  const filename = filenameForItem(fm.title);
  const filePath = path.join(DEFAULT_VAULT_PATH, folder, filename);
  const fileContent = serializeItem(item);
  await fs.writeFile(filePath, fileContent, "utf-8");
  await upsertIndex({
    id,
    path: filePath,
    type,
    title: fm.title,
    labels: fm.labels,
    url: (fm as BookmarkFrontmatter).url,
    created: (fm as PromptFrontmatter).created,
    added: (fm as BookmarkFrontmatter).added
  });
  const finalItem = { ...item, path: filePath } as VaultItem;
  const actions = await runPlugins(finalItem as BookmarkItem | PromptItem, { trigger: "onCreate" });
  if (actions.length) {
    const updated = { ...finalItem };
    for (const action of actions) {
      if (action.type === "updateLabels" && action.labels) {
        updated.labels = action.labels;
      }
      if (action.type === "updateSummary" && "summaryBullets" in action && action.summaryBullets) {
        updated.summary = action.summaryBullets.join("\n");
      }
    }
    return updateItem(id, updated);
  }
  return finalItem;
}

export async function updateItem(id: string, updates: Partial<VaultItem>): Promise<VaultItem> {
  const existing = await getItemById(id);
  if (!existing) {
    throw new Error("Item not found");
  }
  const merged = {
    ...existing,
    ...updates
  } as VaultItem;
  if (!merged.path) throw new Error("Missing file path");
  const content = serializeItem(merged);
  await fs.writeFile(merged.path, content, "utf-8");
  await upsertIndex({
    id,
    path: merged.path,
    type: merged.type,
    title: merged.title,
    labels: merged.labels,
    url: (merged as BookmarkItem).url,
    created: (merged as PromptItem).created,
    added: (merged as BookmarkItem).added
  });
  return merged;
}

export async function searchItems(query: string, filters?: SearchFilters): Promise<VaultItem[]> {
  const index = await loadIndex();
  const matches: VaultItem[] = [];
  for (const entry of index) {
    const item = await getItemById(entry.id);
    if (!item) continue;
    const queryFilters = { ...filters, query };
    if (matchesFilters(item, queryFilters)) {
      matches.push(item);
    }
  }
  return matches;
}

export async function moveItem(id: string, status: BookmarkStatus): Promise<BookmarkItem> {
  const item = await getItemById(id);
  if (!item || item.type !== "bookmark") throw new Error("Bookmark not found");
  const updated: BookmarkItem = { ...item, status };
  return (await updateItem(id, updated)) as BookmarkItem;
}
