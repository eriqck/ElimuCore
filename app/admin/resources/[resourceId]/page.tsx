import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminMember } from "@/lib/admin";
import { getLibraryFilters, getResourceCoverImageUrl } from "@/lib/resources";
import { learningAreas } from "@/lib/resource-filters";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ResourceFile, ResourceFileKind } from "@/lib/types";
import { ResourceCoverEditor } from "./resource-cover-editor";
import { ResourceFileManager } from "./resource-file-manager";
import { saveResourceDetails } from "../actions";

type AdminResourceEditPageProps = {
  params: Promise<{
    resourceId: string;
  }>;
  searchParams?: Promise<{
    saved?: string;
    error?: string;
  }>;
};

type AdminResourceRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  school_level_slug: string;
  category_slug: string;
  subject: string;
  access: string;
  format: string;
  resource_year: number | null;
  term: string | null;
  featured: boolean;
  published: boolean;
  cover_image_path: string | null;
};

type ResourceFileRow = {
  id: string;
  label: string;
  file_kind: string;
  bucket_path: string;
  mime_type: string | null;
  file_size_bytes: number | null;
  created_at: string | null;
};

const resourceFileKinds: ResourceFileKind[] = [
  "download",
  "paper",
  "marking-scheme",
  "notes",
  "zip",
  "link"
];

export const metadata: Metadata = {
  title: "Edit resource",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

function getFileSizeLabel(bytes: number | null) {
  if (!bytes || bytes <= 0) {
    return null;
  }

  if (bytes < 1024 * 1024) {
    return `${Math.ceil(bytes / 1024)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getMessage(error: string) {
  switch (error) {
    case "invalid":
      return "Check the resource details and try again.";
    case "cover":
      return "The cover photo could not be saved. Re-upload it and try again.";
    case "save":
      return "Resource details could not be saved. Please try again.";
    default:
      return "";
  }
}

export default async function AdminResourceEditPage({
  params,
  searchParams
}: AdminResourceEditPageProps) {
  const { resourceId } = await params;
  await requireAdminMember(`/admin/resources/${resourceId}`);

  const [filters, queryParams, resourceResponse] = await Promise.all([
    getLibraryFilters(),
    searchParams ?? Promise.resolve({ saved: undefined, error: undefined }),
    createAdminClient()
      .from("resources")
      .select(
        "id, slug, title, summary, description, school_level_slug, category_slug, subject, access, format, resource_year, term, featured, published, cover_image_path"
      )
      .eq("id", resourceId)
      .maybeSingle()
  ]);

  if (resourceResponse.error) {
    throw new Error(
      `Could not load resource for editing: ${resourceResponse.error.message}`
    );
  }

  if (!resourceResponse.data) {
    notFound();
  }

  const resource = resourceResponse.data as AdminResourceRow;
  const adminClient = createAdminClient();
  const { data: fileData, error: fileError } = await adminClient
    .from("resource_files")
    .select(
      "id, label, file_kind, bucket_path, mime_type, file_size_bytes, created_at"
    )
    .eq("resource_id", resource.id)
    .order("created_at", { ascending: true });

  if (fileError) {
    throw new Error(
      `Could not load resource attachments: ${fileError.message}`
    );
  }

  const files = ((fileData ?? []) as ResourceFileRow[]).map(
    (file): ResourceFile => ({
      id: file.id,
      label: file.label,
      fileKind: resourceFileKinds.includes(file.file_kind as ResourceFileKind)
        ? (file.file_kind as ResourceFileKind)
        : "download",
      bucketPath: file.bucket_path,
      mimeType: file.mime_type,
      fileSizeBytes: file.file_size_bytes,
      fileSizeLabel: getFileSizeLabel(file.file_size_bytes),
      createdAt: file.created_at
    })
  );

  const subjects = Array.from(
    new Set([resource.subject, ...learningAreas, "All Subjects", "Mixed Subjects"])
  );
  const message = getMessage(
    typeof queryParams.error === "string" ? queryParams.error : ""
  );
  const saved =
    typeof queryParams.saved === "string" ? queryParams.saved : "";

  return (
    <main className="min-h-screen bg-[#f7f9fc] px-4 py-6 text-[#172a45] sm:px-6 lg:px-10">
      <section className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/resources"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#2764f5]"
          >
            <span aria-hidden="true">←</span> All materials
          </Link>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
              resource.published
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {resource.published ? "Published" : "Draft"}
          </span>
        </div>

        <h1 className="font-display mt-5 break-words text-3xl font-semibold tracking-tight sm:text-4xl">
          Edit material
        </h1>
        <p className="mt-2 break-all text-xs text-slate-500">
          {resource.slug}
        </p>

        {saved ? (
          <div
            role="status"
            className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            {saved === "cover"
              ? "Cover photo updated."
              : "Material details saved."}
          </div>
        ) : null}
        {message ? (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {message}
          </div>
        ) : null}

        <form
          action={saveResourceDetails}
          className="mt-6 grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <input type="hidden" name="resource_id" value={resource.id} />

          <div>
            <label
              htmlFor="title"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Title
            </label>
            <input
              id="title"
              name="title"
              required
              minLength={3}
              maxLength={180}
              defaultValue={resource.title}
              className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="summary"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Short description
            </label>
            <textarea
              id="summary"
              name="summary"
              maxLength={1000}
              rows={3}
              defaultValue={resource.summary}
              className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm leading-6 outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Full description
            </label>
            <textarea
              id="description"
              name="description"
              required
              maxLength={5000}
              rows={7}
              defaultValue={resource.description}
              className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm leading-6 outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="school_level_slug"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Grade / level
              </label>
              <select
                id="school_level_slug"
                name="school_level_slug"
                defaultValue={resource.school_level_slug}
                required
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
              >
                {filters.levels.map((level) => (
                  <option key={level.slug} value={level.slug}>
                    {level.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="category_slug"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Resource type
              </label>
              <select
                id="category_slug"
                name="category_slug"
                defaultValue={resource.category_slug}
                required
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
              >
                {filters.categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="subject"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Learning area
              </label>
              <input
                id="subject"
                name="subject"
                list="resource-subjects"
                required
                maxLength={100}
                defaultValue={resource.subject}
                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
              />
              <datalist id="resource-subjects">
                {subjects.map((subject) => (
                  <option key={subject} value={subject} />
                ))}
              </datalist>
            </div>
            <div>
              <label
                htmlFor="access"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Access
              </label>
              <select
                id="access"
                name="access"
                defaultValue={resource.access}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
              >
                <option value="premium">Premium membership</option>
                <option value="free">Free access</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="format"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Format
              </label>
              <input
                id="format"
                name="format"
                required
                maxLength={80}
                defaultValue={resource.format}
                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label
                htmlFor="resource_year"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Year
              </label>
              <input
                id="resource_year"
                name="resource_year"
                type="number"
                min={1900}
                max={2200}
                defaultValue={resource.resource_year ?? ""}
                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label
                htmlFor="term"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Term
              </label>
              <input
                id="term"
                name="term"
                maxLength={80}
                defaultValue={resource.term ?? ""}
                className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={resource.featured}
              className="h-4 w-4 accent-[#2764f5]"
            />
            Feature this material
          </label>

          <button
            type="submit"
            className="w-fit rounded-lg bg-[#2764f5] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1d53d5]"
          >
            Save details
          </button>
        </form>

        <section
          id="cover"
          className="mt-6 scroll-mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <h2 className="text-xl font-bold text-slate-950">Cover photo</h2>
          <p className="mt-1 text-sm text-slate-600">
            Upload a JPG, PNG, or WebP cover image (up to 2 MB). It will appear
            on the public resource card and detail page.
          </p>
          <ResourceCoverEditor
            resourceId={resource.id}
            currentPath={resource.cover_image_path}
            currentUrl={getResourceCoverImageUrl(resource.cover_image_path)}
          />
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold text-slate-950">
            Downloadable files
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Attach PDF materials for members. Premium files stay in private
            storage and are delivered through protected download links.
          </p>
          <ResourceFileManager
            resourceId={resource.id}
            initialFiles={files}
          />
        </section>
      </section>
    </main>
  );
}
