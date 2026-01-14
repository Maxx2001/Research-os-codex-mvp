import type { BookmarkItem, PromptItem } from "@/lib/types";

type LabelSuggestion = { name: string; score: number };

type SemanticSearchResult = { ids: string[]; scores: number[] };

export async function summarizeBookmark(item: BookmarkItem): Promise<{ summaryBullets: string[] }> {
  return {
    summaryBullets: item.summary
      ? item.summary.split("\n").filter(Boolean)
      : ["This is a placeholder summary for the bookmark.", "Connect a model provider to generate real summaries."]
  };
}

export async function suggestLabels(item: BookmarkItem | PromptItem): Promise<{ labels: LabelSuggestion[] }> {
  const seeds = item.labels || [];
  const extras = ["ai", "ml", "productivity", "research"];
  return {
    labels: [...seeds, ...extras].slice(0, 4).map((name, idx) => ({ name, score: 0.9 - idx * 0.1 }))
  };
}

export async function semanticSearch(query: string): Promise<SemanticSearchResult> {
  return {
    ids: ["demo-1", "demo-2"],
    scores: [0.42, 0.38]
  };
}
