import type { NextRequest } from "next/server";
import { insertPaste, publicPathTaken } from "@/lib/db";
import { detectLanguage } from "@/lib/detect";
import { hashToken, newId, newToken } from "@/lib/id";
import { PASTE_TTL_MS } from "@/lib/languages";
import { cleanSlug, slugProblem } from "@/lib/slug";

const MAX_CONTENT_LENGTH = 500_000;
const MAX_TITLE_LENGTH = 120;
const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 60_000;

type Bucket = { count: number; resetAt: number };

declare global {
  var __createRateBuckets: Map<string, Bucket> | undefined;
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const buckets = (globalThis.__createRateBuckets ??= new Map());
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }

  if (bucket.count >= RATE_LIMIT) return true;

  bucket.count += 1;
  return false;
}

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}

export async function POST(request: NextRequest) {
  if (isRateLimited(clientKey(request))) {
    return Response.json(
      { error: "Too many pastes. Try again in a minute." },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const body = (payload ?? {}) as Record<string, unknown>;
  const content = typeof body.content === "string" ? body.content : "";

  if (!content.trim()) {
    return Response.json({ error: "The paste is empty." }, { status: 400 });
  }

  if (content.length > MAX_CONTENT_LENGTH) {
    return Response.json(
      {
        error: `Paste is too large. The limit is ${MAX_CONTENT_LENGTH.toLocaleString()} characters.`,
      },
      { status: 413 },
    );
  }

  const title =
    typeof body.title === "string" && body.title.trim()
      ? body.title.trim().slice(0, MAX_TITLE_LENGTH)
      : null;

  const requestedSlug =
    typeof body.slug === "string" && body.slug.trim() ? cleanSlug(body.slug) : null;

  if (requestedSlug) {
    const problem = slugProblem(requestedSlug);
    if (problem) {
      return Response.json({ error: problem }, { status: 400 });
    }

    if (publicPathTaken(requestedSlug)) {
      return Response.json(
        { error: "That link ending is already taken. Try another one." },
        { status: 409 },
      );
    }
  }

  const language = detectLanguage(content);
  const expiresAt = Date.now() + PASTE_TTL_MS;

  let id = newId();
  for (let attempt = 0; attempt < 5 && publicPathTaken(id); attempt += 1) {
    id = newId();
  }

  const deleteToken = newToken();

  insertPaste({
    id,
    slug: requestedSlug,
    title,
    language,
    content,
    expiresAt,
    deleteTokenHash: hashToken(deleteToken),
  });

  return Response.json(
    {
      id,
      slug: requestedSlug,
      url: `/${requestedSlug ?? id}`,
      deleteToken,
      expiresAt,
    },
    { status: 201 },
  );
}
