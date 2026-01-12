import { NextResponse } from "next/server";

const DEFAULT_SECRET = "walf-admin";

export async function POST(req: Request) {
  const { password } = await req.json();
  const secret = process.env.ADMIN_SECRET || DEFAULT_SECRET;

  if (!password) {
    return NextResponse.json({ error: "Password required" }, { status: 400 });
  }

  if (password !== secret) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.set("admin_token", secret, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
  });
  return res;
}