import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BookmarkItem } from "@/lib/types";
import { getItemById, updateItem } from "@/lib/vault";

interface Props {
  params: { id: string };
}

async function saveBookmark(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const title = (formData.get("title") as string) || "Untitled";
  const url = (formData.get("url") as string) || "";
  const status = (formData.get("status") as BookmarkItem["status"] | null) || "inbox";
  const labels = ((formData.get("labels") as string) || "")
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);
  const summary = (formData.get("summary") as string) || "";
  const notes = (formData.get("notes") as string) || "";
  const highlights = (formData.get("highlights") as string) || "";
  await updateItem(id, { title, labels, status, url, summary, notes, highlights });
}

export default async function BookmarkDetail({ params }: Props) {
  const item = (await getItemById(params.id)) as BookmarkItem | null;
  if (!item) {
    return (
      <AppShell>
        <p className="text-sm text-muted-foreground">Bookmark not found.</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{item.title}</h1>
          <p className="text-sm text-muted-foreground">Added {item.added}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="secondary">
            <Link href={item.url} target="_blank" rel="noreferrer">
              Open URL
            </Link>
          </Button>
          <Badge variant="outline">{item.status}</Badge>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Content</CardTitle>
            <CardDescription>Rendered markdown with notes, highlights, summary.</CardDescription>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none">
            {item.body ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.body}</ReactMarkdown> : <p>No content yet.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Edit metadata</CardTitle>
            <CardDescription>Updates are written back to the markdown file.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={saveBookmark} className="space-y-3">
              <input type="hidden" name="id" value={item.id} />
              <div className="space-y-1">
                <label className="text-sm font-medium">Title</label>
                <Input name="title" defaultValue={item.title} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">URL</label>
                <Input name="url" defaultValue={item.url} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Status</label>
                <Input name="status" defaultValue={item.status} placeholder="inbox | library" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Labels</label>
                <Input name="labels" defaultValue={(item.labels || []).join(", ")} placeholder="comma separated" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Summary</label>
                <Textarea name="summary" defaultValue={item.summary} rows={3} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Notes</label>
                <Textarea name="notes" defaultValue={item.notes} rows={3} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Highlights</label>
                <Textarea name="highlights" defaultValue={item.highlights} rows={3} />
              </div>
              <Button type="submit" className="w-full">
                Save changes
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
