import type { Metadata } from "next";
import { MarketingEvent } from "@/components/marketing/marketing-event";
import { ResourceCard } from "@/components/resources/resource-card";
import { ResourceLibraryBrowser } from "@/components/resources/resource-library-browser";
import {
  getLibraryFilters,
  listResources,
  normalizeResourceBrowseSlug
} from "@/lib/resources";
import { getGradeLabel, gradeOptions } from "@/lib/resource-filters";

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
  description:
    "Browse Kurevise learning resources and preview premium materials. Active membership is required for premium downloads.",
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
  const normalizedLevel = normalizeResourceBrowseSlug(level);
  const selectedGradeLevel =
    gradeOptions.find((option) => option.value === grade)?.levelSlug ?? "";
  const resourceLevel = normalizedLevel || selectedGradeLevel;
  const query = searchTerm;

  const resourcesPromise =
    resourceLevel || query || category || subject
    ? listResources(query, category, resourceLevel || undefined, subject)
    : Promise.resolve([]);

  const resources = await resourcesPromise;
  const libraryFilters = await getLibraryFilters();

  return (
    <main className="min-h-screen bg-[#f4f7fc]">
      <MarketingEvent
        eventName="ViewContent"
        dedupeKey={`resources:view:${normalizedLevel ?? grade}:${subject || "all"}:${query}`}
        payload={{
          content_name: gradeLabel || "Premium resource library",
          content_category: category || "resources",
          access: "catalog_preview",
          level: resourceLevel || grade,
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
        categories={libraryFilters.categories}
        resultCount={resources.length}
      >
        {resources.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {resources.map((resource) => (
              <ResourceCard key={resource.slug} resource={resource} />
            ))}
          </div>
        ) : null}
      </ResourceLibraryBrowser>
    </main>
  );
}
