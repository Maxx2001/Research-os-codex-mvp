export type ItemType = "bookmark" | "prompt";

export type ItemStatus = "inbox" | "library";

export interface BaseFrontmatter {
  type: ItemType;
  id: string;
  title: string;
  labels?: string[];
}

export interface BookmarkFrontmatter extends BaseFrontmatter {
  type: "bookmark";
  url: string;
  added: string;
  status: ItemStatus;
  source?: "manual" | "chrome";
}

export interface PromptFrontmatter extends BaseFrontmatter {
  type: "prompt";
  created: string;
  vars?: string[];
}

export type Frontmatter = BookmarkFrontmatter | PromptFrontmatter;

export interface VaultItem<T extends Frontmatter = Frontmatter> {
  frontmatter: T;
  content: string;
  path: string;
}

export interface ListFilters {
  type?: ItemType;
  labels?: string[];
  status?: ItemStatus;
  domain?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface SearchResult {
  id: string;
  type: ItemType;
  title: string;
  excerpt: string;
  labels: string[];
  score: number;
}
