import Link from "next/link";
import { listItems } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ItemList } from "@/components/items/ItemList";

interface Props {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function PromptsPage({ searchParams }: Props) {
  const label = (searchParams.label as string) || undefined;
  const dateFrom = (searchParams.dateFrom as string) || undefined;
  const dateTo = (searchParams.dateTo as string) || undefined;
  const filters = {
    type: "prompt" as const,
    labels: label ? [label] : undefined,
    dateFrom,
    dateTo
  };

  const items = listItems(filters);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Prompt library</p>
          <h1 className="text-2xl font-semibold">Prompts</h1>
        </div>
        <Link href="/prompts/new">
          <Button>New Prompt</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-3" method="get">
            <Input name="label" placeholder="Label" defaultValue={label} />
            <Input type="date" name="dateFrom" defaultValue={dateFrom} />
            <Input type="date" name="dateTo" defaultValue={dateTo} />
            <div className="md:col-span-3 flex gap-3">
              <Button type="submit">Apply</Button>
              <Link href="/prompts" className="text-sm text-muted-foreground hover:underline">
                Reset
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <ItemList items={items} />
    </div>
  );
}
