"use client";

import { useState, useTransition } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Select } from "../ui/select";
import { Badge } from "../ui/badge";

interface Props {
  id: string;
  title: string;
  url: string;
  labels: string[];
  status: string;
  content: string;
}

export function BookmarkEditor({ id, title, url, labels, status, content }: Props) {
  const [state, setState] = useState({ title, url, labels: labels.join(", "), status, content });
  const [saving, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await fetch(`/api/items/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: state.title,
          url: state.url,
          status: state.status,
          labels: state.labels
            .split(",")
            .map((l) => l.trim())
            .filter(Boolean),
          content: state.content
        })
      });
      setMessage(res.ok ? "Saved" : "Save failed");
    });
  };

  const moveToLibrary = () => {
    startTransition(async () => {
      const res = await fetch(`/api/items/${id}/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "library" })
      });
      setMessage(res.ok ? "Moved to library" : "Move failed");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <Input
          value={state.title}
          onChange={(e) => setState((s) => ({ ...s, title: e.target.value }))}
          placeholder="Title"
        />
        <Input value={state.url} onChange={(e) => setState((s) => ({ ...s, url: e.target.value }))} placeholder="URL" />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Input
          value={state.labels}
          onChange={(e) => setState((s) => ({ ...s, labels: e.target.value }))}
          placeholder="labels separated by comma"
        />
        <Select
          name="status"
          defaultValue={state.status}
          onChange={(e) => setState((s) => ({ ...s, status: e.target.value }))}
          options={[
            { label: "Inbox", value: "inbox" },
            { label: "Library", value: "library" }
          ]}
        />
        <Button type="button" variant="secondary" onClick={moveToLibrary}>
          Move to library
        </Button>
      </div>
      <Textarea
        value={state.content}
        onChange={(e) => setState((s) => ({ ...s, content: e.target.value }))}
        placeholder="Notes, summary, highlights..."
        rows={10}
      />
      <div className="flex items-center gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </Button>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {(state.labels
            .split(",")
            .map((l) => l.trim())
            .filter(Boolean) || []).map((label) => (
            <Badge key={label} variant="secondary">
              {label}
            </Badge>
          ))}
        </div>
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
      </div>
    </form>
  );
}
