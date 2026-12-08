import Link from "next/link";
import { HeroGallery } from "@/components/home/hero-gallery";
import { ResourceCard } from "@/components/resources/resource-card";
import { ResourceLibraryBrowser } from "@/components/resources/resource-library-browser";
import type { Resource } from "@/lib/types";

const learningStages = [
  {
    number: "01",
    title: "Early Years",
    range: "PP1 – PP2",
    href: "/resources?grade=pp1&level=pre-primary",
    colors: "border-amber-300 bg-amber-50/70 text-amber-800"
  },
  {
    number: "02",
    title: "Lower Primary",
    range: "Grades 1 – 3",
    href: "/resources?grade=grade-1&level=primary-school",
    colors: "border-blue-300 bg-blue-50/70 text-blue-700"
  },
  {
    number: "03",
    title: "Upper Primary",
    range: "Grades 4 – 6",
    href: "/resources?grade=grade-4&level=primary-school",
    colors: "border-cyan-300 bg-cyan-50/70 text-cyan-700"
  },
  {
    number: "04",
    title: "Junior School",
    range: "Grades 7 – 9",
    href: "/resources?grade=grade-7&level=junior-school",
    colors: "border-emerald-300 bg-emerald-50/70 text-emerald-700"
  },
  {
    number: "05",
    title: "Senior School",
    range: "Grades 10 – 12",
    href: "/resources?grade=grade-10&level=secondary-school",
    colors: "border-violet-300 bg-violet-50/70 text-violet-700"
  }
] as const;

export function ElimuCoreHome({
  resources,
  grade,
  subject,
  searchTerm,
  category,
  level
}: {
  resources: Resource[];
  grade: string;
  subject: string;
  searchTerm: string;
  category: string;
  level: string;
}) {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <HeroGallery />

      <section className="mx-auto mt-8 max-w-[1320px] bg-[#f4f8ff] px-5 py-10 sm:px-7 sm:py-12 lg:px-10">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display mt-3 text-3xl tracking-tight text-[#172a45] sm:text-4xl">
              Choose your{" "}
              <span className="italic text-[#2764f5]">learning stage.</span>
            </h2>
          </div>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {learningStages.map((stage) => (
            <Link
              key={stage.number}
              href={stage.href}
              className={`group rounded-xl border p-4 transition hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(23,42,69,0.08)] ${stage.colors}`}
            >
              <span className="text-[10px] font-semibold tracking-[0.16em] text-slate-500">
                {stage.number}
              </span>
              <span className="font-display mt-3 block text-lg font-semibold text-[#172a45]">
                {stage.title}
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold text-[#2764f5]">
                {stage.range}
              </span>
              <span className="mt-3 inline-flex items-center gap-2 text-[11px] font-semibold text-[#2764f5]">
                Explore level
              </span>
            </Link>
          ))}
        </div>
      </section>

      <ResourceLibraryBrowser
        minimal
        grade={grade}
        subject={subject}
        searchTerm={searchTerm}
        category={category}
        level={level}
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
