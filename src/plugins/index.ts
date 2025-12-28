import { VaultItem } from "@/lib/types";
import { demoLabelPlugin } from "./demoLabelPlugin";
import { PluginDefinition, PluginTrigger } from "./types";

const plugins: PluginDefinition[] = [demoLabelPlugin];

export async function runPlugins(trigger: PluginTrigger, item: VaultItem) {
  let current = item;
  for (const plugin of plugins) {
    if (plugin.triggers.includes(trigger)) {
      current = await plugin.run(current);
    }
  }
  return current;
}

export function listPlugins() {
  return plugins.map((p) => ({ id: p.id, name: p.name, triggers: p.triggers }));
}
