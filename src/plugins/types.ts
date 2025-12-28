import { VaultItem } from "@/lib/types";

export type PluginTrigger = "onCreate" | "onUpdate" | "nightly";

export interface PluginDefinition {
  id: string;
  name: string;
  triggers: PluginTrigger[];
  run: (item: VaultItem) => Promise<VaultItem> | VaultItem;
}
