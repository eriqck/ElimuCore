import Link from "next/link";
import type { ReactNode } from "react";
import type { CategoryFilter } from "@/lib/types";
import { getGradeLabel, gradeOptions, learningAreas } from "@/lib/resource-filters";

type ResourceLibraryBrowserProps = {
  grade?: string;
  subject?: string;
  searchTerm?: string;
  category?: string;
  level?: string;
  children?: ReactNode;
  categories?: CategoryFilter[];
  resultCount?: number;
  minimal?: boolean;
};

function EmptyState() {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
      <h2 className="font-display text-xl font-semibold text-[#172a45] sm:text-2xl">
        No resources match these filters
      </h2>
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
  categories = [],
  resultCount = 0,
  minimal = false
}: ResourceLibraryBrowserProps) {
  const gradeTitle = getGradeLabel(grade) || "All grades";
  const effectiveLevel =
    gradeOptions.find((option) => option.value === grade)?.levelSlug || level;
  const categoryLabel =
    categories.find((option) => option.slug === category)?.name || category;
  const hasActiveFilters = Boolean(searchTerm || subject || category);
  const resetParams = new URLSearchParams({ grade });
  const libraryPath = minimal ? "/" : "/resources";

  if (effectiveLevel) {
    resetParams.set("level", effectiveLevel);
  }

  const createSubjectHref = (nextSubject: string) => {
    const nextParams = new URLSearchParams();
    nextParams.set("grade", grade);

    if (searchTerm) {
      nextParams.set("q", searchTerm);
    }

    if (category) {
      nextParams.set("category", category);
    }

    if (effectiveLevel) {
      nextParams.set("level", effectiveLevel);
    }

    if (nextSubject && nextSubject !== subject) {
      nextParams.set("subject", nextSubject);
    }

    return `${libraryPath}?${nextParams.toString()}`;
  };

  const gradeField = (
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
        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none transition focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
      >
        {gradeOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  const subjectSelect = (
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
        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none transition focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
      >
        <option value="">All learning areas</option>
        {learningAreas.map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </select>
    </div>
  );

  const searchField = (
    <div>
      <label
        htmlFor="q"
        className="mb-1.5 block text-[11px] font-semibold text-slate-700"
      >
        Search resources
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={searchTerm}
        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );

  return (
    <section
      id="resource-library"
      className={`mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8 ${
        minimal ? "max-w-[1180px]" : "max-w-[1380px]"
      }`}
    >
      {minimal ? (
        <>
          <h2 className="font-display text-3xl tracking-tight text-[#172a45] sm:text-4xl">
            Learning resources
          </h2>
          <form
            action={libraryPath}
            method="get"
            className="mt-6 grid gap-3 rounded-2xl border border-[#d1ddff] bg-[#f0f4ff] p-4 sm:grid-cols-2 lg:grid-cols-[190px_220px_minmax(0,1fr)_auto]"
          >
            {gradeField}
            {subjectSelect}
            {searchField}
            {category ? (
              <input type="hidden" name="category" value={category} />
            ) : null}
            {effectiveLevel ? (
              <input type="hidden" name="level" value={effectiveLevel} />
            ) : null}
            <button
              type="submit"
              className="h-11 self-end rounded-lg bg-[#2764f5] px-4 text-xs font-bold text-white transition hover:bg-[#1d53d5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2764f5]"
            >
              Search
            </button>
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
                href={`${libraryPath}?${resetParams.toString()}`}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-[10px] font-semibold text-slate-500 transition hover:border-[#b8ccff] hover:text-[#245ee5]"
              >
                Clear filters
              </Link>
            ) : null}
          </div>

          <div className="mt-8">{children ?? <EmptyState />}</div>
        </>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:gap-8">
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(23,42,69,0.06)] sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-[#172a45]">
                Filters
              </h2>
              {hasActiveFilters ? (
                <Link
                  href={`/resources?${resetParams.toString()}`}
                  className="text-xs font-semibold text-[#2764f5] hover:underline"
                >
                  Clear all
                </Link>
              ) : null}
            </div>

            <form action="/resources" method="get" className="mt-5 space-y-5">
              {gradeField}
              {effectiveLevel ? (
                <input type="hidden" name="level" value={effectiveLevel} />
              ) : null}

              <fieldset className="border-t border-slate-100 pt-4">
                <legend className="mb-3 text-xs font-bold text-[#172a45]">
                  Learning area
                </legend>
                <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                    <input
                      type="radio"
                      name="subject"
                      value=""
                      defaultChecked={!subject}
                      className="accent-[#2764f5]"
                    />
                    All learning areas
                  </label>
                  {learningAreas.map((area) => (
                    <label
                      key={area}
                      className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 transition hover:text-[#245ee5]"
                    >
                      <input
                        type="radio"
                        name="subject"
                        value={area}
                        defaultChecked={subject === area}
                        className="accent-[#2764f5]"
                      />
                      {area}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="border-t border-slate-100 pt-4">
                <legend className="mb-3 text-xs font-bold text-[#172a45]">
                  Resource type
                </legend>
                <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                    <input
                      type="radio"
                      name="category"
                      value=""
                      defaultChecked={!category}
                      className="accent-[#2764f5]"
                    />
                    All resource types
                  </label>
                  {categories.map((option) => (
                    <label
                      key={option.slug}
                      className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 transition hover:text-[#245ee5]"
                    >
                      <input
                        type="radio"
                        name="category"
                        value={option.slug}
                        defaultChecked={category === option.slug}
                        className="accent-[#2764f5]"
                      />
                      {option.name}
                    </label>
                  ))}
                </div>
              </fieldset>

              {searchField}
              <button
                type="submit"
                className="w-full rounded-lg bg-[#2764f5] px-4 py-3 text-sm font-bold text-white shadow-[0_8px_18px_rgba(39,100,245,0.2)] transition hover:bg-[#1d53d5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2764f5]"
              >
                Apply filters
              </button>
            </form>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2764f5]">
                  Resource library
                </p>
                <h1 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#172a45] sm:text-3xl">
                  {gradeTitle} resources{" "}
                  <span className="text-slate-400">({resultCount})</span>
                </h1>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                {resultCount} results
              </span>
            </div>

            {subject || category || searchTerm ? (
              <div className="mb-5 flex flex-wrap gap-2">
                {subject ? (
                  <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-[#245ee5]">
                    {subject}
                  </span>
                ) : null}
                {category ? (
                  <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
                    {categoryLabel}
                  </span>
                ) : null}
                {searchTerm ? (
                  <span className="max-w-full truncate rounded-full bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800">
                    “{searchTerm}”
                  </span>
                ) : null}
              </div>
            ) : null}

            {children ?? <EmptyState />}
          </div>
        </div>
      )}
    </section>
  );
}
