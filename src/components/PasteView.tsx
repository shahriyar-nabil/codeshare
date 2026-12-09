import Link from "next/link";
import PasteOwnerBar from "./PasteOwnerBar";
import PasteToolbar from "./PasteToolbar";
import { languageLabel } from "@/lib/languages";

export type PasteViewProps = {
  id: string;
  slug: string | null;
  title: string | null;
  language: string;
  content: string;
  createdAt: number;
  expiresAt: number | null;
  html: string;
};

export default function PasteView({
  id,
  slug,
  title,
  language,
  content,
  createdAt,
  expiresAt,
  html,
}: PasteViewProps) {
  const created = new Date(createdAt);
  const lineCount = content.split("\n").length;
  const publicId = slug ?? id;

  return (
    <article className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted transition-colors hover:text-ink"
          >
            <span aria-hidden>←</span>
            Create a new paste
          </Link>
          <h1 className="mt-3 truncate font-display text-[clamp(26px,3vw,32px)] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink">
            {title ?? "Untitled paste"}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-soft">
            <span>{lineCount.toLocaleString()} lines</span>{" "}
            <span aria-hidden>·</span>{" "}
            <span>{content.length.toLocaleString()} chars</span>{" "}
            <span aria-hidden>·</span>{" "}
            <time dateTime={created.toISOString()}>
              {created.toLocaleString()}
            </time>
            {expiresAt ? (
              <>
                {" "}
                <span aria-hidden>·</span>{" "}
                <span className="text-accent">
                  expires {new Date(expiresAt).toLocaleString()}
                </span>
              </>
            ) : null}
          </div>
        </div>

        <PasteToolbar id={publicId} title={title} content={content} />
      </div>

      <div className="overflow-hidden rounded-card border border-line bg-surface shadow-[0_12px_30px_#1820190d]">
        <div className="flex items-center gap-3 border-b border-line bg-paper px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-soft">
            {languageLabel(language)}
          </span>
        </div>
        <div
          className="code-surface"
          tabIndex={0}
          role="region"
          aria-label={`${languageLabel(language)} code`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>

      <PasteOwnerBar id={id} slug={slug} />
    </article>
  );
}
