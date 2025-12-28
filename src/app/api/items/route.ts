import { NextResponse } from "next/server";
import { createItem, listItems } from "@/lib/storage";
import { runPlugins } from "@/plugins";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || undefined;
  const status = searchParams.get("status") || undefined;
  const label = searchParams.get("label") || undefined;
  const items = listItems({
    type: type as any,
    status: status as any,
    labels: label ? [label] : undefined
  });
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const item = createItem(body.type, body);
    await runPlugins("onCreate", item);
    return NextResponse.json({ id: item.frontmatter.id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
