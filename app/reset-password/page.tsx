import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";

type ResetPasswordPageProps = {
  searchParams?: Promise<{
    email?: string;
    error?: string;
    message?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Enter your Kurevise OTP code and set a new password.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function ResetPasswordPage({
  searchParams
}: ResetPasswordPageProps) {
  const params = (await searchParams) ?? {};
  const email =
    typeof params.email === "string" ? decodeURIComponent(params.email) : "";
  const error =
    typeof params.error === "string" ? decodeURIComponent(params.error) : "";
  const message =
    typeof params.message === "string"
      ? decodeURIComponent(params.message)
      : "";

  return (
    <AuthShell title="RESET PASSWORD">
      <div className="grid gap-4">
        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {error}
          </div>
        ) : null}

        {message ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {message}
          </div>
        ) : null}

        <form action="/auth/reset-password" method="post" className="grid gap-5">
          <div>
            <label htmlFor="email" className="sr-only">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={email}
              placeholder="Email address"
              required
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label htmlFor="otp" className="sr-only">
              OTP code
            </label>
            <input
              id="otp"
              name="otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit code"
              required
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label htmlFor="password" className="sr-only">
              New password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              minLength={8}
              placeholder="New password"
              required
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label htmlFor="confirm_password" className="sr-only">
              Confirm password
            </label>
            <input
              id="confirm_password"
              name="confirm_password"
              type="password"
              minLength={8}
              placeholder="Confirm password"
              required
              className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2764f5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            className="brand-button-primary mt-2 rounded-lg px-5 py-3 text-sm font-semibold text-white transition"
          >
            UPDATE PASSWORD
          </button>
        </form>

        <Link
          href="/forgot-password"
          className="brand-button-secondary inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition"
        >
          REQUEST NEW CODE
        </Link>
      </div>
    </AuthShell>
  );
}
