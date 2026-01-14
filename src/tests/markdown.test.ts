import { describe, expect, it } from "vitest";
import { parseMarkdownFile, serializeItem } from "@/lib/markdown";
import { BookmarkItem, PromptItem } from "@/lib/types";

const bookmarkMd = `---
type: bookmark
id: test-id
url: "https://example.com"
title: "Test"
added: "2025-01-01"
labels:
  - a
status: inbox
source: manual
---

## Summary

Hello world
`;

describe("markdown parsing", () => {
  it("parses frontmatter and sections", () => {
    const parsed = parseMarkdownFile<BookmarkItem>(bookmarkMd);
    expect(parsed.frontmatter.title).toBe("Test");
    expect(parsed.sections.summary).toContain("Hello");
  });

  it("serializes bookmark sections", () => {
    const item: BookmarkItem = {
      type: "bookmark",
      id: "1",
      title: "Hello",
      url: "https://example.com",
      added: "2025-01-01",
      labels: ["demo"],
      status: "inbox",
      summary: "Body"
    };
    const output = serializeItem(item);
    expect(output).toContain("type: bookmark");
    expect(output).toContain("## Summary");
  });

  it("serializes prompt sections", () => {
    const item: PromptItem = {
      type: "prompt",
      id: "2",
      title: "Prompt",
      created: "2025-01-02",
      labels: ["rag"],
      vars: ["repo"],
      prompt: "Use {{repo}}"
    };
    const output = serializeItem(item);
    expect(output).toContain("Prompt");
    expect(output).toContain("Use {{repo}}");
  });
});
