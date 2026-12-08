import Link from "next/link";
import type { Metadata } from "next";
import { requireAdminMember } from "@/lib/admin";
import { getLibraryFilters, getResourceCoverImageUrl } from "@/lib/resources";
import { createAdminClient } from "@/lib/supabase/admin";

type AdminResourceRow = {
  id: string;
  slug: string;
  title: string;
  school_level_slug: string;
  category_slug: string;
  subject: string;
  access: string;
  published: boolean;
  cover_image_path: string | null;
  updated_at: string;
};

export const metadata: Metadata = {
  title: "Manage resources",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

export default async function AdminResourcesPage() {
  await requireAdminMember("/admin/resources");
  const [filters, response] = await Promise.all([
    getLibraryFilters(),
    createAdminClient()
      .from("resources")
      .select(
        "id, slug, title, school_level_slug, category_slug, subject, access, published, cover_image_path, updated_at"
      )
      .order("updated_at", { ascending: false })
      .limit(1000)
  ]);

  if (response.error) {
    throw new Error(`Could not load resource management list: ${response.error.message}`);
  }

  const resources = (response.data ?? []) as AdminResourceRow[];

  return (
    <main className="min-h-screen bg-[#f7f9fc] px-4 py-6 text-[#172a45] sm:px-6 lg:px-10">
      <section className="mx-auto max-w-5xl">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#2764f5]"
        >
          <span aria-hidden="true">←</span> Admin overview
        </Link>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#2764f5]">
              Resource management
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Materials
            </h1>
          </div>
          <Link
            href="/admin/upload"
            className="rounded-lg bg-[#2764f5] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1d53d5]"
          >
            Add material
          </Link>
        </div>

        <p className="mt-2 text-sm text-slate-600">
          Edit material details, cover photos, and downloadable files. Approve
          drafts from the upload page.
        </p>

        {resources.length > 0 ? (
          <ul className="mt-6 grid gap-3">
            {resources.map((resource) => {
              const level =
                filters.levels.find(
                  (item) => item.slug === resource.school_level_slug
                )?.title ?? resource.school_level_slug;
              const category =
                filters.categories.find(
                  (item) => item.slug === resource.category_slug
                )?.name ?? resource.category_slug;
              const coverUrl = getResourceCoverImageUrl(
                resource.cover_image_path
              );

              return (
                <li
                  key={resource.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5"
                >
                  {coverUrl ? (
                    <div
                      role="img"
                      aria-label={`Cover photo for ${resource.title}`}
                      className="h-24 w-full shrink-0 rounded-xl bg-cover bg-center sm:w-20"
                      style={{ backgroundImage: `url("${coverUrl}")` }}
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="grid h-24 w-full shrink-0 place-items-center rounded-xl bg-[#eef3ff] text-xs font-bold uppercase text-[#2764f5] sm:w-20"
                    >
                      No cover
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="break-words text-base font-bold text-slate-950">
                        {resource.title}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          resource.published
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {resource.published ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {level} · {resource.subject} · {category} ·{" "}
                      {resource.access}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Updated{" "}
                      {new Intl.DateTimeFormat("en-KE", {
                        dateStyle: "medium"
                      }).format(new Date(resource.updated_at))}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    {resource.published ? (
                      <Link
                        href={`/resources/${resource.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-[#c6d6ff] hover:text-[#245ee5]"
                      >
                        Preview
                      </Link>
                    ) : null}
                    <Link
                      href={`/admin/resources/${resource.id}`}
                      className="rounded-lg bg-[#2764f5] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1d53d5]"
                    >
                      Edit
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No materials have been saved yet.
          </p>
        )}
      </section>
    </main>
  );
}
