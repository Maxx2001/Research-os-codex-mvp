import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DEFAULT_VAULT_PATH } from "@/lib/utils";
import { loadIndex, rebuildIndex } from "@/lib/vault";

async function refreshIndex() {
  "use server";
  await rebuildIndex();
}

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const index = await loadIndex();
  const bookmarkCount = index.filter((i) => i.type === "bookmark").length;
  const promptCount = index.filter((i) => i.type === "prompt").length;
  const labels = new Set(index.flatMap((i) => i.labels || []));

  return (
    <AppShell>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Settings</h1>
        <Card>
          <CardHeader>
            <CardTitle>Vault</CardTitle>
            <CardDescription>Configure where markdown files live.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>VAULT_PATH: {DEFAULT_VAULT_PATH}</p>
            <p>Bookmarks: {bookmarkCount}</p>
            <p>Prompts: {promptCount}</p>
            <p>Labels: {Array.from(labels).join(", ") || "none"}</p>
            <form action={refreshIndex}>
              <button type="submit" className="text-primary underline">
                Rebuild index
              </button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
