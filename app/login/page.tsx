import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { getSafeRedirectPath } from "@/lib/auth";

type LoginPageProps = {
  searchParams?: Promise<{
    error?: string;
    message?: string;
    next?: string;
    success?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Login",
  description: "Login to Kurevise.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = (await searchParams) ?? {};
  const next = getSafeRedirectPath(params.next);
  const error =
    typeof params.error === "string" ? decodeURIComponent(params.error) : "";
  const message =
    typeof params.message === "string"
      ? decodeURIComponent(params.message)
      : "";
  const success =
    typeof params.success === "string"
      ? decodeURIComponent(params.success)
      : "";

  return (
    <AuthShell
      title="LOGIN"
    >
      <div className="grid gap-4">
        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {error}
          </div>
        ) : null}

        {message ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            {message}
          </div>
        ) : null}

        {success ? (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            {success}
          </div>
        ) : null}

        <form action="/auth/login" method="post" className="grid gap-5">
          <input type="hidden" name="next" value={next} />

          <div>
            <label htmlFor="email" className="sr-only">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Email address"
              required
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Password"
              required
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-semibold text-[#2764f5] transition hover:text-[#1d53d5]"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="brand-button-primary mt-2 rounded-lg px-5 py-3 text-sm font-semibold text-white transition"
          >
            CONTINUE
          </button>
        </form>

        <Link
          href={`/signup?next=${encodeURIComponent(next)}`}
          className="brand-button-secondary inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition"
        >
          REGISTER AN ACCOUNT
        </Link>
      </div>
    </AuthShell>
  );
}
