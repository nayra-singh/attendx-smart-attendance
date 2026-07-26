import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { apiError } from "@/lib/utils";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return apiError("Not authenticated", 401);
    }
    return NextResponse.json({ success: true, user: session.user });
  } catch {
    return apiError("Internal server error", 500);
  }
}
