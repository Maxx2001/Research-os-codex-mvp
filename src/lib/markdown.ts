import matter from "gray-matter";
import fs from "fs";
import { Frontmatter, VaultItem } from "./types";

export function parseMarkdownFile<T extends Frontmatter = Frontmatter>(filePath: string): VaultItem<T> {
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = matter(raw);
  return {
    frontmatter: parsed.data as T,
    content: parsed.content.trim(),
    path: filePath
  };
}

export function serializeMarkdown(frontmatter: Frontmatter, content: string) {
  return matter.stringify(content.trim() + "\n", frontmatter);
}
