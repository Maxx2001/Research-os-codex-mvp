import fs from "fs";
import path from "path";
import { ItemType } from "./types";
import { nanoid } from "./nanoid";

const DEFAULT_VAULT = path.join(process.cwd(), "vault");

export function getVaultPath() {
  return process.env.VAULT_PATH || DEFAULT_VAULT;
}

export function ensureVaultFolders() {
  const vault = getVaultPath();
  const folders = ["inbox", "bookmarks", "prompts", "projects", "templates", "prompt_versions"];
  if (!fs.existsSync(vault)) {
    fs.mkdirSync(vault, { recursive: true });
  }
  folders.forEach((folder) => {
    const target = path.join(vault, folder);
    if (!fs.existsSync(target)) {
      fs.mkdirSync(target, { recursive: true });
    }
  });
}

export function folderForType(type: ItemType, status?: string) {
  if (type === "bookmark" && status === "inbox") return "inbox";
  return type === "bookmark" ? "bookmarks" : "prompts";
}

export function slugifyTitle(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60);
}

export function buildFilename(title: string, type: ItemType) {
  const today = new Date();
  const stamp = today.toISOString().split("T")[0];
  const slug = slugifyTitle(title || type);
  const id = nanoid(6);
  return `${stamp}__${slug || type}__${id}.md`;
}

export function resolveVaultPath(type: ItemType, status?: string, filename?: string) {
  const vault = getVaultPath();
  const folder = folderForType(type, status);
  return path.join(vault, folder, filename || "");
}

export function writeFileSafe(filePath: string, content: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, "utf-8");
}

export function listMarkdownFiles(dir: string) {
  if (!fs.existsSync(dir)) return [] as string[];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => path.join(dir, file));
}

export function listAllMarkdownFiles() {
  const vault = getVaultPath();
  const folders = ["inbox", "bookmarks", "prompts"];
  return folders.flatMap((folder) => listMarkdownFiles(path.join(vault, folder)));
}

export function moveFile(oldPath: string, newPath: string) {
  const dir = path.dirname(newPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.renameSync(oldPath, newPath);
}
