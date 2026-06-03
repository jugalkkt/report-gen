import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      {/* subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative mx-auto max-w-5xl px-6 pt-24 pb-20 text-center">
        <Badge variant="secondary" className="mb-6 bg-white/10 text-white hover:bg-white/10 border-white/20">
          LaTeX + PDF output · Every claim traceable to a source
        </Badge>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl leading-tight">
          Turn your CFD results, references,
          <br />
          <span className="text-blue-400">and templates into a fully-cited</span>
          <br />
          engineering report.
        </h1>

        <p className="mt-6 max-w-2xl mx-auto text-lg text-slate-300">
          Editable LaTeX and PDF — every claim traceable to an uploaded source.
          No fabricated references, no marketing fluff. Built for technical practitioners.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/signup">
            <Button size="lg" className="bg-blue-500 hover:bg-blue-600 text-white px-8 h-12 text-base">
              Try it on your next report →
            </Button>
          </Link>
          <Link href="#demo">
            <Button size="lg" variant="ghost" className="text-slate-300 hover:text-white hover:bg-white/10 h-12 text-base">
              Watch full demo
            </Button>
          </Link>
        </div>

        {/* Demo video placeholder */}
        <div id="demo" className="mt-16 rounded-xl overflow-hidden border border-white/10 bg-slate-800/50 aspect-video flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <p className="text-slate-400 text-sm">60-second demo — upload files → plan → draft → export</p>
          </div>
        </div>
      </div>
    </section>
  );
}
