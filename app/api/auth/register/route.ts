import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const name = body.name || "User";
  const email = body.email || "user@example.com";
  return NextResponse.json({
    user: { id: Date.now().toString(), name, email },
  });
}
