import { NextResponse } from "next/server";

export async function POST(req) {
  const user = await req.json();

  const response = NextResponse.json({ ok: true });
  response.cookies.set("currentUser", JSON.stringify(user), {
    httpOnly: false,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return response;
}
