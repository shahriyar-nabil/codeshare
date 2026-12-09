"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useRef, useState } from "react";
import { cleanSlug, normalizeSlugInput, slugProblem } from "@/lib/slug";

const MAX_CONTENT_LENGTH = 500_000;

export default function PasteEditor() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const gutterRef = useRef<HTMLPreElement>(null);

  const lineCount = useMemo(() => content.split("\n").length, [content]);
  const gutter = useMemo(
    () =>
      Array.from({ length: Math.max(1, lineCount) }, (_, index) => index + 1).join(
        "\n",
      ),
    [lineCount],
  );
  const tooLarge = content.length > MAX_CONTENT_LENGTH;

  async function submit() {
    if (submitting) return;

    if (!content.trim()) {
      setError("Paste some code before creating a link.");
      return;
    }

    if (tooLarge) {
      setError("This paste is too large to share.");
      return;
    }

    const customSlug = slug.trim() ? cleanSlug(slug) : null;
    if (customSlug) {
      const problem = slugProblem(customSlug);
      if (problem) {
        setError(problem);
        return;
      }
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/pastes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          content,
          title: title.trim() || undefined,
          slug: customSlug ?? undefined,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { id?: string; url?: string; deleteToken?: string; error?: string }
        | null;

      if (!response.ok || !data?.id) {
        throw new Error(data?.error ?? "Could not create the paste.");
      }

      if (data.deleteToken) {
        localStorage.setItem(`codeshare:token:${data.id}`, data.deleteToken);
      }

      router.push(data.url ?? `/${data.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-card border border-line bg-surface"
    >
      <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
        </span>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={120}
          placeholder="Untitled paste"
          aria-label="Paste title (optional)"
          className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-soft"
        />
      </div>

      <div className="flex h-[48vh] min-h-[320px] bg-surface">
        <pre
          ref={gutterRef}
          aria-hidden
          className="w-14 shrink-0 select-none overflow-hidden border-r border-line bg-paper py-4 pr-3 text-right font-mono text-[13px] leading-6 text-soft"
        >
          {gutter}
        </pre>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onScroll={(event) => {
            if (gutterRef.current) {
              gutterRef.current.scrollTop = event.currentTarget.scrollTop;
            }
          }}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.preventDefault();
              void submit();
            }
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder={`// Paste your code here...\n// Tip: press Ctrl/Cmd + Enter to create a link`}
          aria-label="Code to share"
          className="editor-input h-full w-full resize-none overflow-auto bg-transparent p-4 font-mono text-[13px] leading-6 text-ink outline-none placeholder:text-soft"
        />
      </div>

      <div className="border-t border-line px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <label
            htmlFor="slug"
            className="font-mono text-[10px] uppercase tracking-[0.12em] text-soft"
          >
            Link ending
          </label>
          <div className="flex h-9 w-full items-center rounded-window border border-line bg-paper px-3 transition-colors focus-within:border-accent sm:w-64">
            <span aria-hidden className="font-mono text-[12px] text-soft">
              /
            </span>
            <input
              id="slug"
              value={slug}
              onChange={(event) => setSlug(normalizeSlugInput(event.target.value))}
              placeholder="my-snippet"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="h-full min-w-0 flex-1 bg-transparent pl-1 font-mono text-[12px] text-ink outline-none placeholder:text-soft"
            />
          </div>
          <span className="text-[11px] text-soft">
            Optional — blank uses a random link
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-soft">
          <span className={tooLarge ? "text-accent" : undefined}>
            {content.length.toLocaleString()} chars · {lineCount}{" "}
            {lineCount === 1 ? "line" : "lines"}
          </span>{" "}
          <span aria-hidden>·</span>{" "}
          <span>Expires in 1 hour</span>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-full bg-ink px-5 py-2.5 text-[12px] font-bold text-surface transition-colors duration-200 hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Creating…" : "Create share link"}
        </button>
      </div>

      {error ? (
        <p className="border-t border-line bg-accent-soft px-4 py-2.5 text-[12px] font-medium text-ink sm:px-5">
          {error}
        </p>
      ) : null}
    </form>
  );
}
