import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { listItems } from "@/lib/vault";
import { PromptItem, SearchFilters } from "@/lib/types";

interface Props {
  searchParams: Record<string, string | string[] | undefined>;
}

export const dynamic = "force-dynamic";

function parseFilters(searchParams: Props["searchParams"]): SearchFilters {
  const labelsParam = searchParams.labels;
  const labels = typeof labelsParam === "string" ? labelsParam.split(",").filter(Boolean) : [];
  const query = (searchParams.q as string) || undefined;
  return { labels, query, type: "prompt" };
}

export default async function PromptsPage({ searchParams }: Props) {
  const filters = parseFilters(searchParams);
  const items = (await listItems({ type: "prompt", filters })) as PromptItem[];
  return (
    <AppShell>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Prompt Library</h1>
          <p className="text-sm text-muted-foreground">Save reusable prompts with variables and examples.</p>
        </div>
        <Button asChild>
          <Link href="/prompts/new">New Prompt</Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter by labels or keyword.</CardDescription>
        </CardHeader>
        <CardContent>
          <form method="get" className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input name="q" defaultValue={filters.query} placeholder="Keyword" />
            <Input name="labels" defaultValue={filters.labels?.join(",")} placeholder="Labels (csv)" />
            <div className="flex items-center gap-2">
              <Button type="submit">Apply</Button>
              <Button variant="secondary" type="reset" asChild>
                <Link href="/prompts">Reset</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {items.map((item) => (
          <Card key={item.id}>
            <CardHeader className="space-y-2">
              <CardTitle>
                <Link href={`/prompts/${item.id}`} className="hover:underline">
                  {item.title}
                </Link>
              </CardTitle>
              <CardDescription>Created {item.created}</CardDescription>
              <div className="flex flex-wrap gap-1">
                {(item.labels || []).map((label) => (
                  <Badge key={label} variant="secondary">
                    {label}
                  </Badge>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              {item.prompt ? <p>{item.prompt.slice(0, 180)}...</p> : <p>No prompt content yet.</p>}
              <Link href={`/prompts/${item.id}`} className="text-primary hover:underline">
                Open
              </Link>
            </CardContent>
          </Card>
        ))}
        {!items.length && <p className="text-sm text-muted-foreground">No prompts match the filters.</p>}
      </div>
    </AppShell>
  );
}
