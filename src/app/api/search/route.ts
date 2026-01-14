import { NextResponse } from "next/server";
import { searchItems } from "@/lib/vault";

export async function POST(req: Request) {
  const body = await req.json();
  const { query, filters } = body;
  if (!query) return NextResponse.json({ error: "query required" }, { status: 400 });
  const results = await searchItems(query, filters);
  return NextResponse.json(results);
}
