import fs from "fs";
import path from "path";
import { formatISO } from "date-fns";
import { v4 as uuid } from "uuid";
import { buildFilename, ensureVaultFolders, moveFile, resolveVaultPath } from "./vault";
import { parseMarkdownFile, serializeMarkdown } from "./markdown";
import { buildIndex, getIndex, refreshIndexForFile } from "./indexer";
import { Frontmatter, ListFilters, VaultItem, ItemStatus, ItemType, BookmarkFrontmatter, PromptFrontmatter, SearchResult } from "./types";
import { detectVariables } from "./variables";

export function loadItem(id: string): VaultItem {
  const index = getIndex();
  const record = index[id];
  if (!record) {
    buildIndex();
  }
  const refreshed = getIndex()[id];
  if (!refreshed) {
    throw new Error(`Item ${id} not found`);
  }
  return parseMarkdownFile(refreshed.path);
}

export function listItems(filters: ListFilters = {}): VaultItem[] {
  ensureVaultFolders();
  const index = buildIndex();
  return Object.values(index)
    .filter((record) => {
      if (filters.type && record.type !== filters.type) return false;
      if (filters.labels && filters.labels.length > 0) {
        const match = filters.labels.every((label) => record.labels.includes(label));
        if (!match) return false;
      }
      return true;
    })
    .map((record) => parseMarkdownFile(record.path))
    .filter((item) => {
      const fm = item.frontmatter;
      if (filters.status && "status" in fm && fm.status !== filters.status) return false;
      if (filters.domain && fm.type === "bookmark") {
        try {
          const hostname = new URL((fm as BookmarkFrontmatter).url).hostname;
          if (!hostname.includes(filters.domain)) return false;
        } catch {
          return false;
        }
      }
      if (filters.dateFrom) {
        const key = fm.type === "bookmark" ? (fm as BookmarkFrontmatter).added : (fm as PromptFrontmatter).created;
        if (key < filters.dateFrom) return false;
      }
      if (filters.dateTo) {
        const key = fm.type === "bookmark" ? (fm as BookmarkFrontmatter).added : (fm as PromptFrontmatter).created;
        if (key > filters.dateTo) return false;
      }
      if (filters.search) {
        const needle = filters.search.toLowerCase();
        const text = `${fm.title} ${item.content} ${(fm.labels || []).join(" ")}`.toLowerCase();
        if (!text.includes(needle)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const aDate = a.frontmatter.type === "bookmark" ? (a.frontmatter as BookmarkFrontmatter).added : (a.frontmatter as PromptFrontmatter).created;
      const bDate = b.frontmatter.type === "bookmark" ? (b.frontmatter as BookmarkFrontmatter).added : (b.frontmatter as PromptFrontmatter).created;
      return bDate.localeCompare(aDate);
    });
}

export function createItem(type: ItemType, payload: Partial<Frontmatter> & { content?: string }) {
  ensureVaultFolders();
  const id = payload.id || uuid();
  const now = formatISO(new Date(), { representation: "date" });
  let frontmatter: Frontmatter;
  if (type === "bookmark") {
    const fm: BookmarkFrontmatter = {
      type: "bookmark",
      id,
      title: payload.title || "Untitled Bookmark",
      url: (payload as BookmarkFrontmatter).url || "",
      added: (payload as BookmarkFrontmatter).added || now,
      status: (payload as BookmarkFrontmatter).status || "inbox",
      source: (payload as BookmarkFrontmatter).source || "manual",
      labels: payload.labels || []
    };
    frontmatter = fm;
  } else {
    const fm: PromptFrontmatter = {
      type: "prompt",
      id,
      title: payload.title || "Untitled Prompt",
      created: (payload as PromptFrontmatter).created || now,
      vars: (payload as PromptFrontmatter).vars || detectVariables(payload.content || ""),
      labels: payload.labels || []
    };
    frontmatter = fm;
  }

  const filename = buildFilename(frontmatter.title, type);
  const filePath = resolveVaultPath(type, (frontmatter as any).status, filename);
  const body = payload.content || "";
  const markdown = serializeMarkdown(frontmatter, body);
  fs.writeFileSync(filePath, markdown, "utf-8");
  refreshIndexForFile(filePath);
  return parseMarkdownFile(filePath);
}

export function updateItem(id: string, updates: Partial<Frontmatter> & { content?: string }) {
  const item = loadItem(id);
  const frontmatter = { ...item.frontmatter, ...updates } as Frontmatter;
  const content = updates.content !== undefined ? updates.content : item.content;
  const markdown = serializeMarkdown(frontmatter, content);
  fs.writeFileSync(item.path, markdown, "utf-8");
  refreshIndexForFile(item.path);
  return parseMarkdownFile(item.path);
}

export function moveItem(id: string, newStatus: ItemStatus) {
  ensureVaultFolders();
  const item = loadItem(id);
  if (item.frontmatter.type !== "bookmark") return item;
  const fm = item.frontmatter as BookmarkFrontmatter;
  const updatedFm = { ...fm, status: newStatus } as BookmarkFrontmatter;
  const newPath = resolveVaultPath("bookmark", newStatus, path.basename(item.path));
  const markdown = serializeMarkdown(updatedFm, item.content);
  fs.writeFileSync(newPath, markdown, "utf-8");
  if (newPath !== item.path) {
    fs.unlinkSync(item.path);
  }
  refreshIndexForFile(newPath);
  return parseMarkdownFile(newPath);
}

export function searchItems(query: string, filters: ListFilters = {}): SearchResult[] {
  const items = listItems(filters);
  if (!query) {
    return items.map((item) => ({
      id: item.frontmatter.id,
      type: item.frontmatter.type,
      title: item.frontmatter.title,
      labels: item.frontmatter.labels || [],
      excerpt: item.content.slice(0, 180),
      score: 0.1
    }));
  }
  const needle = query.toLowerCase();
  return items
    .map((item) => {
      const haystack = `${item.frontmatter.title} ${item.content} ${(item.frontmatter.labels || []).join(" ")}`.toLowerCase();
      const score = haystack.includes(needle) ? 1 : 0;
      return {
        id: item.frontmatter.id,
        type: item.frontmatter.type,
        title: item.frontmatter.title,
        labels: item.frontmatter.labels || [],
        excerpt: item.content.slice(0, 200),
        score
      } as SearchResult;
    })
    .filter((r) => r.score > 0 || !query)
    .sort((a, b) => b.score - a.score);
}

export function getStats() {
  const items = listItems();
  const labels = new Set<string>();
  items.forEach((item) => (item.frontmatter.labels || []).forEach((l) => labels.add(l)));
  return {
    bookmarks: items.filter((item) => item.frontmatter.type === "bookmark").length,
    prompts: items.filter((item) => item.frontmatter.type === "prompt").length,
    labels: Array.from(labels)
  };
}
