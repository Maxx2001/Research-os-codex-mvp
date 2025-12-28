import { listItems } from "@/lib/storage";
import { ItemList } from "@/components/items/ItemList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function HomePage() {
  const inbox = listItems({ status: "inbox" });
  const recent = listItems().slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Personal Research Portal</p>
          <h1 className="text-2xl font-semibold">Inbox & Recently added</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/bookmarks/new">
            <Button>New Bookmark</Button>
          </Link>
          <Link href="/prompts/new">
            <Button variant="secondary">New Prompt</Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inbox</CardTitle>
        </CardHeader>
        <CardContent>
          <ItemList items={inbox} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recently added</CardTitle>
        </CardHeader>
        <CardContent>
          <ItemList items={recent} />
        </CardContent>
      </Card>
    </div>
  );
}
