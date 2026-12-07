import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

type RoleRow = { role: string };
type MembershipRow = {
  status: string;
  starts_at: string | null;
  expires_at: string | null;
};
type PaymentRow = {
  status: string;
  amount_kes: number;
  plan_slug?: string;
};
type ResourceRow = { published: boolean };

export async function getAdminDashboardStats() {
  const supabase = createAdminClient();
  const [
    profilesResponse,
    membershipsResponse,
    paymentsResponse,
    resourcesResponse,
    schemePaymentsResponse
  ] = await Promise.all([
    supabase.from("profiles").select("role"),
    supabase.from("memberships").select("status, starts_at, expires_at"),
    supabase.from("payment_transactions").select("status, amount_kes, plan_slug"),
    supabase.from("resources").select("published"),
    supabase.from("scheme_payment_transactions").select("status, amount_kes")
  ]);

  const errors = [
    profilesResponse.error,
    membershipsResponse.error,
    paymentsResponse.error,
    resourcesResponse.error,
    schemePaymentsResponse.error
  ];
  const failedQuery = errors.find((error) => error !== null);

  if (failedQuery) {
    throw new Error(`Could not load admin overview: ${failedQuery.message}`);
  }

  const profiles = (profilesResponse.data ?? []) as RoleRow[];
  const memberships = (membershipsResponse.data ?? []) as MembershipRow[];
  const payments = (paymentsResponse.data ?? []) as PaymentRow[];
  const resources = (resourcesResponse.data ?? []) as ResourceRow[];
  const schemePayments = (schemePaymentsResponse.data ?? []) as PaymentRow[];
  const now = Date.now();
  const activeMemberships = memberships.filter((membership) => {
    if (membership.status !== "active") {
      return false;
    }

    const startsAt = membership.starts_at
      ? Date.parse(membership.starts_at)
      : null;
    const expiresAt = membership.expires_at
      ? Date.parse(membership.expires_at)
      : null;

    return (
      (!startsAt || !Number.isFinite(startsAt) || startsAt <= now) &&
      (!expiresAt || !Number.isFinite(expiresAt) || expiresAt >= now)
    );
  });
  const successfulPayments = payments.filter(
    (payment) => payment.status === "success"
  );
  const successfulSchemePayments = schemePayments.filter(
    (payment) => payment.status === "success"
  );

  const revenueByProduct = new Map<string, { sales: number; revenueKes: number }>();
  for (const payment of successfulPayments) {
    const product = payment.plan_slug ?? "Membership";
    const totals = revenueByProduct.get(product) ?? { sales: 0, revenueKes: 0 };
    totals.sales += 1;
    totals.revenueKes += payment.amount_kes;
    revenueByProduct.set(product, totals);
  }

  return {
    users: profiles.length,
    members: profiles.filter((profile) => profile.role !== "admin").length,
    admins: profiles.filter((profile) => profile.role === "admin").length,
    activeSubscriptions: activeMemberships.length,
    revenueKes: successfulPayments.reduce(
      (total, payment) => total + payment.amount_kes,
      0
    ),
    failedPayments:
      payments.filter((payment) => payment.status === "failed").length +
      schemePayments.filter((payment) => payment.status === "failed").length,
    pendingPayments:
      payments.filter((payment) => payment.status === "initialized").length +
      schemePayments.filter((payment) => payment.status === "initialized")
        .length,
    resources: resources.length,
    revenueByProduct: Array.from(revenueByProduct.entries()),
    oneTimeSales: successfulSchemePayments.length,
    oneTimeRevenueKes: successfulSchemePayments.reduce(
      (total, payment) => total + payment.amount_kes,
      0
    )
  };
}
