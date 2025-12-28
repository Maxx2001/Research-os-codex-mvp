import { loadItem } from "@/lib/storage";
import { PromptPlayground } from "@/components/prompts/PromptPlayground";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Props {
  params: { id: string };
}

export default function PromptDetailPage({ params }: Props) {
  const item = loadItem(params.id);
  const fm = item.frontmatter as any;
  const labels = fm.labels || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Prompt</p>
          <h1 className="text-2xl font-semibold">{fm.title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {labels.map((label: string) => (
              <Badge key={label} variant="secondary">
                {label}
              </Badge>
            ))}
          </div>
        </div>
        <Button asChild variant="outline">
          <Link href="/prompts">Back</Link>
        </Button>
      </div>

      <PromptPlayground item={item} />
    </div>
  );
}
