import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function getIdFromUrl(req: Request) {
  const url = new URL(req.url);
  const segments = url.pathname.split("/").filter(Boolean);
  return segments[segments.length - 1] ?? "";
}

export async function GET(req: Request) {
  const id = getIdFromUrl(req);
  try {
    const team = await prisma.team.findUnique({ where: { id } });
    if (!team) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(team);
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch team" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const id = getIdFromUrl(req);
  try {
    const body = await req.json();
    const updated = await prisma.team.update({ where: { id }, data: body });
    return NextResponse.json(updated);
  } catch (e) {
    return NextResponse.json({ error: "Failed to update team" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const id = getIdFromUrl(req);
  try {
    await prisma.team.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Failed to delete team" }, { status: 500 });
  }
}