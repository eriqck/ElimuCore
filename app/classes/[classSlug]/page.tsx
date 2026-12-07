import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MarketingEvent } from "@/components/marketing/marketing-event";
import {
  getLearningClassBySlug,
  getLearningProgressForCurrentUser,
  getLearningTopicProgressSummary
} from "@/lib/learning";
import { getCurrentMemberContext, hasPremiumAccess } from "@/lib/membership";

type LearningClassPageProps = {
  params: Promise<{
    classSlug: string;
  }>;
};

type IconProps = {
  name:
    | "arrow"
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

function Bubble({ className = "" }: { className?: string }) {
  return <div className={`absolute rounded-full blur-sm ${className}`} />;
}

function sumLessons(
  topics: Array<{
    lessons: Array<unknown>;
  }>
) {
  return topics.reduce((total, topic) => total + topic.lessons.length, 0);
}

export async function generateMetadata({
  params
}: LearningClassPageProps): Promise<Metadata> {
  const { classSlug } = await params;
  const learningClass = await getLearningClassBySlug(classSlug);

  if (!learningClass) {
    return {
      title: "Class not found"
    };
  }

  return {
    title: learningClass.title,
    description: learningClass.description
  };
}

export default async function LearningClassPage({
  params
}: LearningClassPageProps) {
  const { classSlug } = await params;
  const learningClass = await getLearningClassBySlug(classSlug);

  if (!learningClass) {
    notFound();
  }

  const [memberContext, progressMap] = await Promise.all([
    getCurrentMemberContext(),
    getLearningProgressForCurrentUser()
  ]);
  const hasPremium = hasPremiumAccess(memberContext);

  const totalLessons = sumLessons(learningClass.topics);
  const freeLessons = learningClass.topics.flatMap((topic) =>
    topic.lessons.filter((lesson) => lesson.access === "free")
  ).length;
  const premiumLessons = totalLessons - freeLessons;
  const primaryTopic = learningClass.topics[0] ?? null;

  if (!learningClass.available) {
    return (
      <main className="min-h-screen bg-white px-4 py-12 text-[#172a45] sm:px-5 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-[#2764f5]">
            Coming soon
          </p>
          <h1 className="mt-4 text-4xl font-black tracking-[-0.05em] text-slate-950">
            {learningClass.title}
          </h1>
          <p className="mt-5 text-base leading-8 text-slate-600">
            {learningClass.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/classes"
              className="rounded-lg bg-[#2764f5] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1d53d5]"
            >
              Back to junior classes
            </Link>
            <Link
              href="/signup"
              className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-black text-slate-900 transition hover:shadow-md"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-[#172a45]">
      <MarketingEvent
        eventName="ViewContent"
        dedupeKey={`class:${learningClass.slug}`}
        payload={{
          content_name: learningClass.title,
          content_category: "junior_class",
          content_type: "class",
          access: hasPremium ? "premium" : "preview"
        }}
      />
      <section className="relative overflow-hidden px-4 pb-16 pt-8 sm:px-5 sm:pt-10 lg:px-8 lg:pb-24 lg:pt-14">
        <Bubble className="left-8 top-20 h-28 w-28 bg-[#2764f5]/15" />
        <Bubble className="right-20 top-40 h-32 w-32 bg-[#00a9a4]/15" />
        <Bubble className="bottom-10 left-1/2 h-28 w-28 bg-amber-300/50" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-lg border border-[#c6d6ff] bg-white px-4 py-2 text-sm font-bold text-[#245ee5] shadow-sm">
              <Icon name="sparkles" size={16} /> Self-learning junior class
            </div>

            <h1 className="font-display max-w-3xl text-[clamp(2.5rem,5.4vw,4.7rem)] leading-[0.98] tracking-[-0.045em] text-[#172a45]">
              Start strong.
              <span className="block italic text-[#2764f5]">
                {learningClass.title}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              {learningClass.subtitle}. This class helps children move lesson by
              lesson with guided practice, quizzes, and easy support for home
              study or classroom follow-up.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={
                  primaryTopic
                    ? `/classes/${learningClass.slug}/${primaryTopic.slug}`
                    : "/classes"
                }
                className="group inline-flex min-h-12 items-center justify-center rounded-lg bg-[#2764f5] px-5 py-3 text-center text-sm font-bold text-white shadow-[0_12px_24px_rgba(39,100,245,0.2)] transition hover:-translate-y-0.5 hover:bg-[#1d53d5]"
              >
                Open first topic
                <Icon
                  name="play"
                  className="ml-2 inline transition group-hover:translate-x-1"
                  size={17}
                />
              </Link>
              <Link
                href={memberContext.user ? "/account" : "/signup"}
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#b8ccff] bg-white/80 px-4 py-3 text-center text-sm font-semibold text-[#245ee5] shadow-sm transition hover:bg-white"
              >
                {memberContext.user ? "View membership" : "Create account"}
              </Link>
            </div>

            <div className="mt-10 grid max-w-xl gap-3 sm:grid-cols-3">
              {[
                [`${learningClass.topics.length}`, "Topics"],
                [`${totalLessons}`, "Lessons"],
                [hasPremium ? "On" : "Off", "Full access"]
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 bg-white/85 p-4 shadow-sm backdrop-blur sm:p-5"
                >
                  <p className="text-3xl font-black text-slate-950">{value}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-500">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10">
            <div className="relative overflow-hidden rounded-2xl border border-[#dce6f8] bg-white p-3 shadow-[0_22px_55px_rgba(23,42,69,0.12)] sm:rounded-[1.5rem] sm:p-5">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#2764f5]/15 blur-3xl" />
              <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#00a9a4]/15 blur-3xl" />

              <div className="relative rounded-xl bg-[linear-gradient(135deg,#eaf2ff_0%,#f5fcfc_100%)] p-4 text-[#172a45] sm:rounded-2xl sm:p-6">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2764f5] sm:text-sm sm:tracking-[0.28em]">
                      Inside this class
                    </p>
                    <h2 className="mt-3 text-4xl font-black tracking-[-0.04em]">
                      {primaryTopic?.title ?? "Learning path"}
                    </h2>
                  </div>
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-[#00a9a4] shadow-sm sm:h-16 sm:w-16 sm:rounded-3xl">
                    <Icon name="trophy" size={26} />
                  </div>
                </div>

                <div className="mt-8 grid gap-3">
                  {[
                    "Tiny lessons",
                    "Simple topic steps",
                    "Quick quiz feedback",
                    "Saved member progress"
                  ].map((feature, index) => (
                    <div
                      key={feature}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white bg-white/80 p-3 shadow-sm sm:rounded-2xl sm:p-4"
                    >
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#e7fbf8] text-[#00a9a4]">
                          <Icon name="check" size={18} />
                        </span>
                        <span className="text-sm font-semibold sm:text-base">{feature}</span>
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
                        Learning access
                      </p>
                      <p className="mt-1 text-2xl font-black">
                        {hasPremium ? "Unlocked" : "Preview"}
                      </p>
                    </div>
                    <div className="flex gap-1 text-[#f4a51c]">
                      {[1, 2, 3].map((i) => (
                        <Icon key={i} name="star" size={22} />
                      ))}
                    </div>
                  </div>
                  <div className="mt-5 h-3 rounded-full bg-slate-100">
                    <div className="h-3 w-[48%] rounded-full bg-[#00a9a4]" />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-slate-600">
                    {freeLessons} free lesson{freeLessons === 1 ? "" : "s"} and{" "}
                    {premiumLessons} premium lesson
                    {premiumLessons === 1 ? "" : "s"} ready in this class.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-5 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2764f5]">
                Topics
              </p>
              <h2 className="font-display mt-3 text-3xl tracking-tight text-[#172a45] sm:text-4xl">
                Open a topic.
              </h2>
            </div>
            <Link
              href="/classes"
              className="w-fit rounded-full bg-white px-5 py-3 text-sm font-black text-slate-800 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md"
            >
              Back to junior classes
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {learningClass.topics.map((topic, index) => {
              const summary = getLearningTopicProgressSummary(topic, progressMap);
              const topicLessons = topic.lessons.length;
              const topicFreeLessons = topic.lessons.filter(
                (lesson) => lesson.access === "free"
              ).length;
              const accent = [
                "from-[#2764f5] to-[#00b6c8]",
                "from-[#00a9a4] to-[#43c7bd]",
                "from-amber-400 to-orange-400",
                "from-fuchsia-500 to-pink-400"
              ][index % 4];

              return (
                <Link
                  key={topic.slug}
                  href={`/classes/${learningClass.slug}/${topic.slug}`}
                  className={`group relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-slate-200 ${
                    index === 0 ? "ring-2 ring-[#c6d6ff]" : ""
                  }`}
                >
                  <div
                    className={`absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gradient-to-br ${accent} opacity-20 blur-2xl transition group-hover:opacity-40`}
                  />

                  <div className="relative">
                    <div className="mb-8 flex items-center justify-between">
                      <span
                        className={`rounded-full bg-gradient-to-r ${accent} px-3 py-1 text-xs font-black uppercase tracking-wider text-white`}
                      >
                        {topic.access === "free" ? "Free" : "Premium"}
                      </span>
                      <Icon
                        name="play"
                        size={19}
                        className="text-[#2764f5]"
                      />
                    </div>

                    <h3 className="font-display text-xl font-semibold tracking-tight text-[#172a45] sm:text-2xl">
                      {topic.title}
                    </h3>
                    <p className="mt-4 text-sm leading-7 text-slate-600">
                      {topic.summary}
                    </p>

                    <div className="mt-8 grid grid-cols-2 gap-3">
                      <div className="rounded-3xl bg-slate-50 p-4">
                        <p className="text-2xl font-black">{topicLessons}</p>
                        <p className="text-sm font-semibold text-slate-500">
                          Lessons
                        </p>
                      </div>
                      <div className="rounded-3xl bg-slate-50 p-4">
                        <p className="text-2xl font-black">{summary.percent}%</p>
                        <p className="text-sm font-semibold text-slate-500">
                          Progress
                        </p>
                      </div>
                    </div>

                    <p className="mt-5 text-sm font-semibold text-slate-500">
                      {topicFreeLessons} free lesson
                      {topicFreeLessons === 1 ? "" : "s"} in this topic
                    </p>

                    <div className="mt-6 w-full rounded-lg bg-[#2764f5] px-5 py-4 text-center text-sm font-bold text-white transition group-hover:bg-[#1d53d5]">
                      Open topic
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
