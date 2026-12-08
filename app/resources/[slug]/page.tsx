import Link from "next/link";
import type { Metadata } from "next";
import { MarketingEvent } from "@/components/marketing/marketing-event";
import { notFound } from "next/navigation";
import { getCurrentMemberContext, hasPremiumAccess } from "@/lib/membership";
import { getResourceBySlug } from "@/lib/resources";
import type { ResourceFile } from "@/lib/types";

type ResourceDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params
}: ResourceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);

  if (!resource) {
    return {
      title: "Resource not found"
    };
  }

  return {
    title: resource.title,
    description: resource.summary,
    robots: {
      index: false,
      follow: false
    }
  };
}

export default async function ResourceDetailPage({
  params
}: ResourceDetailPageProps) {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  const memberContext = await getCurrentMemberContext();
  const accessLabel =
    resource?.access === "Premium" ? "Member Access" : "Free Preview";

  if (!resource) {
    notFound();
  }

  const canAccessDownloads =
    resource.access !== "Premium" || hasPremiumAccess(memberContext);
  const membershipRequired =
    resource.access === "Premium" && !canAccessDownloads;
  const loginHref = `/login?next=${encodeURIComponent("/account")}`;
  const signupHref = `/signup?next=${encodeURIComponent("/account")}`;

  const formatFileKind = (file: ResourceFile) => {
    if (file.fileKind === "marking-scheme") {
      return "Marking Scheme";
    }

    if (file.fileKind === "paper") {
      return "Past Paper";
    }

    if (file.fileKind === "notes") {
      return "Notes";
    }

    if (file.fileKind === "zip") {
      return "ZIP Bundle";
    }

    if (file.fileKind === "link") {
      return "External Link";
    }

    return "Download";
  };

  return (
    <main className="min-h-screen bg-[#f4f8ff] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <MarketingEvent
        eventName="ViewContent"
        dedupeKey={`resource:${resource.slug}`}
        payload={{
          content_name: resource.title,
          content_category: resource.category,
          content_type: "resource",
          level: resource.level,
          access: resource.access.toLowerCase()
        }}
      />
      <div className="mx-auto max-w-4xl rounded-2xl border border-[#dce6f8] bg-white p-5 shadow-[0_18px_45px_rgba(23,42,69,0.07)] sm:p-8 lg:p-12">
        {resource.coverImageUrl ? (
          <div
            role="img"
            aria-label={`Cover photo for ${resource.title}`}
            className="mb-7 h-56 rounded-2xl bg-cover bg-center sm:h-80"
            style={{
              backgroundImage: `url("${resource.coverImageUrl}")`
            }}
          />
        ) : null}

        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
          <span className="rounded-full bg-[#f0f5ff] px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[#245ee5]">
            {resource.level}
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            {resource.category}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-slate-600">
            {accessLabel}
          </span>
        </div>

        <h1 className="font-display mt-6 break-words text-center text-3xl font-semibold tracking-tight text-[#172a45] sm:text-left sm:text-5xl">
          {resource.title}
        </h1>
        <p className="mt-5 whitespace-pre-line text-center text-lg leading-8 text-slate-600 sm:text-left">
          {resource.description}
        </p>

        <div className="brand-band mt-8 grid gap-4 rounded-[2rem] p-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center sm:text-left">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">
              Subject
            </p>
            <p className="mt-2 text-lg font-bold">{resource.subject}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center sm:text-left">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">
              Year
            </p>
            <p className="mt-2 text-lg font-bold">
              {resource.year ? resource.year : "Flexible"}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center sm:text-left">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">
              Format
            </p>
            <p className="mt-2 text-lg font-bold">{resource.format}</p>
          </div>
        </div>

        <section className="mt-8 rounded-xl border border-slate-200 bg-[#f8faff] p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Available downloads
              </h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                {resource.access === "Premium"
                  ? "Files ready for active members."
                  : "Files available for download."}
              </p>
            </div>
            <p className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-amber-800">
              {resource.files.length} file
              {resource.files.length === 1 ? "" : "s"} attached
            </p>
          </div>

          {resource.files.length > 0 && canAccessDownloads ? (
            <div className="mt-6 grid gap-4">
              {resource.files.map((file) => (
                <article
                  key={file.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-[#2764f5] hover:bg-[#19346e] hover:text-white"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                        <span className="rounded-full bg-[#f0f5ff] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#245ee5]">
                          {formatFileKind(file)}
                        </span>
                        {file.fileSizeLabel ? (
                          <span className="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-700">
                            {file.fileSizeLabel}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-3 text-lg font-bold tracking-tight text-slate-900">
                        {file.label}
                      </h3>
                    </div>

                    <a
                      href={`/api/resources/${resource.slug}/download?file=${encodeURIComponent(file.id)}`}
                      className="brand-button-primary inline-flex w-full justify-center rounded-2xl px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 sm:w-auto"
                    >
                      Download file
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : membershipRequired ? (
            <div className="mt-6 rounded-[1.5rem] border border-amber-200 bg-amber-50 p-5">
              <h3 className="text-lg font-bold tracking-tight text-slate-900">
                Join Kurevise membership to access this material
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-700">
                You can view this resource preview, but an active membership is
                required to download its materials.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {!memberContext.user ? (
                  <>
                    <Link
                      href={signupHref}
                      className="brand-button-primary rounded-2xl px-5 py-3 text-center text-sm font-semibold text-white transition hover:-translate-y-0.5"
                    >
                      Join membership
                    </Link>
                    <Link
                      href={loginHref}
                      className="brand-button-secondary rounded-2xl px-5 py-3 text-center text-sm font-semibold transition"
                    >
                      Sign in
                    </Link>
                  </>
                ) : (
                  <Link
                    href="/account"
                    className="brand-button-primary rounded-2xl px-5 py-3 text-center text-sm font-semibold text-white transition hover:-translate-y-0.5"
                  >
                    Choose a membership plan
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-[1.5rem] border border-dashed border-stone-300 bg-stone-50 p-5">
              <p className="text-sm leading-7 text-slate-600">
                Files will appear here soon.
              </p>
            </div>
          )}
        </section>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href="/resources"
            className="brand-button-primary rounded-2xl px-5 py-3 text-center text-sm font-semibold text-white transition hover:-translate-y-0.5"
          >
            Back to the library
          </Link>
          <Link
            href="/"
            className="brand-button-secondary rounded-2xl px-5 py-3 text-center text-sm font-semibold transition"
          >
            Back to homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
