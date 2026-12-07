import Link from "next/link";
import type { Metadata } from "next";
import { MarketingEvent } from "@/components/marketing/marketing-event";
import { TrackedSubmitButton } from "@/components/marketing/tracked-submit-button";
import { getCurrentMemberContext } from "@/lib/membership";

type AccountPageProps = {
  searchParams?: Promise<{
    notice?: string;
  }>;
};

type SectionLabelProps = {
  children: React.ReactNode;
};

type PlanCardProps = {
  name: string;
  price: string;
  duration: string;
  description: string;
  cta: React.ReactNode;
  active?: boolean;
  featured?: boolean;
};

type PaymentBadgeProps = {
  label: string;
  className: string;
};

export const metadata: Metadata = {
  title: "My Account",
  description: "Your Kurevise account.",
  robots: {
    index: false,
    follow: false
  }
};

function formatPrice(priceKes: number) {
  return `KSh ${priceKes.toLocaleString("en-US")}`;
}

function formatDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium"
  }).format(new Date(value));
}

function SectionLabel({ children }: SectionLabelProps) {
  return (
    <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#2764f5]">
      {children}
    </p>
  );
}

function PaymentBadge({ label, className }: PaymentBadgeProps) {
  return (
    <span
      className={`inline-flex min-w-[72px] items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] shadow-sm ${className}`}
    >
      {label}
    </span>
  );
}

function PlanCard({
  name,
  price,
  duration,
  description,
  cta,
  active,
  featured
}: PlanCardProps) {
  return (
    <article
      className={`w-full rounded-[1.75rem] border p-5 text-left transition ${
        active
          ? "border-[#9ebaff] bg-[#f0f5ff] shadow-[0_10px_24px_rgba(39,100,245,0.12)]"
          : featured
            ? "border-[#c6d6ff] bg-[#f7f9ff] shadow-[0_8px_20px_rgba(39,100,245,0.08)]"
            : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h4 className="text-xl font-bold tracking-tight text-slate-950">
            {name}
          </h4>
          <p className="mt-1 text-sm text-slate-600">{description}</p>
        </div>

        {active ? (
          <span className="rounded-full bg-[#2764f5] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-white">
            Active
          </span>
        ) : featured ? (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700">
            Popular
          </span>
        ) : null}
      </div>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-3xl font-extrabold tracking-tight text-slate-950">
            {price}
          </p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-slate-600">
            {duration}
          </p>
        </div>

        <div className="w-full shrink-0 sm:w-auto">{cta}</div>
      </div>
    </article>
  );
}

function PlanAction({
  planSlug,
  memberContext,
  activeMembership,
  activePlanSlug,
  featured
}: {
  planSlug: string;
  memberContext: Awaited<ReturnType<typeof getCurrentMemberContext>>;
  activeMembership: Awaited<ReturnType<typeof getCurrentMemberContext>>["activeMembership"];
  activePlanSlug: string | null;
  featured?: boolean;
}) {
  const buttonClassName = `inline-flex w-full justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition sm:w-auto ${
    featured
      ? "bg-[#2764f5] text-white hover:bg-[#1d53d5]"
      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
  }`;

  if (!memberContext.user) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent("/account")}`}
        className={buttonClassName}
      >
        Login
      </Link>
    );
  }

  if (activeMembership) {
    return (
      <span
        className={`rounded-full px-4 py-2 text-sm font-semibold ${
          activePlanSlug === planSlug
            ? "bg-[#2764f5] text-white"
            : "bg-slate-100 text-slate-500"
        }`}
      >
        {activePlanSlug === planSlug ? "Current plan" : "Locked while active"}
      </span>
    );
  }

  return (
    <form action="/api/paystack/initialize" method="post">
      <input type="hidden" name="plan_slug" value={planSlug} />
      <TrackedSubmitButton
        eventName="InitiateCheckout"
        dedupeKey={`membership-checkout:${planSlug}`}
        payload={{
          value:
            planSlug === "1-month" ? 299 : planSlug === "6-months" ? 499 : 999,
          currency: "KES",
          content_name: planSlug,
          content_category: "membership",
          checkout_type: "membership"
        }}
        className={buttonClassName}
      >
        Pay now
      </TrackedSubmitButton>
    </form>
  );
}

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = (await searchParams) ?? {};
  const notice =
    typeof params.notice === "string" ? decodeURIComponent(params.notice) : "";
  const memberContext = await getCurrentMemberContext();

  const activeMembership = memberContext.activeMembership;
  const progressPercent = activeMembership ? 100 : 18;
  const membershipTitle = activeMembership
    ? activeMembership.plan?.name ?? "Premium active"
    : "Premium locked";
  const membershipBody = activeMembership
    ? `Active until ${formatDate(activeMembership.expiresAt)}.`
    : "Pick a plan to unlock premium lessons and member resources.";
  const activePlanSlug = activeMembership?.planSlug ?? null;

  const planDescriptions: Record<string, string> = {
    "1-month": "Unlimited access for one month",
    "6-months": "Best for steady learning",
    "1-year": "Best value for long-term access"
  };

  const plans = memberContext.plans.map((plan) => ({
    slug: plan.slug,
    name: plan.name,
    price: formatPrice(plan.priceKes),
    duration: `${plan.durationMonths} month${plan.durationMonths === 1 ? "" : "s"}`,
    description: planDescriptions[plan.slug] ?? plan.description,
    featured: plan.slug === "6-months"
  }));

  return (
    <main className="min-h-screen bg-[#f4f8ff] px-4 py-8 text-[#172a45] sm:px-5 sm:py-10 lg:px-8 lg:py-14">
      <MarketingEvent
        eventName="ViewPricing"
        dedupeKey="account:view-pricing"
        payload={{
          content_name: "Kurevise membership plans",
          content_category: "membership"
        }}
      />
      <section className="mx-auto max-w-7xl">
        <div className="mb-8 max-w-3xl sm:mb-10">
          <SectionLabel>My Account</SectionLabel>
          <h1 className="font-display mt-3 text-3xl tracking-tight text-[#172a45] sm:text-5xl">
            Your Kurevise account
          </h1>
        </div>

        {notice ? (
          <div className="mb-6 rounded-[1.5rem] border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-900">
            {notice}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <SectionLabel>
                  {memberContext.user ? "Your Profile" : "Account Access"}
                </SectionLabel>
                <h2 className="font-display mt-3 break-words text-2xl font-semibold tracking-tight text-[#172a45]">
                  {memberContext.user
                    ? memberContext.profile?.fullName
                    : "Sign in to continue"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {memberContext.user
                    ? memberContext.profile?.email
                    : "Login to manage membership and premium access."}
                </p>
              </div>

              {memberContext.user ? (
                <form action="/auth/signout" method="post">
                  <button
                    type="submit"
                    className="rounded-lg border border-[#c6d6ff] bg-[#f0f5ff] px-4 py-2 text-sm font-semibold text-[#245ee5] transition hover:bg-blue-100"
                  >
                    Sign out
                  </button>
                </form>
              ) : (
                <Link
                  href="/login"
                  className="rounded-lg border border-[#c6d6ff] bg-[#f0f5ff] px-4 py-2 text-sm font-semibold text-[#245ee5] transition hover:bg-blue-100"
                >
                  Login
                </Link>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#f8faff] p-5">
              <SectionLabel>Membership Status</SectionLabel>
              <h3 className="mt-3 text-xl font-bold tracking-tight text-slate-950">
                {membershipTitle}
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                {membershipBody}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <div className="h-2.5 w-full rounded-full bg-slate-200">
                  <div
                    className="h-2.5 rounded-full bg-[#00a9a4]"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {progressPercent}%
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-[1.5rem] bg-slate-50 p-4">
                <p className="text-2xl font-bold tracking-tight text-slate-950">
                  0
                </p>
                <p className="mt-1 text-sm text-slate-500">Downloads</p>
              </div>
              <div className="rounded-[1.5rem] bg-slate-50 p-4">
                <p className="text-2xl font-bold tracking-tight text-slate-950">
                  0
                </p>
                <p className="mt-1 text-sm text-slate-500">Saved items</p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-[#b8e9e3] bg-[#eefbf9] p-5">
              <SectionLabel>Teacher Tools</SectionLabel>
              <h3 className="mt-3 text-xl font-bold tracking-tight text-slate-950">
                Scheme Bot
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                Generate ready-to-download schemes of work for all subjects.
              </p>
              <Link
                href="/scheme-bot"
                className="mt-4 inline-flex w-full justify-center rounded-lg bg-[#2764f5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d53d5] sm:w-auto"
              >
                Open Scheme Bot
              </Link>
            </div>
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <SectionLabel>Membership Plans</SectionLabel>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
                  Pick your plan
                </h2>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Simple pricing. Full access while active.
                </p>
              </div>

              <div className="hidden rounded-full bg-amber-100 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700 sm:block">
                Secure checkout
              </div>
            </div>

            <div className="space-y-4">
              {plans.map((plan) => (
                <PlanCard
                  key={plan.slug}
                  name={plan.name}
                  price={plan.price}
                  duration={plan.duration}
                  description={plan.description}
                  featured={plan.featured}
                  active={activePlanSlug === plan.slug}
                  cta={
                    <PlanAction
                      planSlug={plan.slug}
                      memberContext={memberContext}
                      activeMembership={activeMembership}
                      activePlanSlug={activePlanSlug}
                      featured={plan.featured}
                    />
                  }
                />
              ))}
            </div>

            <div className="mt-5 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-2xl font-medium tracking-tight text-slate-900">
                    Lipa Na Mpesa
                  </p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Secured by Paystack
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <PaymentBadge label="VISA" className="text-blue-700" />
                  <PaymentBadge label="MC" className="text-red-600" />
                  <PaymentBadge label="Verve" className="text-sky-700" />
                  <PaymentBadge label="M-Pesa" className="text-emerald-700" />
                  <PaymentBadge label="Apple Pay" className="text-slate-700" />
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
