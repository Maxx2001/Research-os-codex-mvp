import { VaultItem } from "@/lib/types";
import { ItemCard } from "./ItemCard";

export function ItemList({ items }: { items: VaultItem[] }) {
  if (!items.length) {
    return <p className="text-sm text-muted-foreground">No items yet.</p>;
  }
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <ItemCard key={item.frontmatter.id} item={item} />
      ))}
    </div>
  );
}
