import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const teams = await prisma.team.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(teams);
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch teams" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, country, image, facebookUrl, instagramUrl } = body;

    if (!name || !country || !image) {
      return NextResponse.json({ error: "name, country, and image are required" }, { status: 400 });
    }

    const created = await prisma.team.create({
      data: { name, country, image, facebookUrl, instagramUrl },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "Failed to create team" }, { status: 500 });
  }
}