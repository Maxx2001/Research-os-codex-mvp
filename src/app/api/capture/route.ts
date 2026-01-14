import { NextResponse } from "next/server";
import { createItem } from "@/lib/vault";

export async function POST(req: Request) {
  const body = await req.json();
  const { url, title, selection, note, labels } = body;
  const item = await createItem("bookmark", {
    title: title || url || "Captured bookmark",
    url: url || "",
    summary: selection,
    notes: note,
    labels: labels || [],
    status: "inbox",
    source: "chrome"
  });
  return NextResponse.json(item);
}
