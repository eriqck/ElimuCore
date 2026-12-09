import Link from "next/link";
import type { Metadata } from "next";
import { getCurrentMemberContext } from "@/lib/membership";

const resourceTypes = [
  { title: "Lesson plans", category: "lesson-plans", color: "#2764f5" },
  { title: "Schemes of work", category: "schemes-of-work", color: "#00b6c8" },
  { title: "Marking schemes", category: "marking-schemes", color: "#8be01d" },
  { title: "Lesson notes", category: "notes", color: "#f43e9a" },
  { title: "Revision questions", category: "topical-questions", color: "#8252f5" }
] as const;

export const metadata: Metadata = {
  title: "For Teachers",
  description:
    "Browse curriculum-aligned classroom resources and membership access for teachers."
};

function TeacherIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
      aria-hidden="true"
    >
      <path d="M2 8.5 12 4l10 4.5-10 4.5L2 8.5Z" />
      <path d="M6 10.5v5c3.5 2.5 8.5 2.5 12 0v-5" />
      <path d="M22 9v6" />
    </svg>
  );
}

export default async function TeachersPage() {
  const memberContext = await getCurrentMemberContext();
  const monthlyPlan = memberContext.plans.find(
    (plan) => plan.durationMonths === 1
  );

  return (
    <main className="min-h-screen bg-white px-5 py-8 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-[1040px]">
        <section>
          <div className="rounded-xl border border-slate-200 border-t-[5px] border-t-[#00a9a4] bg-[#fffaf0] px-6 py-7 sm:px-10 sm:py-10">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="max-w-[660px]">
                <span className="text-[#8b1038]">
                  <TeacherIcon />
                </span>
                <h2 className="font-display mt-3 text-3xl font-semibold text-[#172a45]">
                  Teacher Premium
                </h2>
                <Link
                  href="/account"
                  className="mt-4 inline-flex items-center gap-4 rounded-lg bg-[#2764f5] px-5 py-3 text-xs font-bold text-white shadow-[0_10px_20px_rgba(39,100,245,0.2)] transition hover:bg-[#1d53d5]"
                >
                  View membership options <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="min-w-[155px] bg-[#e7fbf8] px-6 py-5 text-center">
                <p className="font-display text-3xl font-semibold text-[#008d88]">
                  {monthlyPlan ? `KSh ${monthlyPlan.priceKes}` : "Plans"}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">per month</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-xl border border-[#dce8f8] bg-[#f4f8ff] p-6 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2764f5]">
              Teacher document studio
            </p>
            <h2 className="font-display mt-2 text-2xl font-semibold text-[#172a45]">
              Schemes of Work &amp; Lesson Plans
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Create a scheme of work and continue with matching lesson plans
              for your class and subject.
            </p>
          </div>
          <Link
            href="/scheme-bot"
            className="mt-5 inline-flex shrink-0 items-center gap-3 rounded-lg bg-[#2764f5] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1d53d5] sm:mt-0"
          >
            Open document studio <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {resourceTypes.map((resource, index) => (
            <Link
              key={resource.category}
              href={
                resource.category === "lesson-plans" ||
                resource.category === "schemes-of-work"
                  ? "/scheme-bot"
                  : `/resources?category=${resource.category}`
              }
              className="rounded-xl border border-slate-200 border-t-[4px] bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(23,42,69,0.08)]"
              style={{ borderTopColor: resource.color }}
            >
              <span className="font-display text-xs italic text-[#8b1038]">
                0{index + 1}
              </span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#f4a51c"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mt-2 h-5 w-5"
                aria-hidden="true"
              >
                <path d="M5 3.5h14v17l-7-4-7 4v-17Z" />
                <path d="M9 8v4l3-2 3 2V8" />
              </svg>
              <h3 className="font-display mt-2 text-base font-semibold text-[#172a45]">
                {resource.title}
              </h3>
              <p className="mt-1 text-[9px] text-slate-500">
                Browse by grade and learning area
              </p>
            </Link>
          ))}
        </section>

      </div>
    </main>
  );
}
