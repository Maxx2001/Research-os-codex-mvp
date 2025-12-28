"use client";

import { useState, useTransition } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Select } from "../ui/select";
import { useRouter } from "next/navigation";

export default function NewBookmarkForm() {
  const router = useRouter();
  const [saving, startTransition] = useTransition();
  const [form, setForm] = useState({
    title: "",
    url: "",
    labels: "",
    status: "inbox",
    content: "# Summary\n\n# Notes\n"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "bookmark",
          title: form.title,
          url: form.url,
          labels: form.labels.split(",").map((l) => l.trim()).filter(Boolean),
          status: form.status,
          content: form.content
        })
      });
      const data = await res.json();
      if (data?.id) {
        router.push(`/bookmarks/${data.id}`);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-2">
        <Input required placeholder="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        <Input required placeholder="URL" value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Input placeholder="labels (comma separated)" value={form.labels} onChange={(e) => setForm((f) => ({ ...f, labels: e.target.value }))} />
        <Select
          options={[
            { label: "Inbox", value: "inbox" },
            { label: "Library", value: "library" }
          ]}
          value={form.status}
          onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
        />
      </div>
      <Textarea value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} rows={12} />
      <Button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Create"}
      </Button>
    </form>
  );
}
