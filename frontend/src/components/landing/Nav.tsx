import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Nav() {
  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-slate-900/80 backdrop-blur border-b border-white/5">
      <div className="mx-auto max-w-5xl px-6 h-16 flex items-center justify-between">
        <Link href="/" className="text-white font-semibold text-lg tracking-tight">
          report-gen
        </Link>
        <div className="hidden sm:flex items-center gap-6 text-sm text-slate-400">
          <Link href="/docs" className="hover:text-white transition-colors">Docs</Link>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white hover:bg-white/10">
              Log in
            </Button>
          </Link>
          <Link href="/signup">
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white">
              Get started
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
