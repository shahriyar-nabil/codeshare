import type { NextRequest } from "next/server";
import { deletePaste, getPaste, publicPathTaken, updatePasteSlug } from "@/lib/db";
import { verifyToken } from "@/lib/id";
import { cleanSlug, slugProblem } from "@/lib/slug";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const paste = getPaste(id);

  if (!paste) {
    return Response.json({ error: "Paste not found." }, { status: 404 });
  }

  return Response.json({
    id: paste.id,
    slug: paste.slug,
    url: `/${paste.slug ?? paste.id}`,
    title: paste.title,
    language: paste.language,
    createdAt: paste.createdAt,
    expiresAt: paste.expiresAt,
    length: paste.content.length,
    lines: paste.content.split("\n").length,
  });
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const paste = getPaste(id);

  if (!paste) {
    return Response.json({ error: "Paste not found." }, { status: 404 });
  }

  const token = request.headers.get("x-delete-token");
  if (!token) {
    return Response.json({ error: "Missing delete token." }, { status: 401 });
  }

  if (!verifyToken(token, paste.deleteTokenHash)) {
    return Response.json({ error: "Invalid delete token." }, { status: 403 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const body = (payload ?? {}) as Record<string, unknown>;
  if (typeof body.slug !== "string") {
    return Response.json(
      { error: "Send a slug string (empty to remove the custom ending)." },
      { status: 400 },
    );
  }

  const slug = body.slug.trim() ? cleanSlug(body.slug) : null;

  if (slug) {
    const problem = slugProblem(slug);
    if (problem) {
      return Response.json({ error: problem }, { status: 400 });
    }

    if (publicPathTaken(slug, paste.id)) {
      return Response.json(
        { error: "That link ending is already taken. Try another one." },
        { status: 409 },
      );
    }
  }

  updatePasteSlug(paste.id, slug);

  return Response.json({
    id: paste.id,
    slug,
    url: `/${slug ?? paste.id}`,
  });
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const paste = getPaste(id);

  if (!paste) {
    return Response.json({ error: "Paste not found." }, { status: 404 });
  }

  const token = request.headers.get("x-delete-token");
  if (!token) {
    return Response.json({ error: "Missing delete token." }, { status: 401 });
  }

  if (!verifyToken(token, paste.deleteTokenHash)) {
    return Response.json({ error: "Invalid delete token." }, { status: 403 });
  }

  deletePaste(paste.id);
  return new Response(null, { status: 204 });
}
