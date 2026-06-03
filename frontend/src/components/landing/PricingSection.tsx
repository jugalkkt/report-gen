import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const plans = [
  {
    name: "Trial",
    price: "Free",
    description: "See the full workflow before committing.",
    features: [
      "3 projects",
      "All 5 core features",
      "Watermarked PDF export",
      "Sample CFD project included",
    ],
    cta: "Start free",
    href: "/signup",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$49",
    per: "/month",
    description: "For engineers who write reports regularly.",
    features: [
      "Unlimited projects",
      "No watermark",
      "Priority generation queue",
      "Reference library (cross-project)",
      "All 3 LaTeX templates",
    ],
    cta: "Start with Pro",
    href: "/signup?plan=pro",
    highlight: true,
  },
  {
    name: "Team",
    price: "Coming soon",
    description: "Shared workspace, team templates, and billing.",
    features: [
      "Everything in Pro",
      "Shared reference library",
      "Team templates",
      "Consolidated billing",
    ],
    cta: "Join waitlist",
    href: "mailto:hello@report-gen.com",
    highlight: false,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-20 bg-slate-50">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">Pricing</h2>
        <p className="text-slate-500 text-center mb-12 max-w-md mx-auto">
          Start free. Upgrade when you&apos;re ready to generate without limits.
        </p>

        <div className="grid sm:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl border bg-white p-6 flex flex-col gap-6 ${
                plan.highlight
                  ? "border-blue-500 ring-1 ring-blue-500"
                  : "border-slate-200"
              }`}
            >
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold text-slate-900">{plan.name}</span>
                  {plan.highlight && (
                    <Badge className="bg-blue-500 text-white text-xs">Most popular</Badge>
                  )}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900">{plan.price}</span>
                  {plan.per && <span className="text-slate-500 text-sm">{plan.per}</span>}
                </div>
                <p className="text-sm text-slate-500 mt-1">{plan.description}</p>
              </div>

              <ul className="space-y-2 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="text-blue-500 mt-0.5">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <Link href={plan.href}>
                <Button
                  className={`w-full ${plan.highlight ? "bg-blue-500 hover:bg-blue-600 text-white" : ""}`}
                  variant={plan.highlight ? "default" : "outline"}
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
