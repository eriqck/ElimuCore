import Link from "next/link";
import type { ReactNode } from "react";
import { gradeOptions, learningAreas } from "@/lib/resource-filters";

type ResourceLibraryBrowserProps = {
  grade?: string;
  subject?: string;
  searchTerm?: string;
  category?: string;
  level?: string;
  children?: ReactNode;
  minimal?: boolean;
};

function SearchIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function EmptyState({ minimal }: { minimal: boolean }) {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center py-12 text-center">
      {!minimal ? <SearchIcon className="h-7 w-7 text-[#8b1038]" /> : null}
      <h2 className="font-display mt-5 text-xl font-semibold text-[#172a45] sm:text-2xl">
        No published resources in this filter yet
      </h2>
      {!minimal ? (
        <p className="mt-3 text-xs text-slate-500">
          Try another grade or learning area. New materials are added as they
          are reviewed.
        </p>
      ) : null}
    </div>
  );
}

export function ResourceLibraryBrowser({
  grade = "grade-4",
  subject = "",
  searchTerm = "",
  category = "",
  level = "",
  children,
  minimal = false
}: ResourceLibraryBrowserProps) {
  const createSubjectHref = (nextSubject: string) => {
    const nextParams = new URLSearchParams();
    nextParams.set("grade", grade);

    if (searchTerm) {
      nextParams.set("q", searchTerm);
    }

    if (category) {
      nextParams.set("category", category);
    }

    if (level) {
      nextParams.set("level", level);
    }

    if (nextSubject && nextSubject !== subject) {
      nextParams.set("subject", nextSubject);
    }

    return `/resources?${nextParams.toString()}`;
  };

  const hasActiveFilters = Boolean(searchTerm || subject || category || level);
  const resetParams = new URLSearchParams({ grade });

  return (
    <section
      id="resource-library"
      className="mx-auto max-w-[1180px] border-x border-slate-200 px-5 py-8 sm:px-8 lg:px-12"
    >
      <div className="flex items-end justify-between gap-6">
        <div>
          {!minimal ? (
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#2764f5]">
              The Kurevise learning library
            </p>
          ) : null}
          <h2 className="font-display mt-3 text-3xl tracking-tight text-[#172a45] sm:text-4xl">
            {minimal ? (
              "Learning resources"
            ) : (
              <>
                Find your next{" "}
                <span className="italic text-[#2764f5]">learning win.</span>
              </>
            )}
          </h2>
          {!minimal ? (
            <p className="mt-2 text-xs text-slate-500 sm:text-sm">
              Choose a grade, select a learning area and explore resources by
              topic.
            </p>
          ) : null}
        </div>
        {!minimal ? (
          <div className="hidden text-right sm:block">
            <p className="font-display text-3xl text-[#8b1038]">14</p>
            <p className="text-[10px] text-slate-500">learning levels</p>
          </div>
        ) : null}
      </div>

      <form
        action="/resources"
        method="get"
        className="mt-8 grid gap-3 rounded-xl border border-[#d1ddff] bg-[#f0f4ff] p-4 sm:grid-cols-2 lg:grid-cols-[190px_220px_minmax(0,1fr)] lg:gap-3 lg:p-4"
      >
        <div>
          <label
            htmlFor="grade"
            className="mb-1.5 block text-[11px] font-semibold text-slate-700"
          >
            Grade / level
          </label>
          <select
            id="grade"
            name="grade"
            defaultValue={grade}
            className="h-11 w-full rounded-lg border border-[#ccdaff] bg-white px-3 text-xs text-slate-800 outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
          >
            {gradeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="subject"
            className="mb-1.5 block text-[11px] font-semibold text-slate-700"
          >
            Learning area
          </label>
          <select
            id="subject"
            name="subject"
            defaultValue={subject}
            className="h-11 w-full rounded-lg border border-[#ccdaff] bg-white px-3 text-xs text-slate-800 outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All learning areas</option>
            {learningAreas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="q"
            className="mb-1.5 block text-[11px] font-semibold text-slate-700"
          >
            Search topic or resource
          </label>
          <div className="flex h-11 overflow-hidden rounded-lg border border-[#ccdaff] bg-white focus-within:border-[#2764f5] focus-within:ring-2 focus-within:ring-blue-100">
            {!minimal ? (
              <span className="flex items-center pl-3 text-[#8b1038]" aria-hidden="true">
                <SearchIcon />
              </span>
            ) : null}
            <input
              id="q"
              name="q"
              defaultValue={searchTerm}
              placeholder={minimal ? undefined : "e.g. fractions, reading, matter..."}
              className="min-w-0 flex-1 px-3 text-xs text-slate-800 outline-none placeholder:text-slate-400"
            />
            {category ? (
              <input type="hidden" name="category" value={category} />
            ) : null}
            {level ? <input type="hidden" name="level" value={level} /> : null}
            <button
              type="submit"
              aria-label="Search resources"
              className={`m-1 grid shrink-0 place-items-center rounded-md bg-[#2764f5] text-white transition hover:bg-[#1d53d5] ${
                minimal ? "px-3 text-[10px] font-semibold" : "w-9"
              }`}
            >
              {minimal ? "Search" : <span aria-hidden="true">→</span>}
            </button>
          </div>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {learningAreas.slice(0, 7).map((area) => (
          <Link
            key={area}
            href={createSubjectHref(area)}
            className={`rounded-full border px-3 py-1.5 text-[10px] transition ${
              area === subject
                ? "border-[#2764f5] bg-blue-50 text-[#245ee5]"
                : "border-slate-200 bg-white text-slate-500 hover:border-[#b8ccff] hover:text-[#245ee5]"
            }`}
          >
            {area}
          </Link>
        ))}
        {hasActiveFilters ? (
          <Link
            href={`/resources?${resetParams.toString()}`}
            className="rounded-full border border-slate-200 px-3 py-1.5 text-[10px] font-semibold text-slate-500 transition hover:border-[#b8ccff] hover:text-[#245ee5]"
          >
            Clear filters
          </Link>
        ) : null}
      </div>

      {children ?? <EmptyState minimal={minimal} />}
    </section>
  );
}
