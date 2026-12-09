import PasteEditor from "@/components/PasteEditor";

export default function Home() {
  return (
    <main className="container flex-1 py-10 md:py-14">
      <div className="mb-8 max-w-[630px]">
        <p className="eyebrow flex items-center gap-2 text-accent">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-online" />
          Paste · Share · Read
        </p>
        <h1 className="mt-3 font-display text-[clamp(34px,4.5vw,46px)] font-extrabold leading-[1.05] tracking-[-0.045em] text-ink">
          Create a paste
        </h1>
        <p className="mt-3 text-[15px] leading-[1.75] text-muted">
          Drop in your code and get a short link anyone can open — syntax
          highlighted, read-only, and no account needed.
        </p>
      </div>

      <PasteEditor />
    </main>
  );
}
