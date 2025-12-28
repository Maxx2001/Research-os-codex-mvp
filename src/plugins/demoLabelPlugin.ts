import { updateItem } from "@/lib/storage";
import { VaultItem } from "@/lib/types";
import { PluginDefinition } from "./types";

export const demoLabelPlugin: PluginDefinition = {
  id: "demo-label",
  name: "Inbox Labeler",
  triggers: ["onCreate"],
  async run(item: VaultItem) {
    if (item.frontmatter.type !== "bookmark") return item;
    const labels = new Set(item.frontmatter.labels || []);
    if (item.frontmatter.type === "bookmark" && item.frontmatter.status === "inbox") {
      labels.add("needs-review");
      const updated = updateItem(item.frontmatter.id, {
        labels: Array.from(labels)
      });
      return updated;
    }
    return item;
  }
};
