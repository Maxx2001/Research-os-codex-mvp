import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStats } from "@/lib/storage";
import { getVaultPath } from "@/lib/vault";
import { listPlugins } from "@/plugins";

export default function SettingsPage() {
  const stats = getStats();
  const plugins = listPlugins();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Configuration</p>
        <h1 className="text-2xl font-semibold">Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vault</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <span className="font-medium">Path:</span> {getVaultPath()}
          </p>
          <p>
            <span className="font-medium">Bookmarks:</span> {stats.bookmarks}
          </p>
          <p>
            <span className="font-medium">Prompts:</span> {stats.prompts}
          </p>
          <p>
            <span className="font-medium">Labels:</span> {stats.labels.join(", ") || "None"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plugins</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {plugins.map((plugin) => (
            <div key={plugin.id} className="rounded-md border bg-white p-3">
              <p className="font-semibold">{plugin.name}</p>
              <p className="text-xs text-muted-foreground">Triggers: {plugin.triggers.join(", ")}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
