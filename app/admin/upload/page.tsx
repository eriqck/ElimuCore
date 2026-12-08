import Link from "next/link";
import type { Metadata } from "next";
import { requireAdminMember } from "@/lib/admin";
import { gradeOptions, learningAreas } from "@/lib/resource-filters";
import { getLibraryFilters } from "@/lib/resources";
import { createAdminResourceDraftClient } from "@/lib/supabase/admin";
import { approveResourceDraft, createResourceDraft } from "./actions";

type AdminUploadPageProps = {
  searchParams?: Promise<{
    saved?: string;
    approved?: string;
    error?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Upload a resource",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

export default async function AdminUploadPage({
  searchParams
}: AdminUploadPageProps) {
  await requireAdminMember("/admin/upload");
  const [params, filters] = await Promise.all([
    searchParams ??
      Promise.resolve({ saved: undefined, approved: undefined, error: undefined }),
    getLibraryFilters()
  ]);
  const { data: drafts, error: draftsError } = await createAdminResourceDraftClient()
    .from("resources")
    .select(
      "id, slug, title, school_level_slug, category_slug, subject, created_at"
    )
    .eq("published", false)
    .order("created_at", { ascending: false });

  if (draftsError) {
    throw new Error(`Could not load saved resource drafts: ${draftsError.message}`);
  }

  const error = typeof params.error === "string" ? params.error : "";
  const saved = params.saved === "1";
  const approved = params.approved === "1";

  return (
    <main className="min-h-screen bg-white px-5 py-5 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-[1050px]">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-[#2764f5]"
        >
          <span aria-hidden="true">←</span> Admin overview
        </Link>

        <section className="mt-4 max-w-[650px] rounded-xl border border-violet-200 border-t-[5px] border-t-[#8054e9] bg-[#fdfcff] p-5 shadow-[0_14px_36px_rgba(87,68,156,0.08)] sm:p-7">
          <h1 className="font-display text-2xl font-semibold text-[#5b35bd] sm:text-3xl">
            Create a curriculum resource
          </h1>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            New items are saved as drafts until reviewed and published.
          </p>

          {saved ? (
            <div
              role="status"
              className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
            >
              Draft saved. You can continue adding resources.
            </div>
          ) : null}
          {approved ? (
            <div
              role="status"
              className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
            >
              Draft approved and published in its category.
            </div>
          ) : null}
          {error ? (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
            >
              {error === "invalid"
                ? "Check the title, grade, learning area, resource type, and description, then try again."
                : error === "approve"
                  ? "The draft could not be approved. It may have already been approved; refresh and check the list."
                  : "The draft could not be saved. Please try again or contact support."}
            </div>
          ) : null}

          <form action={createResourceDraft} className="mt-5 grid gap-3">
            <label className="sr-only" htmlFor="title">
              Resource title
            </label>
            <input
              id="title"
              name="title"
              required
              minLength={3}
              maxLength={180}
              placeholder="Resource title"
              className="h-11 rounded-lg border border-violet-200 bg-white px-3 text-xs text-slate-800 outline-none transition focus:border-[#8054e9] focus:ring-2 focus:ring-violet-100"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="sr-only" htmlFor="grade">
                Grade
              </label>
              <select
                id="grade"
                name="grade"
                required
                defaultValue="grade-4"
                className="h-11 rounded-lg border border-violet-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-[#8054e9] focus:ring-2 focus:ring-violet-100"
              >
                {gradeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="subject">
                Learning area
              </label>
              <select
                id="subject"
                name="subject"
                required
                defaultValue="Mathematics"
                className="h-11 rounded-lg border border-violet-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-[#8054e9] focus:ring-2 focus:ring-violet-100"
              >
                {learningAreas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <label className="sr-only" htmlFor="category">
              Resource type
            </label>
            <select
              id="category"
              name="category"
              required
              defaultValue={
                filters.categories.find((category) => category.slug === "notes")
                  ?.slug ?? filters.categories[0]?.slug
              }
              className="h-11 rounded-lg border border-violet-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-[#8054e9] focus:ring-2 focus:ring-violet-100"
            >
              {filters.categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.slug === "notes" ? "Lesson notes" : category.name}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="description">
              Short description and topic
            </label>
            <textarea
              id="description"
              name="description"
              required
              maxLength={5000}
              placeholder="Short description and topic..."
              className="min-h-[100px] resize-y rounded-lg border border-violet-200 bg-white px-3 py-3 text-xs text-slate-800 outline-none transition focus:border-[#8054e9] focus:ring-2 focus:ring-violet-100"
            />

            <button
              type="submit"
              className="mt-0.5 flex h-11 items-center justify-center gap-3 rounded-lg bg-[#8054e9] px-4 text-xs font-bold text-white shadow-[0_12px_24px_rgba(128,84,233,0.2)] transition hover:bg-[#6e43d3]"
            >
              Save draft <span aria-hidden="true">→</span>
            </button>
          </form>
        </section>

        <section
          id="drafts"
          className="mt-6 scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8054e9]">
                Resource management
              </p>
              <h2 className="font-display mt-2 text-2xl font-semibold text-[#172a45]">
                Saved drafts
              </h2>
            </div>
            <p className="text-xs font-semibold text-slate-500">
              {drafts.length} draft{drafts.length === 1 ? "" : "s"}
            </p>
          </div>

          {drafts.length > 0 ? (
            <ul className="mt-5 divide-y divide-slate-100">
              {drafts.map((draft) => {
                const level =
                  filters.levels.find(
                    (item) => item.slug === draft.school_level_slug
                  )?.title ?? draft.school_level_slug;
                const category =
                  filters.categories.find(
                    (item) => item.slug === draft.category_slug
                  )?.name ?? draft.category_slug;

                return (
                  <li
                    key={draft.id}
                    className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-semibold text-slate-900">
                        {draft.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">
                        {level} · {draft.subject} · {category}
                      </p>
                      <p className="mt-1 break-all font-mono text-[10px] text-slate-400">
                        {draft.slug}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                        Draft
                      </span>
                      <time
                        dateTime={draft.created_at}
                        className="text-xs text-slate-500"
                      >
                        {new Intl.DateTimeFormat("en-KE", {
                          dateStyle: "medium"
                        }).format(new Date(draft.created_at))}
                      </time>
                      <form action={approveResourceDraft}>
                        <input
                          type="hidden"
                          name="resource_id"
                          value={draft.id}
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                      </form>
                      <Link
                        href={`/admin/resources/${draft.id}`}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-[#c6d6ff] hover:text-[#245ee5]"
                      >
                        Edit
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">
              No saved drafts yet. Resources you save will appear here.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
