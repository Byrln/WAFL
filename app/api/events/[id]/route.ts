import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function getIdFromUrl(req: Request) {
  const url = new URL(req.url);
  const segments = url.pathname.split("/").filter(Boolean);
  return segments[segments.length - 1] ?? "";
}

export async function GET(req: Request) {
  const id = getIdFromUrl(req);
  const item = await prisma.event.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(item);
}

export async function PUT(req: Request) {
  const body = await req.json();
  const id = getIdFromUrl(req);
  const {
    title,
    descriptionHtml,
    date,
    time,
    location,
    registrationLink,
    featuredImage,
    gallery,
    schedule,
    rules,
    prizes,
    status,
  } = body ?? {};

  try {
    const updated = await prisma.event.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(descriptionHtml !== undefined && { descriptionHtml }),
        ...(date !== undefined && { date: new Date(date) }),
        ...(time !== undefined && { time }),
        ...(location !== undefined && { location }),
        ...(registrationLink !== undefined && { registrationLink }),
        ...(featuredImage !== undefined && { featuredImage }),
        ...(gallery !== undefined && { gallery }),
        ...(schedule !== undefined && { schedule }),
        ...(rules !== undefined && { rules }),
        ...(prizes !== undefined && { prizes }),
        ...(status !== undefined && { status }),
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
    await prisma.event.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}