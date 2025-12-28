import Link from "next/link";
import { listItems } from "@/lib/storage";
import { ItemList } from "@/components/items/ItemList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ItemStatus } from "@/lib/types";

interface Props {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function BookmarksPage({ searchParams }: Props) {
  const status = (searchParams.status as ItemStatus) || undefined;
  const label = (searchParams.label as string) || undefined;
  const domain = (searchParams.domain as string) || undefined;
  const dateFrom = (searchParams.dateFrom as string) || undefined;
  const dateTo = (searchParams.dateTo as string) || undefined;
  const filters = {
    type: "bookmark" as const,
    status,
    labels: label ? [label] : undefined,
    domain,
    dateFrom,
    dateTo
  };

  const items = listItems(filters);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Links, papers, repos</p>
          <h1 className="text-2xl font-semibold">Bookmarks</h1>
        </div>
        <Link href="/bookmarks/new">
          <Button>New Bookmark</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-4" method="get">
            <Input name="domain" placeholder="Domain" defaultValue={domain} />
            <Input name="label" placeholder="Label" defaultValue={label} />
            <Select
              name="status"
              defaultValue={status || ""}
              options={[
                { label: "Status", value: "" },
                { label: "Inbox", value: "inbox" },
                { label: "Library", value: "library" }
              ]}
            />
            <div className="flex gap-2">
              <Input type="date" name="dateFrom" defaultValue={dateFrom} className="flex-1" />
              <Input type="date" name="dateTo" defaultValue={dateTo} className="flex-1" />
            </div>
            <div className="flex gap-2 md:col-span-4">
              <Button type="submit">Apply</Button>
              <Link href="/bookmarks" className="ml-2 text-sm text-muted-foreground hover:underline">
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
