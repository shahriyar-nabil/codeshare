export default function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="container flex flex-col gap-2 py-6 text-[12px] text-soft sm:flex-row sm:items-center sm:justify-between">
        <p>CodeShare — paste code, share a link.</p>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em]">
          Anonymous · Read-only links
        </p>
      </div>
    </footer>
  );
}
