import { NextRequest } from "next/server";
import { handleDownloadRequest } from "@/lib/downloadTracker";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  return handleDownloadRequest(req, "linux-tar");
}

export function HEAD(req: NextRequest) {
  return handleDownloadRequest(req, "linux-tar");
}
