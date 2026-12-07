import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { getSafeRedirectPath } from "@/lib/auth";

type SignupPageProps = {
  searchParams?: Promise<{
    error?: string;
    message?: string;
    next?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create a Kurevise account.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = (await searchParams) ?? {};
  const next = getSafeRedirectPath(params.next);
  const error =
    typeof params.error === "string" ? decodeURIComponent(params.error) : "";
  const message =
    typeof params.message === "string"
      ? decodeURIComponent(params.message)
      : "";

  return (
    <AuthShell
      title="SIGN UP"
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

        <form action="/auth/signup" method="post" className="grid gap-5">
          <input type="hidden" name="next" value={next} />

          <div>
            <label htmlFor="full_name" className="sr-only">
              Full name
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              placeholder="Full name"
              required
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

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
              minLength={8}
              placeholder="Password"
              required
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            className="brand-button-primary mt-2 rounded-lg px-5 py-3 text-sm font-semibold text-white transition"
          >
            CONTINUE
          </button>
        </form>

        <Link
          href={`/login?next=${encodeURIComponent(next)}`}
          className="brand-button-secondary inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition"
        >
          LOGIN
        </Link>
      </div>
    </AuthShell>
  );
}
