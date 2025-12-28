import { NextResponse } from "next/server";
import { moveItem } from "@/lib/storage";

interface Params {
  params: { id: string };
}

export async function POST(request: Request, { params }: Params) {
  const body = await request.json();
  try {
    const item = moveItem(params.id, body.status);
    return NextResponse.json({ ok: true, status: (item.frontmatter as any).status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
