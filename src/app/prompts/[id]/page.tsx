import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PromptItem } from "@/lib/types";
import { getItemById, updateItem } from "@/lib/vault";
import { PromptPlayground } from "./playground";

interface Props {
  params: { id: string };
}

async function savePrompt(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const title = (formData.get("title") as string) || "Untitled";
  const labels = ((formData.get("labels") as string) || "")
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);
  const vars = ((formData.get("vars") as string) || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  const prompt = (formData.get("prompt") as string) || "";
  const example = (formData.get("example") as string) || "";
  const notes = (formData.get("notes") as string) || "";
  await updateItem(id, { title, labels, vars, prompt, example, notes });
}

export default async function PromptDetailPage({ params }: Props) {
  const item = (await getItemById(params.id)) as PromptItem | null;
  if (!item) {
    return (
      <AppShell>
        <p className="text-sm text-muted-foreground">Prompt not found.</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{item.title}</h1>
          <p className="text-sm text-muted-foreground">Created {item.created}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(item.labels || []).map((label) => (
            <Badge key={label} variant="secondary">
              {label}
            </Badge>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Prompt</CardTitle>
            <CardDescription>Rendered markdown view.</CardDescription>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none">
            {item.prompt ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.prompt}</ReactMarkdown> : <p>No prompt text yet.</p>}
            {item.example && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold">Example</h4>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.example}</ReactMarkdown>
              </div>
            )}
            {item.notes && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold">Notes</h4>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.notes}</ReactMarkdown>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Edit prompt</CardTitle>
            <CardDescription>Update and save to the markdown file.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={savePrompt} className="space-y-3">
              <input type="hidden" name="id" value={item.id} />
              <div className="space-y-1">
                <label className="text-sm font-medium">Title</label>
                <Input name="title" defaultValue={item.title} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Labels</label>
                <Input name="labels" defaultValue={(item.labels || []).join(", ")} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Variables</label>
                <Input name="vars" defaultValue={(item.vars || []).join(", ")} placeholder="user, repo_url" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Prompt</label>
                <Textarea name="prompt" defaultValue={item.prompt} rows={4} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Example</label>
                <Textarea name="example" defaultValue={item.example} rows={3} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Notes</label>
                <Textarea name="notes" defaultValue={item.notes} rows={3} />
              </div>
              <Button type="submit" className="w-full">
                Save changes
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <PromptPlayground template={item.prompt || ""} vars={item.vars || []} />
      </div>
    </AppShell>
  );
}
