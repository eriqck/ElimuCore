import Link from "next/link";
import type { Resource } from "@/lib/types";

type ResourceCardProps = {
  resource: Resource;
};

const categoryAccents: Record<string, string> = {
  exams: "#f4a51c",
  "past-papers": "#2764f5",
  assignments: "#00a9a4",
  "topical-questions": "#8b1038",
  "lesson-plans": "#8054e9",
  "schemes-of-work": "#00a9a4",
  setbooks: "#e83e8c"
};

export function ResourceCard({ resource }: ResourceCardProps) {
  const accessLabel =
    resource.access === "Premium" ? "Member Access" : "Free Preview";
  const accentColor = categoryAccents[resource.categorySlug] ?? "#2764f5";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_22px_rgba(23,42,69,0.07)] transition duration-300 hover:-translate-y-1 hover:border-[#bfd0ff] hover:shadow-[0_22px_46px_rgba(39,100,245,0.18)]">
      <div
        className="relative flex h-36 flex-col justify-between overflow-hidden px-5 py-4 sm:px-6"
        style={
          resource.coverImageUrl
            ? undefined
            : {
                background: `linear-gradient(135deg, ${accentColor} 0%, #172a45 100%)`
              }
        }
      >
        {resource.coverImageUrl ? (
          <span
            role="img"
            aria-label={`Cover photo for ${resource.title}`}
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url("${resource.coverImageUrl}")`
            }}
          />
        ) : null}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#172a45]/90 via-[#172a45]/35 to-transparent"
        />
        <span
          aria-hidden="true"
          className="absolute -right-10 -top-16 h-40 w-40 rounded-full border-[18px] border-white/10 transition duration-300 group-hover:scale-110"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-16 right-16 h-32 w-32 rotate-45 rounded-3xl bg-white/10"
        />
        <div className="relative z-10 flex items-start justify-between gap-3">
          <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white ring-1 ring-white/25 backdrop-blur-sm">
            {resource.level}
          </span>
        </div>
        <div className="relative z-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75">
            {resource.category}
          </p>
          <p className="font-display mt-1 text-2xl font-semibold leading-tight text-white">
            {resource.subject}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-start gap-2">
          <span className="rounded-full bg-[#edf6f5] px-3 py-1 text-center text-[10px] font-bold uppercase tracking-[0.16em] text-[#26756e]">
            {accessLabel}
          </span>
        </div>

        <div className="mt-4 flex-1 text-left">
          <h2 className="text-lg font-semibold leading-snug tracking-tight text-[#172a45] sm:text-xl">
            {resource.title}
          </h2>
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
            {resource.summary}
          </p>
        </div>

        <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-blue-100 bg-[#f1f6ff] px-4 py-3">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5876bd]">
              Subject
            </span>
            <span className="mt-1 block text-sm font-medium text-slate-700">
              {resource.subject}
            </span>
          </div>
          <div className="rounded-xl border border-teal-100 bg-[#effbf9] px-4 py-3">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#428c84]">
              Format
            </span>
            <span className="mt-1 block text-sm font-medium text-slate-700">
              {resource.format}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
          <p className="text-sm text-slate-500">
            {resource.year ? `${resource.year} edition` : "Always available"}
          </p>
          <Link
            href={`/resources/${resource.slug}`}
            aria-label={`Open ${resource.title}`}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2764f5] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(39,100,245,0.2)] transition hover:bg-[#1d53d5] hover:shadow-[0_12px_24px_rgba(39,100,245,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2764f5]"
          >
            Open <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
