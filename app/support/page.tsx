import type { Metadata } from "next";
import Link from "next/link";

const supportSteps = [
  "Create your Kurevise account",
  "Choose a membership plan",
  "Open self-learning classes, Scheme Bot, or premium materials",
  "Download or use the tools you need"
] as const;

export const metadata: Metadata = {
  title: "Kurevise Support",
  description:
    "Get help using Kurevise membership, resources, self-learning classes, and Scheme Bot."
};

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-[#f4f8ff] px-4 py-10 text-[#172a45] sm:px-6 lg:px-8">
      <section className="mx-auto max-w-5xl rounded-2xl border border-[#dce6f8] bg-white p-6 shadow-[0_18px_45px_rgba(23,42,69,0.07)] sm:p-10">
        <p className="brand-kicker text-sm font-bold uppercase tracking-[0.24em]">
          Support
        </p>
        <h1 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[#172a45] sm:text-5xl">
          Getting started with Kurevise
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600">
          Use Kurevise to access premium materials, self-learning junior
          classes, and Scheme Bot support with a clear step-by-step flow.
        </p>

        <div className="mt-8 grid gap-4">
          {supportSteps.map((step, index) => (
            <article
              key={step}
              className="flex items-start gap-4 rounded-xl border border-slate-200 bg-[#f8faff] p-4 shadow-sm sm:p-5"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2764f5] text-sm font-bold text-white">
                {index + 1}
              </span>
              <p className="pt-1 text-base font-medium text-slate-800">{step}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="brand-button-primary rounded-2xl px-5 py-3 text-sm font-semibold text-white transition"
          >
            Login
          </Link>
          <Link
            href="/scheme-bot"
            className="brand-button-secondary rounded-2xl px-5 py-3 text-sm font-semibold transition"
          >
            Open Scheme Bot
          </Link>
        </div>
      </section>
    </main>
  );
}
