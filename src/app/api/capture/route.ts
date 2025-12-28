import { NextResponse } from "next/server";
import { createItem } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const item = createItem("bookmark", {
      title: body.title || body.url,
      url: body.url,
      labels: body.labels || [],
      status: "inbox",
      content: `# Summary\n${body.note || ""}\n\n# Highlights\n${body.selection || ""}`,
      source: "chrome"
    } as any);
    return NextResponse.json({ id: item.frontmatter.id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
