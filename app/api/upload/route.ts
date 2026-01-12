import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = String(formData.get("folder") ?? "misc");

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadsDir = path.join(process.cwd(), "public", "uploads", folder);
    await fs.mkdir(uploadsDir, { recursive: true });

    const originalName = file.name || "upload";
    const ext = path.extname(originalName);
    const base = path.basename(originalName, ext);
    const filename = `${base}-${Date.now()}${ext || ""}`;
    const filePath = path.join(uploadsDir, filename);

    await fs.writeFile(filePath, buffer);

    const publicPath = `/uploads/${folder}/${filename}`;
    return NextResponse.json({ path: publicPath });
  } catch (err) {
    console.error("Upload error", err);
    return NextResponse.json({ error: "Failed to upload" }, { status: 500 });
  }
}