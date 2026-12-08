import Link from "next/link";
import type { Metadata } from "next";
import { requireAdminMember } from "@/lib/admin";
import { getAdminDashboardStats } from "@/lib/admin-dashboard";

export const metadata: Metadata = {
  title: "Admin overview",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdminMember();
  const stats = await getAdminDashboardStats();

  const cards = [
    {
      label: "Users",
      value: String(stats.users),
      href: "/admin/users",
      color: "from-[#2764f5] to-[#4380ff]"
    },
    {
      label: "Users By Role",
      value: `member: ${stats.members}\nadmin: ${stats.admins}`,
      href: "/admin/users?view=roles",
      color: "from-[#05a9c5] to-[#19c1d1]"
    },
    {
      label: "Active Subscriptions",
      value: String(stats.activeSubscriptions),
      href: "/admin/subscriptions?status=active",
      color: "from-[#8054e9] to-[#9875f1]"
    },
    {
      label: "Revenue Kes",
      value: String(stats.revenueKes),
      href: "/admin/payments?status=success&type=membership",
      color: "from-[#13aa68] to-[#51c584]"
    },
    {
      label: "Trials",
      value: "0",
      href: "/admin/subscriptions?status=trial",
      color: "from-[#2764f5] to-[#4380ff]"
    },
    {
      label: "Failed Payments",
      value: String(stats.failedPayments),
      href: "/admin/payments?status=failed",
      color: "from-[#05a9c5] to-[#19c1d1]"
    },
    {
      label: "Pending Payments",
      value: String(stats.pendingPayments),
      href: "/admin/payments?status=initialized",
      color: "from-[#8054e9] to-[#9875f1]"
    },
    {
      label: "Resources",
      value: String(stats.resources),
      href: "/admin/resources",
      color: "from-[#13aa68] to-[#51c584]"
    },
    {
      label: "Revenue By Product",
      value: stats.revenueByProduct.length
        ? stats.revenueByProduct
            .map(([product, values]) => `${product}: ${values.revenueKes}`)
            .join("\n")
        : "0",
      href: "/admin/payments?view=products",
      color: "from-[#2764f5] to-[#4380ff]"
    },
    {
      label: "One Time Sales",
      value: `sales: ${stats.oneTimeSales}\nrevenue kes: ${stats.oneTimeRevenueKes}`,
      href: "/admin/payments?type=one-time&status=success",
      color: "from-[#05a9c5] to-[#19c1d1]"
    }
  ] as const;

  return (
    <main className="min-h-screen bg-white px-5 py-8 sm:px-7 lg:px-10">
      <section className="mx-auto max-w-[1050px]">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#2764f5]">
              Kurevise control centre
            </p>
            <h1 className="font-display mt-3 text-4xl tracking-tight text-[#172a45] sm:text-5xl">
              Platform <span className="italic text-[#2764f5]">overview.</span>
            </h1>
          </div>
          <Link
            href="/admin/upload"
            className="inline-flex items-center gap-3 rounded-lg bg-[#2764f5] px-5 py-3 text-sm font-bold text-white shadow-[0_12px_24px_rgba(39,100,245,0.2)] transition hover:bg-[#1d53d5]"
          >
            Upload resource <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/admin/resources"
            className="inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-[#c6d6ff] hover:text-[#245ee5]"
          >
            Manage resources <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/admin/upload#drafts"
            className="inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-[#c6d6ff] hover:text-[#245ee5]"
          >
            View saved drafts <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-[#c6d6ff] hover:text-[#245ee5]"
          >
            Manage users <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, index) => (
            <Link
              key={card.label}
              href={card.href}
              aria-label={`View ${card.label} details`}
              className="group block rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2764f5]/30"
            >
              <article
                className={`flex h-full flex-col rounded-xl bg-gradient-to-br ${card.color} p-4 text-white shadow-[0_12px_28px_rgba(23,42,69,0.1)] transition duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_18px_36px_rgba(23,42,69,0.18)] ${
                  index < 4 || index > 7 ? "min-h-[132px]" : "min-h-[94px]"
                }`}
              >
                <p className="text-[10px] font-bold tracking-wide text-white/85">
                  {card.label}
                </p>
                <p className="font-display mt-3 whitespace-pre-line text-2xl font-semibold leading-tight">
                  {card.value}
                </p>
                <span className="mt-auto pt-3 text-[10px] font-bold uppercase tracking-wide text-white/75">
                  View details <span aria-hidden="true">→</span>
                </span>
              </article>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
