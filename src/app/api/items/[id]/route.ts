import { NextResponse } from "next/server";
import { loadItem, updateItem } from "@/lib/storage";
import { runPlugins } from "@/plugins";

interface Params {
  params: { id: string };
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const item = loadItem(params.id);
    return NextResponse.json(item);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 404 });
  }
}

export async function PUT(request: Request, { params }: Params) {
  const body = await request.json();
  try {
    const item = updateItem(params.id, body);
    await runPlugins("onUpdate", item);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
