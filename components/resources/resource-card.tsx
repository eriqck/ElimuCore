import Link from "next/link";
import type { Resource } from "@/lib/types";

type ResourceCardProps = {
  resource: Resource;
};

export function ResourceCard({ resource }: ResourceCardProps) {
  const accessLabel =
    resource.access === "Premium" ? "Member Access" : "Free Preview";

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_8px_rgba(23,42,69,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c5d5ff] hover:shadow-[0_16px_34px_rgba(23,42,69,0.1)] sm:p-6">
      <div className="flex flex-wrap items-center justify-start gap-2">
        <span className="rounded-full bg-[#f0f5ff] px-3 py-1 text-center text-[10px] font-bold uppercase tracking-[0.16em] text-[#245ee5]">
          {resource.level}
        </span>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-center text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700">
          {resource.category}
        </span>
        <span className="rounded-full bg-stone-100 px-3 py-1 text-center text-[10px] font-bold uppercase tracking-[0.16em] text-stone-600">
          {accessLabel}
        </span>
      </div>

      <div className="mt-5 flex-1 text-left">
        <h2 className="text-lg font-semibold leading-snug tracking-tight text-[#172a45] sm:text-xl">
          {resource.title}
        </h2>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
          {resource.summary}
        </p>
      </div>

      <div className="mt-6 grid gap-3 text-sm text-slate-500 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 px-4 py-3">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Subject
          </span>
          <span className="mt-1 block text-sm font-medium text-slate-700">
            {resource.subject}
          </span>
        </div>
        <div className="rounded-xl bg-slate-50 px-4 py-3">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Format
          </span>
          <span className="mt-1 block text-sm font-medium text-slate-700">
            {resource.format}
          </span>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-500">
          {resource.year ? `${resource.year} edition` : "Always available"}
        </p>
        <Link
          href={`/resources/${resource.slug}`}
          aria-label={`Open ${resource.title}`}
          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-[#245ee5] transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2764f5]"
        >
          Open <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
