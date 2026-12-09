import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="container flex h-[68px] items-center justify-between md:h-[78px]">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display text-[20px] font-extrabold tracking-[-0.03em] text-ink"
        >
          <span
            aria-hidden
            className="font-mono text-[14px] font-medium tracking-normal text-accent"
          >
            {"</>"}
          </span>
          CodeShare
        </Link>

        <nav className="flex items-center gap-4 sm:gap-[30px]">
          <Link
            href="/"
            className="text-[13px] font-semibold text-muted transition-colors hover:text-ink"
          >
            Home
          </Link>
          <Link
            href="/"
            className="rounded-full bg-ink px-4 py-2 text-[12px] font-bold text-surface transition-colors duration-200 hover:bg-ink-hover"
          >
            New paste
          </Link>
        </nav>
      </div>
    </header>
  );
}
