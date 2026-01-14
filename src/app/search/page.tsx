import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SearchFilters, VaultItem } from "@/lib/types";
import { searchItems } from "@/lib/vault";
import { semanticSearch } from "@/services/ai";

interface Props {
  searchParams: Record<string, string | string[] | undefined>;
}

export const dynamic = "force-dynamic";

function parseFilters(searchParams: Props["searchParams"]): SearchFilters {
  const labelsParam = searchParams.labels;
  const labels = typeof labelsParam === "string" ? labelsParam.split(",").filter(Boolean) : [];
  const type = (searchParams.type as VaultItem["type"]) || undefined;
  const query = (searchParams.q as string) || "";
  return { labels, type, query };
}

export default async function SearchPage({ searchParams }: Props) {
  const filters = parseFilters(searchParams);
  const results = filters.query ? await searchItems(filters.query, filters) : [];
  const semantic = filters.query ? await semanticSearch(filters.query) : { ids: [], scores: [] };

  const grouped = results.reduce<Record<string, VaultItem[]>>((acc, item) => {
    acc[item.type] = acc[item.type] || [];
    acc[item.type].push(item);
    return acc;
  }, {});

  return (
    <AppShell>
      <div className="mb-4 space-y-2">
        <h1 className="text-2xl font-bold">Search</h1>
        <p className="text-sm text-muted-foreground">Keyword search across bookmarks and prompts. Semantic search is stubbed.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Query</CardTitle>
          <CardDescription>Use keywords, label filters, or type filters.</CardDescription>
        </CardHeader>
        <CardContent>
          <form method="get" className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Input name="q" defaultValue={filters.query} placeholder="Search text" />
            <Input name="labels" defaultValue={filters.labels?.join(",")} placeholder="Labels" />
            <Input name="type" defaultValue={filters.type} placeholder="Type bookmark|prompt" />
            <button type="submit" className="hidden" aria-hidden />
          </form>
        </CardContent>
      </Card>

      {filters.query && (
        <div className="mt-6 space-y-6">
          {Object.entries(grouped).map(([type, items]) => (
            <Card key={type}>
              <CardHeader>
                <CardTitle className="capitalize">{type}</CardTitle>
                <CardDescription>{items.length} result(s)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="rounded-md border p-3">
                    <div className="flex items-center justify-between">
                      <Link href={`/${item.type === "bookmark" ? "bookmarks" : "prompts"}/${item.id}`} className="font-semibold hover:underline">
                        {item.title}
                      </Link>
                      <div className="flex flex-wrap gap-1">
                        {(item.labels || []).map((label) => (
                          <Badge key={label} variant="outline">
                            {label}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {item.type === "bookmark" && (
                      <p className="text-xs text-muted-foreground">{(item as any).url}</p>
                    )}
                    {item.type === "prompt" && (
                      <p className="text-xs text-muted-foreground">Vars: {(item as any).vars?.join(", ") || "none"}</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
          {!results.length && <p className="text-sm text-muted-foreground">No results for that query.</p>}
          <Card>
            <CardHeader>
              <CardTitle>Semantic search (stub)</CardTitle>
              <CardDescription>Connect embeddings to replace this stub.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Would return ids: {semantic.ids.join(", ") || "(none)"}</p>
              <p>Scores: {semantic.scores.join(", ") || "-"}</p>
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
