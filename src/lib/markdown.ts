import matter from "gray-matter";
import { BookmarkItem, BookmarkFrontmatter, PromptFrontmatter, PromptItem, VaultItem } from "./types";

export interface ParsedContent<T extends VaultItem> {
  frontmatter: T extends BookmarkItem
    ? BookmarkFrontmatter
    : T extends PromptItem
      ? PromptFrontmatter
      : Record<string, unknown>;
  sections: Record<string, string>;
  content: string;
}

export function parseSections(content: string): Record<string, string> {
  const lines = content.split(/\r?\n/);
  const sections: Record<string, string> = {};
  let current = "body";
  sections[current] = "";

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+(.+)/);
    if (headingMatch) {
      current = headingMatch[1].trim().toLowerCase();
      sections[current] = "";
      continue;
    }
    sections[current] = (sections[current] || "") + (sections[current] ? "\n" : "") + line;
  }

  Object.keys(sections).forEach((key) => {
    sections[key] = sections[key].trim();
  });

  return sections;
}

export function parseMarkdownFile<T extends VaultItem>(raw: string): ParsedContent<T> {
  const parsed = matter(raw);
  const sections = parseSections(parsed.content || "");
  return {
    frontmatter: parsed.data as ParsedContent<T>["frontmatter"],
    sections,
    content: parsed.content
  };
}

function buildBookmarkBody(item: BookmarkItem): string {
  const blocks: string[] = [];
  if (item.summary) {
    blocks.push(`## Summary\n\n${item.summary.trim()}`);
  }
  if (item.notes) {
    blocks.push(`## Notes\n\n${item.notes.trim()}`);
  }
  if (item.highlights) {
    blocks.push(`## Highlights\n\n${item.highlights.trim()}`);
  }
  if (item.body) {
    blocks.push(item.body.trim());
  }
  return blocks.join("\n\n").trim();
}

function buildPromptBody(item: PromptItem): string {
  const blocks: string[] = [];
  if (item.prompt) {
    blocks.push(`## Prompt\n\n${item.prompt.trim()}`);
  }
  if (item.example) {
    blocks.push(`## Example\n\n${item.example.trim()}`);
  }
  if (item.notes) {
    blocks.push(`## Notes\n\n${item.notes.trim()}`);
  }
  if (item.body) {
    blocks.push(item.body.trim());
  }
  return blocks.join("\n\n").trim();
}

export function serializeItem(item: VaultItem): string {
  const { body, ...frontmatter } = item as VaultItem & { body?: string };
  const content = item.type === "bookmark" ? buildBookmarkBody(item as BookmarkItem) : buildPromptBody(item as PromptItem);
  return matter.stringify(content, frontmatter, {
    lineWidth: 120
  });
}
