import path from "path";
import fs from "fs";
import { listAllMarkdownFiles } from "./vault";
import { Frontmatter } from "./types";
import { parseMarkdownFile } from "./markdown";
import { ensureVaultFolders } from "./vault";

export interface IndexRecord {
  id: string;
  path: string;
  type: string;
  title: string;
  labels: string[];
}

let indexCache: Record<string, IndexRecord> | null = null;

export function buildIndex() {
  ensureVaultFolders();
  const files = listAllMarkdownFiles();
  const records: Record<string, IndexRecord> = {};
  files.forEach((file) => {
    try {
      const parsed = parseMarkdownFile(file);
      const fm = parsed.frontmatter as Frontmatter;
      if (!fm || !fm.id) return;
      records[fm.id] = {
        id: fm.id,
        path: path.resolve(file),
        type: fm.type,
        title: fm.title,
        labels: fm.labels || []
      };
    } catch (err) {
      console.warn("Failed to parse", file, err);
    }
  });
  indexCache = records;
  return records;
}

export function getIndex() {
  if (!indexCache) {
    return buildIndex();
  }
  return indexCache;
}

export function refreshIndexForFile(filePath: string) {
  const parsed = parseMarkdownFile(filePath);
  const fm = parsed.frontmatter;
  const current = getIndex();
  current[fm.id] = {
    id: fm.id,
    path: path.resolve(filePath),
    type: fm.type,
    title: fm.title,
    labels: fm.labels || []
  };
  indexCache = current;
}

export function removeFromIndex(id: string) {
  const current = getIndex();
  delete current[id];
  indexCache = current;
}
