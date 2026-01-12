import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.news.findMany({ orderBy: { date: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body = await req.json();
  const {
    title,
    contentHtml,
    author,
    date,
    featuredImage,
    categories = [],
    featured = false,
  } = body ?? {};

  if (!title || !contentHtml || !author || !featuredImage) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const item = await prisma.news.create({
    data: {
      title,
      contentHtml,
      author,
      date: date ? new Date(date) : new Date(),
      featuredImage,
      categories,
      featured,
    },
  });
  return NextResponse.json(item, { status: 201 });
}