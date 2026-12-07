import Link from "next/link";
import type { Metadata } from "next";
import { MarketingEvent } from "@/components/marketing/marketing-event";
import { ResourceCard } from "@/components/resources/resource-card";
import { ResourceLibraryBrowser } from "@/components/resources/resource-library-browser";
import { getCurrentMemberContext, hasPremiumAccess } from "@/lib/membership";
import { listResources, normalizeResourceBrowseSlug } from "@/lib/resources";
import { getGradeLabel } from "@/lib/resource-filters";

type ResourcesPageProps = {
  searchParams?: Promise<{
    q?: string;
    category?: string;
    level?: string;
    grade?: string;
    subject?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Resources",
  description: "Premium member library for Kurevise resources.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function ResourcesPage({
  searchParams
}: ResourcesPageProps) {
  const params = (await searchParams) ?? {};
  const searchTerm = typeof params.q === "string" ? params.q.trim() : "";
  const category =
    typeof params.category === "string" ? params.category.trim() : "";
  const level = typeof params.level === "string" ? params.level.trim() : "";
  const grade = typeof params.grade === "string" ? params.grade.trim() : "grade-4";
  const subject = typeof params.subject === "string" ? params.subject.trim() : "";
  const gradeLabel = getGradeLabel(grade);
  const query = [gradeLabel, subject, searchTerm].filter(Boolean).join(" ");
  const normalizedLevel = normalizeResourceBrowseSlug(level);

  const resourcesPromise = normalizedLevel || query || category
    ? listResources(query, category, normalizedLevel ?? undefined)
    : Promise.resolve([]);

  const [resources, memberContext] = await Promise.all([
    resourcesPromise,
    getCurrentMemberContext()
  ]);
  const canOpenLibrary = hasPremiumAccess(memberContext);

  if (!memberContext.user) {
    return (
      <main className="min-h-screen bg-white px-4 py-10 sm:px-6 lg:px-8">
        <MarketingEvent
          eventName="ViewContent"
          dedupeKey="resources:login-gate"
          payload={{
            content_name: "Premium resource library",
            content_category: "resources",
            access: "login_required"
          }}
        />
        <section className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2764f5]">
            Member library
          </p>
          <h1 className="font-display mt-4 text-3xl text-[#172a45] sm:text-4xl">
            Login to open resources
          </h1>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            This library is for active premium members.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={`/login?next=${encodeURIComponent("/resources")}`}
              className="brand-button-primary rounded-lg px-5 py-3 text-sm font-semibold text-white transition"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="brand-button-secondary rounded-lg px-5 py-3 text-sm font-semibold transition"
            >
              Create account
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (!canOpenLibrary) {
    return (
      <main className="min-h-screen bg-white px-4 py-10 sm:px-6 lg:px-8">
        <MarketingEvent
          eventName="ViewContent"
          dedupeKey="resources:membership-gate"
          payload={{
            content_name: "Premium resource library",
            content_category: "resources",
            access: "membership_required"
          }}
        />
        <section className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2764f5]">
            Member library
          </p>
          <h1 className="font-display mt-4 text-3xl text-[#172a45] sm:text-4xl">
            Premium access needed
          </h1>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            Activate your membership to open the resource library.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/account"
              className="brand-button-primary rounded-lg px-5 py-3 text-sm font-semibold text-white transition"
            >
              My account
            </Link>
            <Link
              href="/"
              className="brand-button-secondary rounded-lg px-5 py-3 text-sm font-semibold transition"
            >
              Back home
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <MarketingEvent
        eventName="ViewContent"
        dedupeKey={`resources:view:${normalizedLevel ?? grade}:${subject || "all"}:${query}`}
        payload={{
          content_name: gradeLabel || "Premium resource library",
          content_category: category || "resources",
          level: normalizedLevel ?? grade,
          search_term: searchTerm || null
        }}
      />
      {searchTerm ? (
        <MarketingEvent
          eventName="Search"
          dedupeKey={`resources:search:${normalizedLevel ?? grade}:${subject || "all"}:${searchTerm}`}
          payload={{
            search_string: searchTerm,
            content_category: category || "resources",
            level: normalizedLevel ?? grade
          }}
        />
      ) : null}
      <ResourceLibraryBrowser
        grade={grade}
        subject={subject}
        searchTerm={searchTerm}
        category={category}
        level={level}
      >
        {resources.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-2xl text-[#172a45]">
              {gradeLabel} resources ({resources.length})
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {resources.map((resource) => (
                <ResourceCard key={resource.slug} resource={resource} />
              ))}
            </div>
          </section>
        ) : null}
      </ResourceLibraryBrowser>
    </main>
  );
}
