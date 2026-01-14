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
  const item = await createItem("prompt", { title, labels, vars, prompt, example });
  redirect(`/prompts/${item.id}`);
}

export default function NewPromptPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>New prompt</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={create} className="space-y-3">
              <div className="space-y-1">
                <label className="text-sm font-medium">Title</label>
                <Input name="title" required />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Labels</label>
                <Input name="labels" placeholder="generation, evaluation" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Variables</label>
                <Input name="vars" placeholder="user, repo_url" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Prompt</label>
                <Textarea name="prompt" rows={4} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Example</label>
                <Textarea name="example" rows={3} />
              </div>
              <Button type="submit">Create</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
