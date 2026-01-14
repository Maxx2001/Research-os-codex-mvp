import { NextResponse } from "next/server";
import { createItem, listItems } from "@/lib/vault";
import { ItemType } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = (searchParams.get("type") as ItemType) || "bookmark";
  const filters = Object.fromEntries(searchParams.entries());
  const items = await listItems({ type, filters });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { type, payload } = body;
  if (!type) return NextResponse.json({ error: "type required" }, { status: 400 });
  const item = await createItem(type, payload);
  return NextResponse.json(item);
}
