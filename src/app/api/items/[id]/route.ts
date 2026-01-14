import { NextResponse } from "next/server";
import { getItemById, updateItem } from "@/lib/vault";

interface Params {
  params: { id: string };
}

export async function GET(_req: Request, { params }: Params) {
  const item = await getItemById(params.id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(item);
}

export async function PUT(req: Request, { params }: Params) {
  const payload = await req.json();
  const updated = await updateItem(params.id, payload);
  return NextResponse.json(updated);
}
