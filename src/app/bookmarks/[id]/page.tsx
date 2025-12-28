import Link from "next/link";
import { loadItem } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { BookmarkEditor } from "@/components/items/BookmarkEditor";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import { MarkdownView } from "@/components/items/MarkdownView";

interface Props {
  params: { id: string };
}

export default function BookmarkDetailPage({ params }: Props) {
  const item = loadItem(params.id);
  const fm = item.frontmatter as any;
  if (!item) return <p>Not found</p>;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Bookmark</p>
          <h1 className="text-2xl font-semibold">{fm.title}</h1>
          <div className="mt-1 flex flex-wrap gap-2">
            {(fm.labels || []).map((label: string) => (
              <Badge key={label} variant="secondary">
                {label}
              </Badge>
            ))}
          </div>
        </div>
        <Link href={fm.url} target="_blank" className="inline-flex items-center gap-2 text-primary hover:underline">
          Open URL
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <BookmarkEditor id={fm.id} title={fm.title} url={fm.url} labels={fm.labels || []} status={fm.status} content={item.content} />

      <div className="rounded-lg bg-white p-4 shadow-sm">
        <MarkdownView content={item.content} />
      </div>

      <Button asChild variant="outline">
        <Link href="/bookmarks">Back to list</Link>
      </Button>
    </div>
  );
}
