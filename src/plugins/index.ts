import type { BookmarkItem, PromptItem } from "@/lib/types";

export interface PluginContext {
  trigger: "onCreate" | "onUpdate" | "nightly";
}

export interface PluginAction {
  type: "updateLabels" | "updateSummary";
  labels?: string[];
  summaryBullets?: string[];
}

export interface PluginDefinition {
  id: string;
  name: string;
  triggers: PluginContext["trigger"][];
  run: (item: BookmarkItem | PromptItem, context: PluginContext) => Promise<PluginAction[]>;
}

const demoInboxLabel: PluginDefinition = {
  id: "demo-inbox-label",
  name: "Demo Inbox Label",
  triggers: ["onCreate"],
  async run(item) {
    if (item.type === "bookmark" && item.status === "inbox") {
      const labels = Array.from(new Set([...(item.labels || []), "triage"]));
      return [
        {
          type: "updateLabels",
          labels
        }
      ];
    }
    return [];
  }
};

export const plugins: PluginDefinition[] = [demoInboxLabel];

export async function runPlugins(item: BookmarkItem | PromptItem, context: PluginContext) {
  const actions: PluginAction[] = [];
  for (const plugin of plugins) {
    if (!plugin.triggers.includes(context.trigger)) continue;
    const result = await plugin.run(item, context);
    actions.push(...result);
  }
  return actions;
}
