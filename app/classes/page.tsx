import Link from "next/link";
import type { Metadata } from "next";
import { MarketingEvent } from "@/components/marketing/marketing-event";
import { getLearningClasses } from "@/lib/learning";
import { getCurrentMemberContext } from "@/lib/membership";

export const metadata: Metadata = {
  title: "Kurevise Self-Learning Classes",
  description:
    "Explore Kurevise self-learning classes with guided lessons, practice, quizzes, and progress support."
};

type IconProps = {
  name:
    | "arrow"
    | "book"
    | "check"
    | "lock"
    | "play"
    | "sparkles"
    | "star"
    | "trophy";
  className?: string;
  size?: number;
};

function Icon({ name, className = "", size = 20 }: IconProps) {
  const commonProps = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className
  };

  switch (name) {
    case "arrow":
      return (
        <svg {...commonProps}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );
    case "book":
      return (
        <svg {...commonProps}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case "check":
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 2.5 2.5L16 9" />
        </svg>
      );
    case "lock":
      return (
        <svg {...commonProps}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      );
    case "play":
      return (
        <svg {...commonProps} fill="currentColor" stroke="none">
          <path d="M8 5v14l11-7z" />
        </svg>
      );
    case "sparkles":
      return (
        <svg {...commonProps}>
          <path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
          <path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14z" />
          <path d="m5 14 .8 2.2L8 17l-2.2.8L5 20l-.8-2.2L2 17l2.2-.8L5 14z" />
        </svg>
      );
    case "star":
      return (
        <svg {...commonProps} fill="currentColor" stroke="currentColor">
          <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1L12 2z" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...commonProps}>
          <path d="M8 21h8" />
          <path d="M12 17v4" />
          <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
          <path d="M5 5H3v3a4 4 0 0 0 4 4" />
          <path d="M19 5h2v3a4 4 0 0 1-4 4" />
        </svg>
      );
    default:
      return null;
  }
}

function sumLessons(
  topics: Array<{
    lessons: Array<unknown>;
  }>
) {
  return topics.reduce((total, topic) => total + topic.lessons.length, 0);
}

function getStatusLabel(
  item: {
    available: boolean;
    statusLabel: string;
  },
  index: number
) {
  if (item.available) {
    return "Live";
  }

  if (item.statusLabel.toLowerCase().includes("planned")) {
    return "Planned";
  }

  return index === 1 ? "Soon" : "Planned";
}

export default async function ClassesPage() {
  const [classes, memberContext] = await Promise.all([
    getLearningClasses(),
    getCurrentMemberContext()
  ]);

  const availableClasses = classes.filter((item) => item.available);
  const primaryClass = availableClasses[0] ?? classes[0] ?? null;
  const primaryLessons = primaryClass ? sumLessons(primaryClass.topics) : 0;
  const upcomingCount = classes.filter((item) => !item.available).length;

  const classCards = classes.map((item, index) => {
    const palette = [
      {
        accent: "from-[#2764f5] to-[#00b6c8]",
        bg: "bg-[#eef4ff]"
      },
      {
        accent: "from-amber-400 to-orange-400",
        bg: "bg-amber-50"
      },
      {
        accent: "from-[#00a9a4] to-[#43c7bd]",
        bg: "bg-[#e7fbf8]"
      },
      {
        accent: "from-[#8b1038] to-[#d54b70]",
        bg: "bg-[#fff1f4]"
      }
    ][index % 4];

    return {
      slug: item.slug,
      title: item.title,
      status: getStatusLabel(item, index),
      accent: palette.accent,
      bg: palette.bg,
      topics: item.topics.length,
      lessons: sumLessons(item.topics),
      available: item.available,
      action: item.available ? "Start learning" : "Preview"
    };
  });

  return (
    <main className="min-h-screen bg-white text-[#172a45]">
      <MarketingEvent
        eventName="ViewJuniorClass"
        dedupeKey="classes:index"
        payload={{
          content_name: "Self-Learning Junior Classes",
          content_category: "junior_classes"
        }}
      />
      <section className="bg-[linear-gradient(112deg,#eef5ff_0%,#fbfdff_54%,#fff8df_100%)] px-5 py-10 sm:px-7 sm:py-12 lg:px-10 lg:py-14">
        <div className="mx-auto grid max-w-[1360px] items-center gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-12">
          <div className="relative order-2 z-10 lg:order-1">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#c6d6ff] bg-white/80 px-4 py-2 text-sm font-bold text-[#2764f5] shadow-sm">
              <Icon name="sparkles" size={16} /> Junior learning hub
            </div>

            <h1 className="font-display max-w-3xl text-[clamp(2.5rem,5.4vw,4.7rem)] leading-[0.98] tracking-[-0.045em] text-[#172a45]">
              Learn at your own pace.
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-7 text-slate-600 sm:text-base">
              Fun digital classes for early learners. Lessons, practice,
              quizzes, and progress in one clear path for children, teachers,
              and families.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={primaryClass ? `/classes/${primaryClass.slug}` : "/classes"}
                className="group inline-flex min-h-12 items-center justify-center rounded-lg bg-[#2764f5] px-5 py-3 text-center text-sm font-bold text-white shadow-[0_12px_24px_rgba(39,100,245,0.2)] transition hover:-translate-y-0.5 hover:bg-[#1d53d5] sm:w-auto"
              >
                Open Grade 1 Math
                <Icon
                  name="arrow"
                  className="ml-3 transition group-hover:translate-x-1"
                  size={16}
                />
              </Link>
              <Link
                href={memberContext.user ? "/account" : "/signup"}
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#b8ccff] bg-white/70 px-4 py-3 text-center text-sm font-semibold text-[#245ee5] transition hover:bg-white sm:w-auto"
              >
                {memberContext.user ? "View membership" : "Create account"}
              </Link>
            </div>

            <div className="mt-10 grid max-w-xl gap-3 sm:grid-cols-3">
              {[
                [`${availableClasses.length}`, "Live class"],
                [`${primaryLessons}`, "Lessons"],
                [`${upcomingCount}`, "Coming soon"]
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 bg-white/85 p-4 shadow-sm backdrop-blur sm:p-5"
                >
                  <p className="text-2xl font-bold text-[#172a45] sm:text-3xl">{value}</p>
                  <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative order-1 z-10 lg:order-2">
            <div className="relative overflow-hidden rounded-2xl border border-[#dce6f8] bg-white p-3 shadow-[0_22px_55px_rgba(23,42,69,0.12)] sm:rounded-[1.5rem] sm:p-5">
              <div className="relative rounded-xl bg-[linear-gradient(135deg,#eaf2ff_0%,#f5fcfc_100%)] p-4 text-[#172a45] sm:rounded-2xl sm:p-6">
                <div className="flex items-start justify-between gap-3 sm:gap-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2764f5] sm:text-sm sm:tracking-[0.28em]">
                      Today&apos;s path
                    </p>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight sm:mt-3 sm:text-4xl">
                      Numbers 1-10
                    </h2>
                  </div>
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-[#00a9a4] shadow-sm sm:h-16 sm:w-16 sm:rounded-3xl">
                    <Icon name="trophy" size={26} />
                  </div>
                </div>

                <div className="mt-5 grid gap-2 sm:mt-8 sm:gap-3">
                  {[
                    "Tiny lessons",
                    "Instant practice",
                    "Quiz rewards",
                    "Saved progress"
                  ].map((feature, index) => (
                    <div
                      key={feature}
                      className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white bg-white/80 p-3 shadow-sm sm:rounded-2xl sm:p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#e7fbf8] text-[#00a9a4] sm:h-9 sm:w-9">
                          <Icon name="check" size={18} />
                        </span>
                        <span className="truncate text-sm font-semibold sm:text-base">{feature}</span>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-slate-400 sm:text-sm">
                        0{index + 1}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 text-[#172a45] shadow-sm sm:mt-8 sm:rounded-2xl sm:p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-500">
                        Progress
                      </p>
                      <p className="mt-1 text-xl font-bold sm:text-2xl">Beginner</p>
                    </div>
                    <div className="flex gap-1 text-[#f4a51c]">
                      {[1, 2, 3].map((i) => (
                        <Icon key={i} name="star" size={22} />
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 h-3 rounded-full bg-slate-100">
                    <div className="h-3 w-[38%] rounded-full bg-[#00a9a4]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 pt-10 sm:px-7 sm:pb-20 lg:px-10">
        <div className="mx-auto max-w-[1360px]">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2764f5]">
                Browse classes
              </p>
              <h2 className="font-display mt-3 text-3xl tracking-tight text-[#172a45] sm:text-4xl">
                Choose a path.
              </h2>
            </div>
            <span className="w-fit rounded-lg border border-[#c6d6ff] bg-white px-4 py-3 text-sm font-semibold text-[#245ee5] shadow-sm">
              Self-learning junior classes
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-4">
            {classCards.map((item, index) => {
              const content = (
                <>
                  <div
                    className={`absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gradient-to-br ${item.accent} opacity-20 blur-2xl transition group-hover:opacity-40`}
                  />

                  <div className="relative">
                    <div className="mb-8 flex items-center justify-between">
                      <span
                        className={`rounded-full bg-gradient-to-r ${item.accent} px-3 py-1 text-xs font-black uppercase tracking-wider text-white`}
                      >
                        {item.status}
                      </span>
                      {item.status === "Live" ? (
                        <Icon name="play" size={19} className="text-[#2764f5]" />
                      ) : (
                        <Icon
                          name="lock"
                          size={18}
                          className="text-slate-300"
                        />
                      )}
                    </div>

                    <h3 className="font-display text-xl font-semibold tracking-tight text-[#172a45] sm:text-2xl">
                      {item.title}
                    </h3>

                    <div className="mt-8 grid grid-cols-2 gap-3">
                      <div className={`rounded-xl p-3 sm:rounded-2xl sm:p-4 ${item.bg}`}>
                        <p className="text-2xl font-bold">{item.topics}</p>
                        <p className="text-sm font-semibold text-slate-500">
                          Topics
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#fff8e6] p-3 sm:rounded-2xl sm:p-4">
                        <p className="text-2xl font-bold">{item.lessons}</p>
                        <p className="text-sm font-semibold text-slate-500">
                          Lessons
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mt-6 w-full rounded-full px-5 py-4 text-center text-sm font-black transition ${
                        item.status === "Live"
                          ? "bg-[#2764f5] text-white shadow-[0_10px_20px_rgba(39,100,245,0.18)] hover:bg-[#1d53d5]"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {item.action}
                    </div>
                  </div>
                </>
              );

              const commonClassName = `group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(23,42,69,0.08)] sm:rounded-2xl sm:p-6 ${
                index === 0 ? "ring-2 ring-[#c6d6ff]" : ""
              }`;

              return item.available ? (
                <Link
                  key={item.slug}
                  href={`/classes/${item.slug}`}
                  className={commonClassName}
                >
                  {content}
                </Link>
              ) : (
                <article key={item.slug} className={commonClassName}>
                  {content}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
