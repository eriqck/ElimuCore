import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Kurevise",
  description:
    "Learn how Kurevise supports teachers, parents, and learners in Kenya with schemes, assessments, revision materials, and self-learning tools."
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f4f8ff] px-4 py-10 text-[#172a45] sm:px-6 lg:px-8">
      <section className="mx-auto max-w-5xl rounded-2xl border border-[#dce6f8] bg-white p-6 shadow-[0_18px_45px_rgba(23,42,69,0.07)] sm:p-10">
        <p className="brand-kicker text-sm font-bold uppercase tracking-[0.24em]">
          About Kurevise
        </p>
        <h1 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[#172a45] sm:text-5xl">
          One learning platform for teachers, parents, and learners
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600">
          Kurevise gives schools and families in Kenya one place for ready
          schemes of work, assessments, revision materials, notes, and
          self-learning junior classes.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <article className="rounded-xl border border-slate-200 bg-[#f8faff] p-5 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">For teachers</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Access ready schemes, assessments, notes, and planning support
              faster.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-[#f8faff] p-5 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">For parents</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Support home study with trusted revision materials and guided
              self-learning.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-[#f8faff] p-5 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">For learners</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Learn step by step through structured junior classes and revision
              support.
            </p>
          </article>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/classes"
            className="brand-button-primary rounded-2xl px-5 py-3 text-sm font-semibold text-white transition"
          >
            Self-Learning Junior Classes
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
