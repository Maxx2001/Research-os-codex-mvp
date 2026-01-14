"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";

export function Topbar() {
  const router = useRouter();
  const [value, setValue] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(value)}`);
  };

  return (
    <header className="flex w-full items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur">
      <form onSubmit={onSubmit} className="flex flex-1 items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Search portal" className="w-full" />
      </form>
      <div className="flex items-center gap-2">
        <Button asChild variant="secondary" size="sm">
          <Link href="/bookmarks/new">New Bookmark</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/prompts/new" className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> New Prompt
          </Link>
        </Button>
      </div>
    </header>
  );
}
