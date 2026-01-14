import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { listItems } from "@/lib/vault";
import { BookmarkItem, SearchFilters } from "@/lib/types";

interface Props {
  searchParams: Record<string, string | string[] | undefined>;
}

export const dynamic = "force-dynamic";

function parseFilters(searchParams: Props["searchParams"]): SearchFilters {
  const labelsParam = searchParams.labels;
  const labels = typeof labelsParam === "string" ? labelsParam.split(",").filter(Boolean) : [];
  const status = (searchParams.status as BookmarkItem["status"]) || undefined;
  const domain = (searchParams.domain as string) || undefined;
  const query = (searchParams.q as string) || undefined;
  return { labels, status, domain, query, type: "bookmark" };
}

export default async function BookmarksPage({ searchParams }: Props) {
  const filters = parseFilters(searchParams);
  const items = (await listItems({ type: "bookmark", filters })) as BookmarkItem[];

  return (
    <AppShell>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bookmarks</h1>
          <p className="text-sm text-muted-foreground">Filter by labels, status, domain.</p>
        </div>
        <Button asChild>
          <Link href="/bookmarks/new">New Bookmark</Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Search locally across bookmark metadata.</CardDescription>
        </CardHeader>
        <CardContent>
          <form method="get" className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Input name="q" defaultValue={filters.query} placeholder="Keyword" />
            <Input name="labels" defaultValue={filters.labels?.join(",") || ""} placeholder="Labels (csv)" />
            <Input name="domain" defaultValue={filters.domain} placeholder="Domain" />
            <Input name="status" defaultValue={filters.status} placeholder="Status inbox|library" />
            <div className="md:col-span-4 flex gap-2">
              <Button type="submit">Apply</Button>
              <Button variant="secondary" type="reset" asChild>
                <Link href="/bookmarks">Reset</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {items.map((item) => (
          <Card key={item.id} className="border-muted">
            <CardHeader className="space-y-2">
              <CardTitle className="flex items-center justify-between text-lg font-semibold">
                <Link href={`/bookmarks/${item.id}`} className="hover:underline">
                  {item.title}
                </Link>
                <Badge variant="outline">{item.status}</Badge>
              </CardTitle>
              <CardDescription>{item.url}</CardDescription>
              <div className="flex flex-wrap gap-1">
                {(item.labels || []).map((label) => (
                  <Badge key={label} variant="secondary">
                    {label}
                  </Badge>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              {item.summary ? <p>{item.summary}</p> : <p>No summary yet.</p>}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Added {item.added}</span>
                <Link href={`/bookmarks/${item.id}`} className="text-primary hover:underline">
                  View
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
        {!items.length && <p className="text-sm text-muted-foreground">No bookmarks match the filters.</p>}
      </div>
    </AppShell>
  );
}
