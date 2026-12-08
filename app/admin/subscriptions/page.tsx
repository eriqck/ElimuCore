import Link from "next/link";
import type { Metadata } from "next";
import { requireAdminMember } from "@/lib/admin";
import { getAllAdminRows } from "@/lib/admin-list";
import { createAdminClient } from "@/lib/supabase/admin";

type SubscriptionRow = {
  id: string;
  user_id: string;
  plan_slug: string;
  status: string;
  starts_at: string | null;
  expires_at: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
};

type PlanRow = {
  slug: string;
  name: string;
  duration_months: number;
  price_kes: number;
};

type AdminSubscriptionsPageProps = {
  searchParams?: Promise<{
    status?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 50;
const SUBSCRIPTION_STATUSES = [
  "active",
  "pending",
  "expired",
  "cancelled",
  "trial"
] as const;

export const metadata: Metadata = {
  title: "Manage subscriptions",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

function getCurrentTimestamp() {
  return Date.now();
}

function isCurrentlyActive(subscription: SubscriptionRow, now: number) {
  if (subscription.status !== "active") {
    return false;
  }

  const startsAt = subscription.starts_at
    ? Date.parse(subscription.starts_at)
    : null;
  const expiresAt = subscription.expires_at
    ? Date.parse(subscription.expires_at)
    : null;

  return (
    (!startsAt || !Number.isFinite(startsAt) || startsAt <= now) &&
    (!expiresAt || !Number.isFinite(expiresAt) || expiresAt >= now)
  );
}

function formatDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not set"
    : new Intl.DateTimeFormat("en-KE", {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(date);
}

function getStatusClass(status: string) {
  switch (status) {
    case "active":
      return "bg-emerald-50 text-emerald-700";
    case "pending":
      return "bg-amber-50 text-amber-700";
    case "expired":
    case "cancelled":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-blue-50 text-blue-700";
  }
}

function pageHref(status: string, page: number) {
  const params = new URLSearchParams();
  if (status !== "all") {
    params.set("status", status);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/admin/subscriptions${query ? `?${query}` : ""}`;
}

export default async function AdminSubscriptionsPage({
  searchParams
}: AdminSubscriptionsPageProps) {
  await requireAdminMember("/admin/subscriptions");
  const params = (await searchParams) ?? {};
  const requestedStatus = params.status ?? "all";
  const status =
    requestedStatus === "all" ||
    SUBSCRIPTION_STATUSES.includes(
      requestedStatus as (typeof SUBSCRIPTION_STATUSES)[number]
    )
      ? requestedStatus
      : "all";
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0
    ? requestedPage
    : 1;
  const supabase = createAdminClient();
  const subscriptions = await getAllAdminRows<SubscriptionRow>((from, to) =>
    supabase
      .from("memberships")
      .select(
        "id, user_id, plan_slug, status, starts_at, expires_at, notes, created_at, updated_at"
      )
      .order("created_at", { ascending: false })
      .range(from, to),
    "subscriptions"
  );
  const now = getCurrentTimestamp();
  const filteredSubscriptions =
    status === "trial"
      ? []
      : subscriptions.filter((subscription) =>
          status === "active"
            ? isCurrentlyActive(subscription, now)
            : status === "all"
              ? true
              : subscription.status === status
        );
  const pageCount = Math.max(1, Math.ceil(filteredSubscriptions.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleSubscriptions = filteredSubscriptions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const userIds = [...new Set(visibleSubscriptions.map((item) => item.user_id))];
  const planSlugs = [...new Set(visibleSubscriptions.map((item) => item.plan_slug))];
  const [profilesResponse, plansResponse] = await Promise.all([
    userIds.length
      ? supabase.from("profiles").select("id, email, full_name").in("id", userIds)
      : Promise.resolve({ data: [], error: null }),
    planSlugs.length
      ? supabase
          .from("membership_plans")
          .select("slug, name, duration_months, price_kes")
          .in("slug", planSlugs)
      : Promise.resolve({ data: [], error: null })
  ]);

  if (profilesResponse.error) {
    throw new Error(
      `Could not load subscription user details: ${profilesResponse.error.message}`
    );
  }
  if (plansResponse.error) {
    throw new Error(
      `Could not load membership plan details: ${plansResponse.error.message}`
    );
  }

  const profiles = new Map(
    ((profilesResponse.data ?? []) as ProfileRow[]).map((profile) => [
      profile.id,
      profile
    ])
  );
  const plans = new Map(
    ((plansResponse.data ?? []) as PlanRow[]).map((plan) => [plan.slug, plan])
  );
  const statusCounts = {
    active: subscriptions.filter((item) => isCurrentlyActive(item, now)).length,
    pending: subscriptions.filter((item) => item.status === "pending").length,
    expired: subscriptions.filter((item) => item.status === "expired").length,
    cancelled: subscriptions.filter((item) => item.status === "cancelled").length
  };
  const startRecord = filteredSubscriptions.length
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0;
  const endRecord = Math.min(
    currentPage * PAGE_SIZE,
    filteredSubscriptions.length
  );

  return (
    <main className="min-h-screen bg-[#f7f9fc] px-4 py-6 text-[#172a45] sm:px-6 lg:px-10">
      <section className="mx-auto max-w-5xl">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#2764f5]"
        >
          <span aria-hidden="true">←</span> Admin overview
        </Link>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#2764f5]">
              Kurevise control centre
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Subscriptions
            </h1>
          </div>
          <p className="text-sm font-semibold text-slate-500">
            {filteredSubscriptions.length} record
            {filteredSubscriptions.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Active", statusCounts.active],
            ["Pending", statusCounts.pending],
            ["Expired", statusCounts.expired],
            ["Cancelled", statusCounts.cancelled]
          ].map(([label, count]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {label}
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{count}</p>
            </div>
          ))}
        </div>

        <nav
          aria-label="Filter subscriptions"
          className="mt-5 flex flex-wrap gap-2"
        >
          {["all", ...SUBSCRIPTION_STATUSES].map((filter) => (
            <Link
              key={filter}
              href={pageHref(filter, 1)}
              aria-current={status === filter ? "page" : undefined}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold capitalize transition ${
                status === filter
                  ? "border-[#2764f5] bg-[#2764f5] text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-[#c6d6ff] hover:text-[#245ee5]"
              }`}
            >
              {filter === "all" ? "All subscriptions" : filter}
            </Link>
          ))}
        </nav>

        {status === "trial" ? (
          <p className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-900">
            Trial subscriptions are not currently stored in the membership
            records, so there are no trial details to display.
          </p>
        ) : null}

        {visibleSubscriptions.length ? (
          <ul className="mt-5 grid gap-3">
            {visibleSubscriptions.map((subscription) => {
              const profile = profiles.get(subscription.user_id);
              const plan = plans.get(subscription.plan_slug);
              const current = isCurrentlyActive(subscription, now);
              return (
                <li
                  key={subscription.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="break-words text-base font-bold text-slate-950">
                        {profile?.full_name.trim() || "Name not provided"}
                      </h2>
                      <p className="mt-1 break-all text-sm text-[#2764f5]">
                        {profile?.email || "Email not available"}
                      </p>
                    </div>
                    <span
                      className={`w-fit rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${getStatusClass(
                        current ? "active" : subscription.status
                      )}`}
                    >
                      {current ? "Active" : subscription.status}
                    </span>
                  </div>

                  <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <dt className="font-semibold uppercase tracking-wide text-slate-400">
                        Plan
                      </dt>
                      <dd className="mt-1 text-slate-700">
                        {plan?.name ?? subscription.plan_slug}
                        {plan ? ` · KES ${plan.price_kes}` : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold uppercase tracking-wide text-slate-400">
                        Starts
                      </dt>
                      <dd className="mt-1 text-slate-700">
                        {formatDate(subscription.starts_at)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold uppercase tracking-wide text-slate-400">
                        Expires
                      </dt>
                      <dd className="mt-1 text-slate-700">
                        {formatDate(subscription.expires_at)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold uppercase tracking-wide text-slate-400">
                        Created
                      </dt>
                      <dd className="mt-1 text-slate-700">
                        {formatDate(subscription.created_at)}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="font-semibold uppercase tracking-wide text-slate-400">
                        Subscription ID
                      </dt>
                      <dd className="mt-1 break-all font-mono text-slate-700">
                        {subscription.id}
                      </dd>
                    </div>
                    {subscription.notes ? (
                      <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="font-semibold uppercase tracking-wide text-slate-400">
                          Notes
                        </dt>
                        <dd className="mt-1 break-words text-slate-700">
                          {subscription.notes}
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                </li>
              );
            })}
          </ul>
        ) : status === "trial" ? null : (
          <p className="mt-5 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No subscriptions match this filter.
          </p>
        )}

        {pageCount > 1 ? (
          <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
            <p className="text-slate-600">
              Showing {startRecord}-{endRecord} of {filteredSubscriptions.length}
            </p>
            <div className="flex gap-2">
              {currentPage > 1 ? (
                <Link
                  href={pageHref(status, currentPage - 1)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold hover:border-[#2764f5] hover:text-[#245ee5]"
                >
                  Previous
                </Link>
              ) : null}
              {currentPage < pageCount ? (
                <Link
                  href={pageHref(status, currentPage + 1)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold hover:border-[#2764f5] hover:text-[#245ee5]"
                >
                  Next
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}