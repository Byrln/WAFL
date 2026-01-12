import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function getIdFromUrl(req: Request) {
  const url = new URL(req.url);
  const segments = url.pathname.split("/").filter(Boolean);
  return segments[segments.length - 1] ?? "";
}

export async function GET(req: Request) {
  const id = getIdFromUrl(req);
  const item = await prisma.record.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(item);
}

export async function PUT(req: Request) {
  const body = await req.json();
  const id = getIdFromUrl(req);
  const {
    athleteName,
    country,
    category,
    gender,
    weightLifted,
    date,
    competition,
    isWorldRecord,
    isFederationRecord,
  } = body ?? {};

  try {
    const updated = await prisma.record.update({
      where: { id },
      data: {
        ...(athleteName !== undefined && { athleteName }),
        ...(country !== undefined && { country }),
        ...(category !== undefined && { category }),
        ...(gender !== undefined && { gender }),
        ...(weightLifted !== undefined && { weightLifted }),
        ...(date !== undefined && { date: new Date(date) }),
        ...(competition !== undefined && { competition }),
        ...(isWorldRecord !== undefined && { isWorldRecord }),
        ...(isFederationRecord !== undefined && { isFederationRecord }),
      },
    });
    return NextResponse.json(updated);
  } catch (e) {
    return NextResponse.json({ error: "Update failed" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const id = getIdFromUrl(req);
    await prisma.record.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}