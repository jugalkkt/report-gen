import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12">
      <div className="mx-auto max-w-5xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-white font-semibold text-lg">report-gen</span>
        <nav className="flex gap-6 text-sm">
          <Link href="/docs" className="hover:text-white transition-colors">Docs</Link>
          <Link href="mailto:hello@report-gen.com" className="hover:text-white transition-colors">Contact</Link>
          <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
          <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
        </nav>
        <span className="text-xs text-slate-600">© {new Date().getFullYear()} report-gen</span>
      </div>
    </footer>
  );
}
