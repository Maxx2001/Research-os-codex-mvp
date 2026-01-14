export type ItemType = "bookmark" | "prompt";

export type BookmarkStatus = "inbox" | "library";
export type BookmarkSource = "manual" | "chrome" | string;

export interface BaseFrontmatter {
  id: string;
  type: ItemType;
  title: string;
  labels?: string[];
}

export interface BookmarkFrontmatter extends BaseFrontmatter {
  type: "bookmark";
  url: string;
  added: string;
  status: BookmarkStatus;
  source?: BookmarkSource;
}

export interface PromptFrontmatter extends BaseFrontmatter {
  type: "prompt";
  created: string;
  vars?: string[];
}

export type BookmarkItem = BookmarkFrontmatter & {
  summary?: string;
  notes?: string;
  highlights?: string;
  body?: string;
  path?: string;
};

export type PromptItem = PromptFrontmatter & {
  prompt?: string;
  example?: string;
  notes?: string;
  body?: string;
  path?: string;
};

export type VaultItem = BookmarkItem | PromptItem;

export interface SearchFilters {
  labels?: string[];
  status?: BookmarkStatus;
  type?: ItemType;
  query?: string;
  domain?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ListOptions {
  type: ItemType;
  filters?: SearchFilters;
}

export interface IndexEntry {
  id: string;
  path: string;
  type: ItemType;
  title: string;
  labels?: string[];
  url?: string;
  created?: string;
  added?: string;
}
