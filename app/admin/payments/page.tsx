import Link from "next/link";
import type { Metadata } from "next";
import { requireAdminMember } from "@/lib/admin";
import { getAllAdminRows } from "@/lib/admin-list";
import { createAdminClient } from "@/lib/supabase/admin";

type PaymentStatus = "initialized" | "success" | "failed" | "abandoned";
type PaymentType = "all" | "membership" | "one-time";

type MembershipPaymentRow = {
  id: string;
  user_id: string;
  plan_slug: string;
  provider: string;
  reference: string;
  status: PaymentStatus;
  amount_kes: number;
  currency: string;
  customer_email: string;
  paystack_transaction_id: string | null;
  paid_at: string | null;
  activated_membership_id: string | null;
  created_at: string;
};

type OneTimePaymentRow = {
  id: string;
  scheme_request_id: string;
  user_id: string;
  provider: string;
  reference: string;
  status: PaymentStatus;
  amount_kes: number;
  currency: string;
  customer_email: string;
  paystack_transaction_id: string | null;
  paid_at: string | null;
  created_at: string;
};

type PlanRow = {
  slug: string;
  name: string;
};

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
};

type SchemeRequestRow = {
  id: string;
  status: string;
  access_mode: string;
  stage: string;
  class_label: string;
  subject: string;
  term: string;
  year: number;
  school_name: string;
  teacher_name: string;
  textbook: string;
  generated_title: string | null;
  created_at: string;
};

type PaymentRecord = {
  id: string;
  source: Exclude<PaymentType, "all">;
  userId: string;
  reference: string;
  status: PaymentStatus;
  amountKes: number;
  currency: string;
  customerEmail: string;
  provider: string;
  providerTransactionId: string | null;
  paidAt: string | null;
  createdAt: string;
  planSlug?: string;
  schemeRequestId?: string;
  activatedMembershipId?: string | null;
};

type AdminPaymentsPageProps = {
  searchParams?: Promise<{
    status?: string;
    type?: string;
    view?: string;
    plan?: string;
    page?: string;
  }>;
};

const PAYMENT_STATUSES = [
  "success",
  "failed",
  "initialized",
  "abandoned"
] as const;
const PAGE_SIZE = 50;

export const metadata: Metadata = {
  title: "Payments and revenue",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

function formatAmount(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-KE")}`;
  }
}

function formatDate(value: string | null) {
  if (!value) {
    return "Not recorded";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not recorded"
    : new Intl.DateTimeFormat("en-KE", {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(date);
}

function statusClass(status: string) {
  switch (status) {
    case "success":
      return "bg-emerald-50 text-emerald-700";
    case "failed":
      return "bg-rose-50 text-rose-700";
    case "initialized":
      return "bg-amber-50 text-amber-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function paymentsHref({
  status,
  type,
  view,
  plan,
  page
}: {
  status: string;
  type: PaymentType;
  view: string;
  plan: string;
  page: number;
}) {
  const params = new URLSearchParams();
  if (status !== "all") {
    params.set("status", status);
  }
  if (type !== "all") {
    params.set("type", type);
  }
  if (view) {
    params.set("view", view);
  }
  if (plan) {
    params.set("plan", plan);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/admin/payments${query ? `?${query}` : ""}`;
}

export default async function AdminPaymentsPage({
  searchParams
}: AdminPaymentsPageProps) {
  await requireAdminMember("/admin/payments");
  const params = (await searchParams) ?? {};
  const productsView = params.view === "products";
  const requestedStatus = productsView ? "success" : params.status ?? "all";
  const status =
    requestedStatus === "all" ||
    PAYMENT_STATUSES.includes(
      requestedStatus as (typeof PAYMENT_STATUSES)[number]
    )
      ? requestedStatus
      : "all";
  const requestedType = productsView ? "membership" : params.type ?? "all";
  const type: PaymentType =
    requestedType === "membership" || requestedType === "one-time"
      ? requestedType
      : "all";
  const selectedPlan = productsView ? params.plan ?? "" : "";
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0
    ? requestedPage
    : 1;
  const supabase = createAdminClient();
  const [membershipPayments, oneTimePayments, plansResponse] = await Promise.all([
    type === "one-time"
      ? Promise.resolve([] as MembershipPaymentRow[])
      : getAllAdminRows<MembershipPaymentRow>((from, to) =>
          supabase
            .from("payment_transactions")
            .select(
              "id, user_id, plan_slug, provider, reference, status, amount_kes, currency, customer_email, paystack_transaction_id, paid_at, activated_membership_id, created_at"
            )
            .order("created_at", { ascending: false })
            .range(from, to),
          "membership payments"
        ),
    type === "membership"
      ? Promise.resolve([] as OneTimePaymentRow[])
      : getAllAdminRows<OneTimePaymentRow>((from, to) =>
          supabase
            .from("scheme_payment_transactions")
            .select(
              "id, scheme_request_id, user_id, provider, reference, status, amount_kes, currency, customer_email, paystack_transaction_id, paid_at, created_at"
            )
            .order("created_at", { ascending: false })
            .range(from, to),
          "one-time payments"
        ),
    supabase.from("membership_plans").select("slug, name")
  ]);

  if (plansResponse.error) {
    throw new Error(
      `Could not load membership product names: ${plansResponse.error.message}`
    );
  }

  const plans = new Map(
    ((plansResponse.data ?? []) as PlanRow[]).map((plan) => [
      plan.slug,
      plan.name
    ])
  );
  const allRecords: PaymentRecord[] = [
    ...membershipPayments.map((payment) => ({
      id: payment.id,
      source: "membership" as const,
      userId: payment.user_id,
      reference: payment.reference,
      status: payment.status,
      amountKes: payment.amount_kes,
      currency: payment.currency,
      customerEmail: payment.customer_email,
      provider: payment.provider,
      providerTransactionId: payment.paystack_transaction_id,
      paidAt: payment.paid_at,
      createdAt: payment.created_at,
      planSlug: payment.plan_slug,
      activatedMembershipId: payment.activated_membership_id
    })),
    ...oneTimePayments.map((payment) => ({
      id: payment.id,
      source: "one-time" as const,
      userId: payment.user_id,
      reference: payment.reference,
      status: payment.status,
      amountKes: payment.amount_kes,
      currency: payment.currency,
      customerEmail: payment.customer_email,
      provider: payment.provider,
      providerTransactionId: payment.paystack_transaction_id,
      paidAt: payment.paid_at,
      createdAt: payment.created_at,
      schemeRequestId: payment.scheme_request_id
    }))
  ];
  const records = allRecords
    .filter((record) => status === "all" || record.status === status)
    .filter((record) => !selectedPlan || record.planSlug === selectedPlan)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  const productTotals = new Map<string, { sales: number; revenueKes: number }>();
  for (const payment of membershipPayments) {
    if (payment.status !== "success") {
      continue;
    }

    const totals = productTotals.get(payment.plan_slug) ?? {
      sales: 0,
      revenueKes: 0
    };
    totals.sales += 1;
    totals.revenueKes += payment.amount_kes;
    productTotals.set(payment.plan_slug, totals);
  }

  const productRows = Array.from(productTotals.entries()).sort(
    (left, right) => right[1].revenueKes - left[1].revenueKes
  );
  const productOnlyView = productsView && !selectedPlan;
  const pageCount = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleRecords = productOnlyView
    ? []
    : records.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const userIds = [...new Set(visibleRecords.map((record) => record.userId))];
  const requestIds = [
    ...new Set(
      visibleRecords
        .map((record) => record.schemeRequestId)
        .filter((id): id is string => Boolean(id))
    )
  ];
  const [profilesResponse, requestsResponse] = await Promise.all([
    userIds.length
      ? supabase
          .from("profiles")
          .select("id, email, full_name")
          .in("id", userIds)
      : Promise.resolve({ data: [], error: null }),
    requestIds.length
      ? supabase
          .from("scheme_requests")
          .select(
            "id, status, access_mode, stage, class_label, subject, term, year, school_name, teacher_name, textbook, generated_title, created_at"
          )
          .in("id", requestIds)
      : Promise.resolve({ data: [], error: null })
  ]);

  if (profilesResponse.error) {
    throw new Error(
      `Could not load payment customer details: ${profilesResponse.error.message}`
    );
  }
  if (requestsResponse.error) {
    throw new Error(
      `Could not load one-time purchase details: ${requestsResponse.error.message}`
    );
  }

  const profiles = new Map(
    ((profilesResponse.data ?? []) as ProfileRow[]).map((profile) => [
      profile.id,
      profile
    ])
  );
  const requests = new Map(
    ((requestsResponse.data ?? []) as SchemeRequestRow[]).map((request) => [
      request.id,
      request
    ])
  );
  const displayedStatus = productsView ? "success" : status;
  const displayedType = productsView ? "membership" : type;
  const startRecord = records.length
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0;
  const endRecord = Math.min(currentPage * PAGE_SIZE, records.length);
  const title = productOnlyView
    ? "Revenue by product"
    : productsView
      ? `Revenue by product: ${plans.get(selectedPlan) ?? selectedPlan}`
      : type === "one-time"
        ? "One-time sales"
        : "Payments and revenue";

  return (
    <main className="min-h-screen bg-[#f7f9fc] px-4 py-6 text-[#172a45] sm:px-6 lg:px-10">
      <section className="mx-auto max-w-6xl">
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
              {title}
            </h1>
          </div>
          <p className="text-sm font-semibold text-slate-500">
            {productOnlyView
              ? `${productRows.length} product${productRows.length === 1 ? "" : "s"}`
              : `${records.length} transaction${records.length === 1 ? "" : "s"}`}
          </p>
        </div>

        {productsView ? (
          <div className="mt-5">
            {selectedPlan ? (
              <Link
                href="/admin/payments?view=products"
                className="text-sm font-semibold text-[#2764f5] hover:underline"
              >
                ← All products
              </Link>
            ) : null}
          </div>
        ) : (
          <>
            <nav
              aria-label="Filter payment status"
              className="mt-5 flex flex-wrap gap-2"
            >
              {["all", ...PAYMENT_STATUSES].map((filter) => (
                <Link
                  key={filter}
                  href={paymentsHref({
                    status: filter,
                    type,
                    view: "",
                    plan: "",
                    page: 1
                  })}
                  aria-current={status === filter ? "page" : undefined}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold capitalize transition ${
                    status === filter
                      ? "border-[#2764f5] bg-[#2764f5] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-[#c6d6ff] hover:text-[#245ee5]"
                  }`}
                >
                  {filter === "all"
                    ? "All statuses"
                    : filter === "initialized"
                      ? "Pending"
                      : filter}
                </Link>
              ))}
            </nav>
            <nav
              aria-label="Filter payment type"
              className="mt-3 flex flex-wrap gap-2"
            >
              {(["all", "membership", "one-time"] as const).map((filter) => (
                <Link
                  key={filter}
                  href={paymentsHref({
                    status,
                    type: filter,
                    view: "",
                    plan: "",
                    page: 1
                  })}
                  aria-current={type === filter ? "page" : undefined}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    type === filter
                      ? "border-slate-800 bg-slate-800 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                  }`}
                >
                  {filter === "all"
                    ? "All payment types"
                    : filter === "one-time"
                      ? "One-time sales"
                      : "Membership payments"}
                </Link>
              ))}
              <Link
                href="/admin/payments?view=products"
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[#c6d6ff] hover:text-[#245ee5]"
              >
                Revenue by product
              </Link>
            </nav>
          </>
        )}

        {productOnlyView ? (
          productRows.length ? (
            <ul className="mt-5 grid gap-3">
              {productRows.map(([slug, totals]) => (
                <li key={slug}>
                  <Link
                    href={`/admin/payments?view=products&plan=${encodeURIComponent(slug)}`}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#c6d6ff] hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h2 className="text-base font-bold text-slate-950">
                        {plans.get(slug) ?? slug}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">{slug}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <p className="text-slate-600">
                        {totals.sales} sale{totals.sales === 1 ? "" : "s"}
                      </p>
                      <p className="font-bold text-emerald-700">
                        KES {totals.revenueKes.toLocaleString("en-KE")}
                      </p>
                      <span className="font-bold text-[#2764f5]" aria-hidden="true">
                        →
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No successful membership sales have been recorded by product.
            </p>
          )
        ) : visibleRecords.length ? (
          <>
            <ul className="mt-5 grid gap-3">
              {visibleRecords.map((record) => {
                const profile = profiles.get(record.userId);
                const request = record.schemeRequestId
                  ? requests.get(record.schemeRequestId)
                  : null;
                const productName = record.planSlug
                  ? plans.get(record.planSlug) ?? record.planSlug
                  : request?.generated_title ||
                    (request
                      ? `${request.class_label} · ${request.subject}`
                      : "Teacher document");

                return (
                  <li
                    key={`${record.source}-${record.id}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="break-words text-base font-bold text-slate-950">
                            {productName}
                          </h2>
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusClass(
                              record.status
                            )}`}
                          >
                            {record.status === "initialized"
                              ? "Pending"
                              : record.status}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                            {record.source === "one-time"
                              ? "One-time"
                              : "Membership"}
                          </span>
                        </div>
                        <p className="mt-1 break-all text-sm text-[#2764f5]">
                          {profile?.full_name
                            ? `${profile.full_name} · `
                            : ""}
                          {profile?.email || record.customerEmail || "Email unavailable"}
                        </p>
                      </div>
                      <p className="shrink-0 text-lg font-bold text-slate-900">
                        {formatAmount(record.amountKes, record.currency)}
                      </p>
                    </div>

                    <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <dt className="font-semibold uppercase tracking-wide text-slate-400">
                          Reference
                        </dt>
                        <dd className="mt-1 break-all font-mono text-slate-700">
                          {record.reference}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold uppercase tracking-wide text-slate-400">
                          Provider
                        </dt>
                        <dd className="mt-1 text-slate-700">{record.provider}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold uppercase tracking-wide text-slate-400">
                          Created
                        </dt>
                        <dd className="mt-1 text-slate-700">
                          {formatDate(record.createdAt)}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold uppercase tracking-wide text-slate-400">
                          Paid at
                        </dt>
                        <dd className="mt-1 text-slate-700">
                          {formatDate(record.paidAt)}
                        </dd>
                      </div>
                      {record.providerTransactionId ? (
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-slate-400">
                            Paystack transaction
                          </dt>
                          <dd className="mt-1 break-all font-mono text-slate-700">
                            {record.providerTransactionId}
                          </dd>
                        </div>
                      ) : null}
                      {request ? (
                        <>
                          <div>
                            <dt className="font-semibold uppercase tracking-wide text-slate-400">
                              Class and subject
                            </dt>
                            <dd className="mt-1 text-slate-700">
                              {request.class_label} · {request.subject} · {request.stage}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-semibold uppercase tracking-wide text-slate-400">
                              Term and year
                            </dt>
                            <dd className="mt-1 text-slate-700">
                              {request.term} · {request.year}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-semibold uppercase tracking-wide text-slate-400">
                              Request status
                            </dt>
                            <dd className="mt-1 text-slate-700">
                              {request.status} · {request.access_mode}
                            </dd>
                          </div>
                          {request.school_name || request.teacher_name ? (
                            <div>
                              <dt className="font-semibold uppercase tracking-wide text-slate-400">
                                School and teacher
                              </dt>
                              <dd className="mt-1 text-slate-700">
                                {[request.school_name, request.teacher_name]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </dd>
                            </div>
                          ) : null}
                          {request.textbook ? (
                            <div>
                              <dt className="font-semibold uppercase tracking-wide text-slate-400">
                                Textbook
                              </dt>
                              <dd className="mt-1 text-slate-700">
                                {request.textbook}
                              </dd>
                            </div>
                          ) : null}
                        </>
                      ) : null}
                    </dl>

                    <details className="mt-4 border-t border-slate-100 pt-3">
                      <summary className="cursor-pointer text-xs font-bold text-slate-500">
                        Technical record details
                      </summary>
                      <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-slate-400">
                            Transaction ID
                          </dt>
                          <dd className="mt-1 break-all font-mono text-slate-700">
                            {record.id}
                          </dd>
                        </div>
                        {record.activatedMembershipId ? (
                          <div>
                            <dt className="font-semibold uppercase tracking-wide text-slate-400">
                              Activated membership ID
                            </dt>
                            <dd className="mt-1 break-all font-mono text-slate-700">
                              {record.activatedMembershipId}
                            </dd>
                          </div>
                        ) : null}
                        {record.schemeRequestId ? (
                          <div>
                            <dt className="font-semibold uppercase tracking-wide text-slate-400">
                              Scheme request ID
                            </dt>
                            <dd className="mt-1 break-all font-mono text-slate-700">
                              {record.schemeRequestId}
                            </dd>
                          </div>
                        ) : null}
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-slate-400">
                            User ID
                          </dt>
                          <dd className="mt-1 break-all font-mono text-slate-700">
                            {record.userId}
                          </dd>
                        </div>
                      </dl>
                    </details>
                  </li>
                );
              })}
            </ul>

            {pageCount > 1 ? (
              <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
                <p className="text-slate-600">
                  Showing {startRecord}-{endRecord} of {records.length}
                </p>
                <div className="flex gap-2">
                  {currentPage > 1 ? (
                    <Link
                      href={paymentsHref({
                        status: displayedStatus,
                        type: displayedType,
                        view: productsView ? "products" : "",
                        plan: selectedPlan,
                        page: currentPage - 1
                      })}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold hover:border-[#2764f5] hover:text-[#245ee5]"
                    >
                      Previous
                    </Link>
                  ) : null}
                  {currentPage < pageCount ? (
                    <Link
                      href={paymentsHref({
                        status: displayedStatus,
                        type: displayedType,
                        view: productsView ? "products" : "",
                        plan: selectedPlan,
                        page: currentPage + 1
                      })}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold hover:border-[#2764f5] hover:text-[#245ee5]"
                    >
                      Next
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <p className="mt-5 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No transactions match these filters.
          </p>
        )}
      </section>
    </main>
  );
}