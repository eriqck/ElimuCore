import Link from "next/link";
import type { Metadata } from "next";
import { requireAdminMember } from "@/lib/admin";
import { gradeOptions, learningAreas } from "@/lib/resource-filters";
import { getLibraryFilters } from "@/lib/resources";
import { createResourceDraft } from "./actions";

type AdminUploadPageProps = {
  searchParams?: Promise<{
    saved?: string;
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
    searchParams ?? Promise.resolve({ saved: undefined, error: undefined }),
    getLibraryFilters()
  ]);
  const error = typeof params.error === "string" ? params.error : "";
  const saved = params.saved === "1";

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
          {error ? (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
            >
              {error === "invalid"
                ? "Check the title, grade, learning area, resource type, and description, then try again."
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
      </div>
    </main>
  );
}
