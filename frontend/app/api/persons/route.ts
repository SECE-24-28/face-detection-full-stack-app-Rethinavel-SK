import { NextResponse } from "next/server";
import db from "@/app/lib/db";

export async function GET() {
  const rows = db.prepare("SELECT id, name FROM persons ORDER BY created_at DESC").all();
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { name, descriptor } = await req.json();
  if (!name || !descriptor) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  const result = db
    .prepare("INSERT INTO persons (name, descriptor) VALUES (?, ?) RETURNING id, name")
    .get(name, JSON.stringify(descriptor)) as { id: number; name: string };
  return NextResponse.json(result, { status: 201 });
}

export async function DELETE(req: Request) {
  const { id } = await req.json();
  db.prepare("DELETE FROM persons WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
