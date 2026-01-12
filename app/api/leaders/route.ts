import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const leaders = await prisma.leader.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(leaders);
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch leaders" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, role, description, image, country } = body;
    if (!name || !role || !description || !image) {
      return NextResponse.json({ error: "name, role, description, and image are required" }, { status: 400 });
    }
    const created = await prisma.leader.create({ data: { name, role, description, image, country } });
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "Failed to create leader" }, { status: 500 });
  }
}