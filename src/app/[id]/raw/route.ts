import type { NextRequest } from "next/server";
import { getPaste } from "@/lib/db";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const paste = getPaste(id);

  if (!paste) {
    return new Response("Paste not found.\n", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const filename = `${paste.title?.replace(/[^\w.-]+/g, "_") || paste.id}.txt`;

  return new Response(paste.content, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "content-disposition": `inline; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
