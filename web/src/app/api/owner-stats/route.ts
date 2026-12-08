import { NextRequest, NextResponse } from "next/server";
import { readOwnerStats, verifyAdminToken } from "@/lib/downloadTracker";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

export async function GET(req: NextRequest) {
  const authorized = verifyAdminToken(
    req.headers.get("authorization"),
    req.headers.get("x-stats-token")
  );

  if (!authorized) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: PRIVATE_HEADERS }
    );
  }

  const stats = await readOwnerStats();
  return NextResponse.json(stats, { status: 200, headers: PRIVATE_HEADERS });
}
