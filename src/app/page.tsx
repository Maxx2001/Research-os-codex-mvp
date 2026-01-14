import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listItems, moveItem } from "@/lib/vault";
import { BookmarkItem } from "@/lib/types";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getInbox(): Promise<BookmarkItem[]> {
  return (await listItems({ type: "bookmark", filters: { status: "inbox" } })) as BookmarkItem[];
}

async function getRecent(): Promise<BookmarkItem[]> {
  const items = (await listItems({ type: "bookmark", filters: {} })) as BookmarkItem[];
  return items.sort((a, b) => (a.added < b.added ? 1 : -1)).slice(0, 5);
}

async function moveToLibrary(id: string) {
  "use server";
  await moveItem(id, "library");
}

export default async function HomePage() {
  const [inbox, recent] = await Promise.all([getInbox(), getRecent()]);

  return (
    <AppShell>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>Inbox</CardTitle>
              <CardDescription>Bookmarks waiting for triage</CardDescription>
            </div>
            <Badge variant="secondary">{inbox.length} items</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {inbox.map((item) => (
              <div key={item.id} className="flex items-start justify-between rounded-md border p-3">
                <div className="space-y-1">
                  <Link href={`/bookmarks/${item.id}`} className="text-sm font-semibold hover:underline">
                    {item.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">{item.url}</p>
                  <div className="flex flex-wrap gap-1">
                    {(item.labels || []).map((label) => (
                      <Badge key={label} variant="outline">
                        {label}
                      </Badge>
                    ))}
                  </div>
                </div>
                <form action={moveToLibrary.bind(null, item.id)}>
                  <Button size="sm" variant="secondary">
                    Move to library
                  </Button>
                </form>
              </div>
            ))}
            {!inbox.length && <p className="text-sm text-muted-foreground">No inbox items.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recently added</CardTitle>
            <CardDescription>Latest bookmarks this week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recent.map((item) => (
              <div key={item.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between">
                  <Link href={`/bookmarks/${item.id}`} className="font-medium hover:underline">
                    {item.title}
                  </Link>
                  <Badge variant="outline">{item.added}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{item.url}</p>
              </div>
            ))}
            {!recent.length && <p className="text-sm text-muted-foreground">No recent items.</p>}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
