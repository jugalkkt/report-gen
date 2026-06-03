"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createProject, completeOnboarding } from "@/lib/supabase/actions";

export function OnboardingModal() {
  const [loading, setLoading] = useState<"sample" | "own" | null>(null);

  async function handleSample() {
    setLoading("sample");
    await completeOnboarding();
    // Sample project seeding is Phase 10 — for now route to upload
    window.location.href = "/project/new/upload";
  }

  async function handleOwn() {
    setLoading("own");
    await createProject();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">How would you like to start?</h2>
          <p className="text-slate-500 text-sm">
            You can always switch later from your dashboard.
          </p>
        </div>

        <div className="grid gap-4">
          {/* Sample path */}
          <button
            onClick={handleSample}
            disabled={!!loading}
            className="group text-left rounded-xl border-2 border-slate-200 hover:border-blue-500 p-5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">Try with a sample project</span>
                  <Badge className="bg-blue-500 text-white text-xs">Recommended</Badge>
                </div>
                <p className="text-sm text-slate-500">
                  Pre-loaded CFD case — references, plots, and data included. See the full
                  workflow before uploading your own files.
                </p>
              </div>
              <span className="shrink-0 text-xs text-slate-400 mt-0.5 whitespace-nowrap">2 min</span>
            </div>
            {loading === "sample" && (
              <p className="text-xs text-blue-500 mt-3">Loading sample project…</p>
            )}
          </button>

          {/* Own files path */}
          <button
            onClick={handleOwn}
            disabled={!!loading}
            className="group text-left rounded-xl border-2 border-slate-200 hover:border-blue-500 p-5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="font-semibold text-slate-900">Start with my own files</span>
                <p className="text-sm text-slate-500">
                  Upload your references, results, and template. Best if you have a specific
                  report ready to generate.
                </p>
              </div>
              <span className="shrink-0 text-xs text-slate-400 mt-0.5 whitespace-nowrap">5–10 min</span>
            </div>
            {loading === "own" && (
              <p className="text-xs text-blue-500 mt-3">Creating project…</p>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
