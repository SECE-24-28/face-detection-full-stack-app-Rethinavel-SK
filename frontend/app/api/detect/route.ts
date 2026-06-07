import { NextResponse } from "next/server";
import db from "@/app/lib/db";
import { euclideanDistance } from "@/app/lib/faceapi";

const THRESHOLD = 0.5;

export async function POST(req: Request) {
  const { descriptor } = await req.json();
  if (!descriptor) return NextResponse.json({ error: "No descriptor" }, { status: 400 });

  const persons = db.prepare("SELECT id, name, descriptor FROM persons").all() as {
    id: number;
    name: string;
    descriptor: string;
  }[];

  let best: { name: string; distance: number } | null = null;

  for (const person of persons) {
    const stored: number[] = JSON.parse(person.descriptor);
    const distance = euclideanDistance(descriptor, stored);
    if (!best || distance < best.distance) {
      best = { name: person.name, distance };
    }
  }

  if (best && best.distance < THRESHOLD) {
    return NextResponse.json({ match: best.name, confidence: (1 - best.distance).toFixed(2) });
  }

  return NextResponse.json({ match: "Unknown", confidence: "0.00" });
}
