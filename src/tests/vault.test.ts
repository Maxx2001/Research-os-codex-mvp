import { describe, expect, it } from "vitest";
import { createItem, getItemById, rebuildIndex } from "@/lib/vault";

describe("vault ops", () => {
  it("creates and retrieves a bookmark", async () => {
    const created = await createItem("bookmark", { title: "Unit Test", url: "https://example.com" });
    await rebuildIndex();
    const fetched = await getItemById(created.id);
    expect(fetched?.title).toBe("Unit Test");
  });
});
