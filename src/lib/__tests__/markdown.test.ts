import { describe, expect, it } from "vitest";
import { serializeMarkdown, parseMarkdownFile } from "../markdown";
import { writeFileSync, unlinkSync } from "fs";
import path from "path";

const tempFile = path.join(process.cwd(), "tmp-test.md");

describe("markdown helpers", () => {
  it("roundtrips frontmatter and content", () => {
    const fm = { type: "bookmark", id: "x", title: "Hello", url: "https://a.com", added: "2024-01-01", status: "inbox", labels: [] } as any;
    const content = "# Summary\nHello";
    const md = serializeMarkdown(fm, content);
    writeFileSync(tempFile, md, "utf-8");
    const parsed = parseMarkdownFile(tempFile);
    unlinkSync(tempFile);
    expect(parsed.frontmatter.title).toBe("Hello");
    expect(parsed.content).toContain("Summary");
  });
});
