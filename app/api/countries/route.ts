import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const countries = await prisma.country.findMany({ orderBy: { order: "asc" } });
    return NextResponse.json(countries);
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch countries" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, flag, order } = body;
    if (!name || !flag) {
      return NextResponse.json({ error: "name and flag are required" }, { status: 400 });
    }
    const created = await prisma.country.create({ data: { name, flag, order: order ?? 0 } });
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "Failed to create country" }, { status: 500 });
  }
}