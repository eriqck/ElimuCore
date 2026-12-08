import Link from "next/link";
import type { Metadata } from "next";
import { requireAdminMember } from "@/lib/admin";
import { getAllAdminRows } from "@/lib/admin-list";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendAdminEmail } from "./actions";

type AdminUsersPageProps = {
  searchParams?: Promise<{
    sent?: string;
    error?: string;
    role?: string;
    view?: string;
    page?: string;
  }>;
};

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
};

type MembershipRow = {
  user_id: string;
  plan_slug: string;
  status: string;
  starts_at: string | null;
  expires_at: string | null;
  created_at: string;
};

export const metadata: Metadata = {
  title: "Manage users",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";
const PAGE_SIZE = 50;

function isMembershipActive(membership: MembershipRow) {
  if (membership.status !== "active") {
    return false;
  }

  const now = Date.now();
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
}

function formatDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium"
  }).format(new Date(value));
}

function getEmailError(error: string) {
  switch (error) {
    case "invalid":
      return "Enter a valid subject and message, then try again.";
    case "lookup":
      return "We could not load that user's email address. Please try again.";
    case "recipient":
      return "This user does not have an email address on their profile.";
    case "delivery":
      return "The email could not be sent. Check the email service configuration and try again.";
    default:
      return "";
  }
}

function usersPageHref(role: string, page: number, viewRoles: boolean) {
  const params = new URLSearchParams();
  if (role !== "all") {
    params.set("role", role);
  }
  if (viewRoles) {
    params.set("view", "roles");
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/admin/users${query ? `?${query}` : ""}`;
}

export default async function AdminUsersPage({
  searchParams
}: AdminUsersPageProps) {
  await requireAdminMember("/admin/users");
  const supabase = createAdminClient();
  const [params, users, memberships] = await Promise.all([
    searchParams ??
      Promise.resolve({
        sent: undefined,
        error: undefined,
        role: undefined,
        view: undefined,
        page: undefined
      }),
    getAllAdminRows<ProfileRow>(
      (from, to) =>
        supabase
          .from("profiles")
          .select("id, email, full_name, role, created_at")
          .order("created_at", { ascending: false })
          .range(from, to),
      "admin user directory"
    ),
    getAllAdminRows<MembershipRow>(
      (from, to) =>
        supabase
          .from("memberships")
          .select("user_id, plan_slug, status, starts_at, expires_at, created_at")
          .order("created_at", { ascending: false })
          .range(from, to),
      "user membership details"
    )
  ]);
  const roleFilter =
    params.role === "member" || params.role === "admin" ? params.role : "all";
  const viewRoles = params.view === "roles";
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const filteredUsers =
    roleFilter === "all"
      ? users
      : users.filter((user) => user.role === roleFilter);
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleUsers = filteredUsers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const roleCounts = {
    member: users.filter((user) => user.role !== "admin").length,
    admin: users.filter((user) => user.role === "admin").length
  };
  const membershipsByUserId = new Map<string, MembershipRow[]>();

  for (const membership of memberships) {
    const userMemberships = membershipsByUserId.get(membership.user_id) ?? [];
    userMemberships.push(membership);
    membershipsByUserId.set(membership.user_id, userMemberships);
  }

  const error = typeof params.error === "string" ? getEmailError(params.error) : "";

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
              Users
            </h1>
          </div>
          <p className="text-sm font-semibold text-slate-500">
            {filteredUsers.length} user{filteredUsers.length === 1 ? "" : "s"}
          </p>
        </div>

        {viewRoles ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {(["member", "admin"] as const).map((role) => (
              <Link
                key={role}
                href={usersPageHref(role, 1, true)}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#c6d6ff] hover:shadow-md"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {role === "member" ? "Members" : "Admins"}
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-950">
                  {roleCounts[role]}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#2764f5]">
                  View {role} accounts →
                </p>
              </Link>
            ))}
          </div>
        ) : null}

        <nav
          aria-label="Filter users by role"
          className="mt-5 flex flex-wrap gap-2"
        >
          {(["all", "member", "admin"] as const).map((role) => (
            <Link
              key={role}
              href={usersPageHref(role, 1, viewRoles)}
              aria-current={roleFilter === role ? "page" : undefined}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold capitalize transition ${
                roleFilter === role
                  ? "border-[#2764f5] bg-[#2764f5] text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-[#c6d6ff] hover:text-[#245ee5]"
              }`}
            >
              {role === "all" ? "All users" : role}
            </Link>
          ))}
        </nav>

        {params.sent === "1" ? (
          <div
            role="status"
            className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            Email sent successfully.
          </div>
        ) : null}
        {error ? (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {error}
          </div>
        ) : null}

        {visibleUsers.length > 0 ? (
          <ul className="mt-6 grid gap-4">
            {visibleUsers.map((user) => {
              const userMemberships = membershipsByUserId.get(user.id) ?? [];
              const currentMembership =
                userMemberships.find(isMembershipActive) ??
                userMemberships[0] ??
                null;
              const hasActiveMembership = currentMembership
                ? isMembershipActive(currentMembership)
                : false;
              const membershipLabel = currentMembership
                ? `${hasActiveMembership ? "Active" : currentMembership.status} · ${currentMembership.plan_slug}`
                : "No membership";

              return (
                <li
                  id={`user-${user.id}`}
                  key={user.id}
                  className="scroll-mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="break-words text-lg font-bold text-slate-950">
                          {user.full_name.trim() || "Name not provided"}
                        </h2>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                          {user.role}
                        </span>
                      </div>
                      <p className="mt-1 break-all text-sm font-medium text-[#2764f5]">
                        {user.email || "Email not provided"}
                      </p>
                      <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-slate-400">
                            Joined
                          </dt>
                          <dd className="mt-1 text-slate-700">
                            {formatDate(user.created_at)}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-slate-400">
                            Membership
                          </dt>
                          <dd className="mt-1 text-slate-700">
                            {membershipLabel}
                            {hasActiveMembership && currentMembership?.expires_at
                              ? ` · until ${formatDate(currentMembership.expires_at)}`
                              : ""}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <details className="group w-full rounded-xl border border-slate-200 bg-slate-50 p-4 lg:max-w-md">
                      <summary className="cursor-pointer list-none text-sm font-bold text-[#245ee5]">
                        Email user
                      </summary>
                      <form action={sendAdminEmail} className="mt-4 grid gap-3">
                        <input type="hidden" name="user_id" value={user.id} />
                        <label
                          htmlFor={`subject-${user.id}`}
                          className="text-xs font-semibold text-slate-700"
                        >
                          Subject
                        </label>
                        <input
                          id={`subject-${user.id}`}
                          name="subject"
                          required
                          minLength={2}
                          maxLength={160}
                          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
                        />
                        <label
                          htmlFor={`message-${user.id}`}
                          className="text-xs font-semibold text-slate-700"
                        >
                          Message
                        </label>
                        <textarea
                          id={`message-${user.id}`}
                          name="message"
                          required
                          maxLength={10000}
                          rows={5}
                          className="resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
                        />
                        <button
                          type="submit"
                          disabled={!user.email}
                          className="w-fit rounded-lg bg-[#2764f5] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1d53d5] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Send email
                        </button>
                      </form>
                    </details>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No users match this role filter.
          </p>
        )}

        {pageCount > 1 ? (
          <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
            <p className="text-slate-600">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}-
              {Math.min(currentPage * PAGE_SIZE, filteredUsers.length)} of{" "}
              {filteredUsers.length}
            </p>
            <div className="flex gap-2">
              {currentPage > 1 ? (
                <Link
                  href={usersPageHref(roleFilter, currentPage - 1, viewRoles)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold hover:border-[#2764f5] hover:text-[#245ee5]"
                >
                  Previous
                </Link>
              ) : null}
              {currentPage < pageCount ? (
                <Link
                  href={usersPageHref(roleFilter, currentPage + 1, viewRoles)}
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
