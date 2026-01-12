import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.record.findMany({ orderBy: { date: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body = await req.json();
  const {
    athleteName,
    country,
    category,
    gender,
    weightLifted,
    date,
    competition,
    isWorldRecord = false,
    isFederationRecord = false,
  } = body ?? {};

  if (!athleteName || !country || !category || !gender || weightLifted === undefined || !competition) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const item = await prisma.record.create({
    data: {
      athleteName,
      country,
      category,
      gender,
      weightLifted: typeof weightLifted === "string" ? parseFloat(weightLifted) : weightLifted,
      date: date ? new Date(date) : new Date(),
      competition,
      isWorldRecord,
      isFederationRecord,
    },
  });
  return NextResponse.json(item, { status: 201 });
}