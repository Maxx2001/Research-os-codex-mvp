"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Plus, Search as SearchIcon } from "lucide-react";

export function Topbar() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b bg-white/80 px-4 py-3 backdrop-blur">
      <form onSubmit={submitSearch} className="flex flex-1 items-center gap-2">
        <SearchIcon className="h-4 w-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Global search"
          className="max-w-xl"
        />
      </form>
      <div className="flex items-center gap-2">
        <Button variant="secondary" onClick={() => router.push("/bookmarks/new")}>New Bookmark</Button>
        <Button onClick={() => router.push("/prompts/new")}>New Prompt</Button>
        <Button variant="outline" size="icon" onClick={() => router.refresh()}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
