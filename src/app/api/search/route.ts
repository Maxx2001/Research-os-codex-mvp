import { NextResponse } from "next/server";
import { searchItems } from "@/lib/storage";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const label = searchParams.get("label") || undefined;
  const type = searchParams.get("type") || undefined;
  const results = searchItems(q, { labels: label ? [label] : undefined, type: type as any });
  return NextResponse.json(results);
}
