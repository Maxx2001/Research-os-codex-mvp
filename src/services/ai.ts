import { SearchResult } from "@/lib/types";
import { detectVariables } from "@/lib/variables";

export async function summarizeBookmark() {
  return {
    summaryBullets: ["Mock summary bullet 1", "Mock summary bullet 2"]
  };
}

export async function suggestLabels() {
  return {
    labels: [
      { name: "ai", score: 0.42 },
      { name: "research", score: 0.33 }
    ]
  };
}

export async function semanticSearch(query: string): Promise<SearchResult[]> {
  // Placeholder for future embeddings
  return [
    {
      id: "demo",
      type: "bookmark",
      title: `Semantic match for ${query}`,
      labels: ["semantic"],
      excerpt: "This is a placeholder semantic result.",
      score: 0.8
    }
  ];
}

export function renderPromptTemplate(body: string, values: Record<string, string>) {
  let rendered = body;
  Object.entries(values).forEach(([key, value]) => {
    const pattern = new RegExp(`\\{\\{${key}\\}\\}`, "g");
    rendered = rendered.replace(pattern, value);
  });
  return rendered;
}

export function mergeDetectedVariables(body: string, explicit?: string[]) {
  const detected = detectVariables(body);
  return Array.from(new Set([...(explicit || []), ...detected]));
}
