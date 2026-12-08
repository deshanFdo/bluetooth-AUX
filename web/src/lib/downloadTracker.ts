import crypto from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import { list, put } from "@vercel/blob";
import { DownloadRouteKey, RELEASE_ASSETS } from "./releases";

const STATS_BLOB_PREFIX = "private-stats/downloads/";

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|twitterbot|linkedinbot|discordbot|whatsapp|telegrambot|headlesschrome|lighthouse|pagespeed|uptimerobot|pingdom|curl\/|wget\/|python-requests|httpx|aiohttp|go-http-client|axios\/|node-fetch|undici|gptbot|claudebot|perplexitybot|bytespider|semrush|ahrefs|vercel-screenshot|vercel-favicon/i;

export interface DownloadEventRecord {
  version: 1;
  timestamp: string;
  asset: DownloadRouteKey;
  filename: string;
  country: string;
  os: string;
  browser: string;
  visitorHash: string;
}

export interface OwnerStatsSummary {
  totalDownloads: number;
  uniqueVisitors: number;
  byAsset: Record<string, number>;
  byCountry: Record<string, number>;
  byOs: Record<string, number>;
  byBrowser: Record<string, number>;
  byDay: Record<string, number>;
  recent: Array<{
    timestamp: string;
    asset: string;
    filename: string;
    country: string;
    os: string;
    browser: string;
    visitorHash: string;
  }>;
}

export function isLikelyBotOrProbe(method: string, headers: Headers): boolean {
  if (method.toUpperCase() !== "GET") {
    return true;
  }

  const purpose = (
    headers.get("sec-purpose") ||
    headers.get("purpose") ||
    headers.get("x-moz") ||
    ""
  ).toLowerCase();
  if (purpose.includes("prefetch") || purpose.includes("preview")) {
    return true;
  }

  const ua = (headers.get("user-agent") || "").trim();
  if (!ua || ua.length < 10) {
    return true;
  }

  return BOT_UA_PATTERN.test(ua);
}

export function detectClientPlatform(userAgent: string): {
  os: string;
  browser: string;
} {
  let os = "Other";
  if (/Windows NT/i.test(userAgent)) os = "Windows";
  else if (/Android/i.test(userAgent)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(userAgent)) os = "iOS";
  else if (/Mac OS X|Macintosh/i.test(userAgent)) os = "macOS";
  else if (/Linux|X11|Ubuntu|Debian/i.test(userAgent)) os = "Linux";

  let browser = "Other";
  if (/Edg\//i.test(userAgent)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(userAgent)) browser = "Opera";
  else if (/Firefox\//i.test(userAgent)) browser = "Firefox";
  else if (/Chrome\//i.test(userAgent) && !/Chromium/i.test(userAgent)) {
    browser = "Chrome";
  } else if (/Safari\//i.test(userAgent) && !/Chrome/i.test(userAgent)) {
    browser = "Safari";
  }

  return { os, browser };
}

export function computeVisitorHash(
  ip: string,
  userAgent: string,
  secret: string
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${ip}\n${userAgent}`)
    .digest("hex")
    .slice(0, 16);
}

export function verifyAdminToken(
  authHeader: string | null,
  altHeader: string | null = null
): boolean {
  const configured = process.env.STATS_ADMIN_TOKEN?.trim();
  if (!configured) {
    return false;
  }

  let candidate = "";
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    candidate = authHeader.slice(7).trim();
  } else if (altHeader) {
    candidate = altHeader.trim();
  }

  if (!candidate) {
    return false;
  }

  const expectedBuf = Buffer.from(configured, "utf8");
  const candidateBuf = Buffer.from(candidate, "utf8");
  if (expectedBuf.length !== candidateBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, candidateBuf);
}

function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}

export async function recordDownloadEvent(
  assetKey: DownloadRouteKey,
  method: string,
  headers: Headers
): Promise<void> {
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return;
    }
    if (isLikelyBotOrProbe(method, headers)) {
      return;
    }

    const asset = RELEASE_ASSETS[assetKey];
    const ua = (headers.get("user-agent") || "").slice(0, 300);
    const ip = extractClientIp(headers);
    const secret =
      process.env.STATS_ADMIN_TOKEN || process.env.BLOB_READ_WRITE_TOKEN;
    const { os, browser } = detectClientPlatform(ua);
    const country =
      (headers.get("x-vercel-ip-country") || "").trim().toUpperCase() ||
      "unknown";
    const now = new Date();
    const record: DownloadEventRecord = {
      version: 1,
      timestamp: now.toISOString(),
      asset: asset.key,
      filename: asset.filename,
      country,
      os,
      browser,
      visitorHash: computeVisitorHash(ip, ua, secret),
    };

    const safeTime = record.timestamp.replace(/[:.]/g, "-");
    const pathname = `${STATS_BLOB_PREFIX}${safeTime}_${asset.key}.json`;
    await put(pathname, JSON.stringify(record), {
      access: "public",
      addRandomSuffix: true,
      contentType: "application/json",
      cacheControlMaxAge: 31536000,
    });
  } catch (err) {
    console.error("Failed to record download event:", err);
  }
}

export function handleDownloadRequest(
  req: NextRequest,
  assetKey: DownloadRouteKey
): NextResponse {
  const asset = RELEASE_ASSETS[assetKey];
  const headerSnapshot = new Headers(req.headers);
  const method = req.method;

  after(async () => {
    await recordDownloadEvent(assetKey, method, headerSnapshot);
  });

  const res = NextResponse.redirect(asset.destination, 307);
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  return res;
}

function incrementCount(map: Record<string, number>, key: string): void {
  const safeKey = key || "unknown";
  map[safeKey] = (map[safeKey] || 0) + 1;
}

export async function readOwnerStats(): Promise<OwnerStatsSummary> {
  const summary: OwnerStatsSummary = {
    totalDownloads: 0,
    uniqueVisitors: 0,
    byAsset: {},
    byCountry: {},
    byOs: {},
    byBrowser: {},
    byDay: {},
    recent: [],
  };

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return summary;
  }

  const allBlobs: Array<{ url: string; uploadedAt: Date }> = [];
  let cursor: string | undefined;
  do {
    const page = await list({
      prefix: STATS_BLOB_PREFIX,
      limit: 1000,
      cursor,
    });
    for (const blob of page.blobs) {
      allBlobs.push({ url: blob.url, uploadedAt: blob.uploadedAt });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const records: DownloadEventRecord[] = [];
  const batchSize = 12;
  for (let i = 0; i < allBlobs.length; i += batchSize) {
    const batch = allBlobs.slice(i, i + batchSize);
    const fetched = await Promise.all(
      batch.map(async (blob) => {
        try {
          const resp = await fetch(blob.url, { cache: "no-store" });
          if (!resp.ok) return null;
          const data = (await resp.json()) as Partial<DownloadEventRecord>;
          if (!data.timestamp || !data.asset) return null;
          return {
            version: 1 as const,
            timestamp: String(data.timestamp),
            asset: data.asset,
            filename: String(data.filename || ""),
            country: String(data.country || "unknown"),
            os: String(data.os || "Other"),
            browser: String(data.browser || "Other"),
            visitorHash: String(data.visitorHash || ""),
          };
        } catch {
          return null;
        }
      })
    );
    for (const item of fetched) {
      if (item) records.push(item);
    }
  }

  records.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const uniqueHashes = new Set<string>();
  for (const rec of records) {
    summary.totalDownloads += 1;
    if (rec.visitorHash) uniqueHashes.add(rec.visitorHash);
    incrementCount(summary.byAsset, rec.asset);
    incrementCount(summary.byCountry, rec.country);
    incrementCount(summary.byOs, rec.os);
    incrementCount(summary.byBrowser, rec.browser);
    incrementCount(summary.byDay, rec.timestamp.slice(0, 10));
  }

  summary.uniqueVisitors = uniqueHashes.size;
  summary.recent = records.slice(0, 30).map((r) => ({
    timestamp: r.timestamp,
    asset: r.asset,
    filename: r.filename,
    country: r.country,
    os: r.os,
    browser: r.browser,
    visitorHash: r.visitorHash,
  }));

  return summary;
}
