"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { normalizeSlugInput, slugProblem } from "@/lib/slug";

function subscribeToStorage() {
  return () => {};
}

type PasteOwnerBarProps = {
  id: string;
  slug: string | null;
};

export default function PasteOwnerBar({ id, slug }: PasteOwnerBarProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentSlug, setCurrentSlug] = useState(slug);
  const [draft, setDraft] = useState(slug ?? "");
  const [error, setError] = useState<string | null>(null);

  const token = useSyncExternalStore(
    subscribeToStorage,
    () => localStorage.getItem(`codeshare:token:${id}`),
    () => null,
  );

  if (!token) return null;

  async function remove() {
    if (!token || deleting) return;
    if (!window.confirm("Delete this paste permanently?")) return;

    setDeleting(true);
    const response = await fetch(`/api/pastes/${id}`, {
      method: "DELETE",
      headers: { "x-delete-token": token },
    });

    if (response.ok || response.status === 404) {
      localStorage.removeItem(`codeshare:token:${id}`);
      router.push("/");
      router.refresh();
      return;
    }

    setDeleting(false);
    window.alert("Could not delete this paste.");
  }

  function startEditing() {
    setDraft(currentSlug ?? "");
    setError(null);
    setEditing(true);
  }

  function cancelEditing() {
    setError(null);
    setEditing(false);
  }

  async function save() {
    if (!token || saving) return;

    const next = draft.trim() ? normalizeSlugInput(draft) : "";

    if (next) {
      const problem = slugProblem(next);
      if (problem) {
        setError(problem);
        return;
      }
    }

    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/pastes/${id}`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          "x-delete-token": token,
        },
        body: JSON.stringify({ slug: next }),
      });

      const data = (await response.json().catch(() => null)) as
        | { slug?: string | null; url?: string; error?: string }
        | null;

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not update the link.");
      }

      setCurrentSlug(data?.slug ?? null);
      setDraft(data?.slug ?? "");
      setEditing(false);
      if (data?.url) router.replace(data.url);
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not update the link.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-card border border-line bg-surface px-5 py-4 text-[12px] text-muted">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span>
          You created this paste on this device.{" "}
          <span className="font-mono text-[10px] text-soft">
            /{currentSlug ?? id}
          </span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={editing ? cancelEditing : startEditing}
            className="rounded-full border border-line px-4 py-2 text-[12px] font-bold text-ink transition-colors duration-200 hover:border-soft hover:bg-paper"
          >
            {editing ? "Cancel" : "Edit link"}
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={deleting}
            className="rounded-full border border-accent px-4 py-2 text-[12px] font-bold text-accent transition-colors duration-200 hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Delete paste"}
          </button>
        </div>
      </div>

      {editing ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
          className="mt-4 border-t border-line pt-4"
        >
          <label
            htmlFor="paste-slug"
            className="font-mono text-[10px] uppercase tracking-[0.12em] text-soft"
          >
            Link ending
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div className="flex h-10 min-w-0 flex-1 items-center rounded-window border border-line bg-paper px-3">
              <span className="font-mono text-[12px] text-soft">/</span>
              <input
                id="paste-slug"
                value={draft}
                onChange={(event) =>
                  setDraft(normalizeSlugInput(event.target.value))
                }
                placeholder="my-snippet"
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                className="h-full min-w-0 flex-1 bg-transparent pl-1 font-mono text-[12px] text-ink outline-none placeholder:text-soft"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-ink px-4 py-2.5 text-[12px] font-bold text-surface transition-colors duration-200 hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-[1.6] text-soft">
            Leave it empty to go back to a random link. The old link stops
            working once you save.
          </p>
          {error ? (
            <p className="mt-2 rounded-window bg-accent-soft px-3 py-2 text-[11px] font-medium text-ink">
              {error}
            </p>
          ) : null}
        </form>
      ) : null}
    </div>
  );
}
