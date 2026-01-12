import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.event.findMany({ orderBy: { date: "asc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body = await req.json();
  const {
    title,
    descriptionHtml,
    date,
    time,
    location,
    registrationLink,
    featuredImage,
    gallery = [],
    schedule,
    rules,
    prizes,
    status = "upcoming",
  } = body ?? {};

  if (!title || !descriptionHtml || !date || !time || !location || !featuredImage) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const item = await prisma.event.create({
    data: {
      title,
      descriptionHtml,
      date: new Date(date),
      time,
      location,
      registrationLink,
      featuredImage,
      gallery,
      schedule,
      rules,
      prizes,
      status,
    },
  });
  return NextResponse.json(item, { status: 201 });
}