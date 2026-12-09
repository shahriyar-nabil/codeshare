import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { getPaste } from "@/lib/db";
import { highlightCode } from "@/lib/highlight";
import PasteView from "@/components/PasteView";

export const metadata = {
  title: "Shared paste — CodeShare",
};

type PastePageProps = {
  params: Promise<{ id: string }>;
};

function PasteSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-6">
      <span className="sr-only">Loading paste…</span>
      <div className="h-3 w-28 rounded-full bg-line" />
      <div className="h-8 w-64 max-w-full rounded-window bg-line" />
      <div className="h-80 rounded-card border border-line bg-surface" />
    </div>
  );
}

function PasteMissing() {
  return (
    <div className="mx-auto mt-6 w-full max-w-lg rounded-card border border-line bg-surface p-10 text-center shadow-[0_12px_30px_#1820190d]">
      <p className="eyebrow text-accent">404</p>
      <h1 className="mt-3 font-display text-[22px] font-extrabold leading-[1.2] tracking-[-0.02em] text-ink">
        This paste doesn&apos;t exist or has expired.
      </h1>
      <p className="mt-2 text-[14px] leading-[1.75] text-muted">
        Double-check the link, or create a fresh paste.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center justify-center rounded-full bg-ink px-5 py-2.5 text-[12px] font-bold text-surface transition-colors duration-200 hover:bg-ink-hover"
      >
        Create a paste
      </Link>
    </div>
  );
}

async function PasteContent({ params }: PastePageProps) {
  await io();
  const { id } = await params;
  const paste = getPaste(id);

  if (!paste) {
    return <PasteMissing />;
  }

  const html = await highlightCode(paste.content, paste.language);

  return (
    <PasteView
      id={paste.id}
      slug={paste.slug}
      title={paste.title}
      language={paste.language}
      content={paste.content}
      createdAt={paste.createdAt}
      expiresAt={paste.expiresAt}
      html={html}
    />
  );
}

export default function PastePage({ params }: PastePageProps) {
  return (
    <main className="container flex-1 py-10 md:py-14">
      <Suspense fallback={<PasteSkeleton />}>
        <PasteContent params={params} />
      </Suspense>
    </main>
  );
}
