import type { Metadata } from "next";
import Link from "next/link";

const includedFeatures = [
  "All CBE learning areas",
  "Revision and learning resources",
  "Teacher planning resources",
  "Full access for the selected period"
] as const;

const plans = [
  {
    name: "1 Month",
    price: "KSh 299",
    period: "1 month",
    detail: "Flexible access for learners, families, and teachers.",
    label: "Membership plan",
    accent: "blue"
  },
  {
    name: "6 Months",
    price: "KSh 499",
    period: "6 months",
    detail: "Extended access for steady learning and classroom planning.",
    label: "Popular plan",
    accent: "violet"
  },
  {
    name: "1 Year",
    price: "KSh 999",
    period: "1 year",
    detail: "Best value for long-term learning and teaching support.",
    label: "Annual plan",
    accent: "blue"
  }
] as const;

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "See Kurevise membership pricing for teachers and parents in Kenya."
};

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0 text-emerald-500"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white px-5 pb-12 pt-4 text-[#172a45] sm:px-7 lg:px-10">
      <h1 className="sr-only">Plans and pricing</h1>
      <section className="mx-auto grid max-w-[920px] gap-4 md:grid-cols-2">
        {plans.map((plan, index) => {
          const accent =
            plan.accent === "violet"
              ? {
                  border: "border-t-[#8957f5]",
                  kicker: "text-[#8957f5]",
                  price: "text-[#8957f5]",
                  surface: "from-white to-white"
                }
              : {
                  border: "border-t-[#2764f5]",
                  kicker: "text-[#2764f5]",
                  price: "text-[#2764f5]",
                  surface: "from-[#f0f5ff] to-white"
                };
          const placement =
            index === plans.length - 1
              ? "md:col-span-2 md:mx-auto md:w-[calc(50%-0.5rem)]"
              : "";

          return (
            <article
              key={plan.name}
              className={`flex min-h-[480px] flex-col rounded-xl border border-slate-200 border-t-[5px] bg-gradient-to-b ${accent.border} ${accent.surface} p-6 shadow-[0_12px_30px_rgba(23,42,69,0.07)] sm:p-7 ${placement}`}
            >
              <p
                className={`text-[9px] font-bold uppercase tracking-[0.2em] ${accent.kicker}`}
              >
                {plan.label}
              </p>
              <h2 className="font-display mt-4 text-2xl font-semibold text-[#172a45]">
                {plan.name}
              </h2>
              <div className="mt-4 flex items-baseline gap-2">
                <p className={`font-display text-3xl font-semibold ${accent.price}`}>
                  {plan.price}
                </p>
                <span className="text-[10px] text-slate-500">
                  / {plan.period}
                </span>
              </div>
              <p className="mt-3 text-[10px] text-slate-500">{plan.detail}</p>

              <ul className="mt-6">
                {includedFeatures.map((feature) => (
                  <li
                    key={feature}
                    className="flex min-h-[48px] items-center gap-3 border-b border-slate-200 text-[10px] text-slate-600"
                  >
                    <CheckIcon />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href="/account"
                className="mt-auto flex h-11 items-center justify-center gap-4 rounded-lg bg-[#84cc16] px-4 text-[10px] font-bold text-slate-900 shadow-[0_10px_20px_rgba(132,204,22,0.18)] transition hover:bg-[#75b915]"
              >
                Choose {plan.name.toLowerCase()} plan
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          );
        })}
      </section>
    </main>
  );
}
