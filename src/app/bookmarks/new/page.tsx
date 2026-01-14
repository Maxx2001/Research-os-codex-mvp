import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createItem } from "@/lib/vault";
import { redirect } from "next/navigation";

async function create(formData: FormData) {
  "use server";
  const title = (formData.get("title") as string) || "Untitled";
  const url = (formData.get("url") as string) || "";
  const labels = ((formData.get("labels") as string) || "")
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);
  const summary = (formData.get("summary") as string) || "";
  const item = await createItem("bookmark", { title, url, labels, summary, status: "inbox" });
  redirect(`/bookmarks/${item.id}`);
}

export default function NewBookmarkPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>New bookmark</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={create} className="space-y-3">
              <div className="space-y-1">
                <label className="text-sm font-medium">Title</label>
                <Input name="title" placeholder="Paper or article title" required />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">URL</label>
                <Input name="url" type="url" placeholder="https://" required />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Labels</label>
                <Input name="labels" placeholder="rag, research" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Summary</label>
                <Textarea name="summary" rows={4} />
              </div>
              <Button type="submit">Create</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
