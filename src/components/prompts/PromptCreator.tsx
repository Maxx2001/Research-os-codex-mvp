"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Badge } from "../ui/badge";

export default function PromptCreator() {
  const router = useRouter();
  const [saving, startTransition] = useTransition();
  const [form, setForm] = useState({
    title: "",
    labels: "",
    vars: "goal, repo_url",
    content: "# Prompt\n\nDescribe the repository at {{repo_url}} focusing on {{goal}}.\n\n# Notes\n"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "prompt",
          title: form.title,
          labels: form.labels.split(",").map((l) => l.trim()).filter(Boolean),
          vars: form.vars.split(",").map((v) => v.trim()).filter(Boolean),
          content: form.content
        })
      });
      const data = await res.json();
      if (data?.id) router.push(`/prompts/${data.id}`);
    });
  };

  const variables = form.vars
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
      <Input required placeholder="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
      <Input placeholder="labels (comma separated)" value={form.labels} onChange={(e) => setForm((f) => ({ ...f, labels: e.target.value }))} />
      <Input placeholder="vars (comma separated)" value={form.vars} onChange={(e) => setForm((f) => ({ ...f, vars: e.target.value }))} />
      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        {variables.map((v) => (
          <Badge key={v} variant="secondary">
            {v}
          </Badge>
        ))}
      </div>
      <Textarea value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} rows={12} />
      <Button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Create"}
      </Button>
    </form>
  );
}
