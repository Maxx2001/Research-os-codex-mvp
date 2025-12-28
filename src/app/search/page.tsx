import Link from "next/link";
import { searchItems } from "@/lib/storage";
import { semanticSearch } from "@/services/ai";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Props {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function SearchPage({ searchParams }: Props) {
  const q = (searchParams.q as string) || "";
  const label = (searchParams.label as string) || undefined;
  const type = (searchParams.type as string) || undefined;

  const keywordResults = q ? searchItems(q, { labels: label ? [label] : undefined, type: type as any }) : [];
  const semanticResults = q ? await semanticSearch(q) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Search across vault</p>
          <h1 className="text-2xl font-semibold">Search</h1>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-4" method="get">
            <Input name="q" placeholder="keywords" defaultValue={q} className="md:col-span-2" />
            <Input name="label" placeholder="Label filter" defaultValue={label} />
            <Input name="type" placeholder="Type (bookmark/prompt)" defaultValue={type} />
            <div className="md:col-span-4 flex gap-2">
              <Button type="submit">Search</Button>
              <Link href="/search" className="text-sm text-muted-foreground hover:underline">
                Reset
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Keyword results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {keywordResults.length === 0 && <p className="text-sm text-muted-foreground">No results yet.</p>}
            {keywordResults.map((r) => (
              <Link
                key={r.id}
                className="block rounded-lg border bg-white p-3 hover:border-primary"
                href={`/${r.type === "bookmark" ? "bookmarks" : "prompts"}/${r.id}`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{r.title}</p>
                  <Badge variant="secondary">{r.type}</Badge>
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">{r.excerpt}</p>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Semantic search (stub)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {semanticResults.length === 0 && <p className="text-sm text-muted-foreground">No semantic results.</p>}
            {semanticResults.map((r) => (
              <div key={r.id} className="rounded-lg border bg-white p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{r.title}</p>
                  <Badge variant="secondary">score {r.score.toFixed(2)}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{r.excerpt}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
