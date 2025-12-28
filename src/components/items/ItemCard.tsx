import Link from "next/link";
import { VaultItem } from "@/lib/types";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { ExternalLink, FolderOpen } from "lucide-react";

export function ItemCard({ item }: { item: VaultItem }) {
  const fm = item.frontmatter;
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase text-muted-foreground">{fm.type}</p>
          <h3 className="text-lg font-semibold leading-tight">{fm.title}</h3>
          {fm.type === "bookmark" && (
            <a
              href={(fm as any).url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              {(fm as any).url}
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <Link href={`/${fm.type === "bookmark" ? "bookmarks" : "prompts"}/${fm.id}`}>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4" />
            Open
          </Button>
        </Link>
      </div>
      <p className="line-clamp-2 text-sm text-muted-foreground">{item.content.slice(0, 180)}</p>
      <div className="flex flex-wrap gap-2">
        {(fm.labels || []).map((label) => (
          <Badge key={label} variant="secondary">
            {label}
          </Badge>
        ))}
      </div>
    </div>
  );
}
