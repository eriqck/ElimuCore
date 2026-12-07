import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/kurevise-logo.png";

type AuthShellProps = {
  title: string;
  children: React.ReactNode;
};

export function AuthShell({ title, children }: AuthShellProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(112deg,#eef5ff_0%,#fbfdff_54%,#fff8df_100%)] px-4 py-10">
      <div className="relative w-full max-w-[26rem]">
        <Link
          href="/"
          className="mx-auto mb-6 flex w-fit items-center justify-center rounded-xl bg-white px-5 py-3 shadow-[0_12px_30px_rgba(23,42,69,0.09)] transition hover:-translate-y-0.5"
        >
          <Image
            src={logo}
            alt="Kurevise — CBE Education Partner"
            width={420}
            height={128}
            priority
            className="h-12 w-auto"
          />
        </Link>

        <section className="overflow-hidden rounded-2xl border border-[#dce6f8] bg-white shadow-[0_22px_55px_rgba(23,42,69,0.12)]">
          <div className="border-b border-slate-100 bg-[#f4f8ff] px-5 py-5 text-center sm:px-7">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#2764f5]">
              Your learning account
            </p>
            <h1 className="font-display mt-2 text-2xl font-semibold text-[#172a45] sm:text-3xl">
              {title}
            </h1>
          </div>

          <div className="px-5 py-6 sm:px-7 sm:py-7">{children}</div>
        </section>
      </div>
    </main>
  );
}
