import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/kurevise-logo.png";
import { getCurrentMemberContext, hasAdminAccess } from "@/lib/membership";
import { MobileHeaderMenu } from "@/components/site/mobile-header-menu";

const navItems = [
  { label: "CBE Learning", href: "/" },
  { label: "Pre-School Classes", href: "/classes" },
  { label: "For Teachers", href: "/teachers" },
  { label: "Schemes & Lesson Plans", href: "/scheme-bot" },
  { label: "Plans & Pricing", href: "/pricing" },
  { label: "Resource Studio", href: "/resources" }
] as const;

export async function SiteHeader() {
  const memberContext = await getCurrentMemberContext();
  const navigation = hasAdminAccess(memberContext.profile)
    ? [...navItems, { label: "Admin", href: "/admin" }]
    : navItems;

  return (
    <header className="sticky top-0 z-50 border-b border-[#e6eaf0] bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-[1360px] px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <Link href="/" className="shrink-0">
            <Image
              src={logo}
              alt="Kurevise — CBE Education Partner"
              width={420}
              height={128}
              priority
              className="h-10 w-auto sm:h-12"
            />
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/classes"
              className="rounded-full bg-[#2764f5] px-3 py-2 text-xs font-semibold text-white shadow-[0_10px_18px_rgba(39,100,245,0.2)] transition hover:bg-[#1d53d5] sm:px-4 sm:py-2.5 sm:text-sm"
            >
              Classes
            </Link>
            <MobileHeaderMenu
              navigation={navigation}
              isAuthenticated={Boolean(memberContext.user)}
            />
          </div>
        </div>

        <div className="hidden items-center justify-between gap-6 lg:flex">
          <Link href="/" className="shrink-0">
            <Image
              src={logo}
              alt="Kurevise — CBE Education Partner"
              width={420}
              height={128}
              priority
              className="h-[58px] w-auto"
            />
          </Link>

          <nav className="flex items-center justify-center gap-1">
            {navigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-md px-3 py-2 text-[13px] font-semibold text-slate-600 transition hover:text-[#8b1038] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2764f5]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {memberContext.user ? (
              <>
                <Link
                  href="/account"
                  className="rounded-lg bg-[#8b1038] px-5 py-2.5 text-center text-sm font-bold text-white transition hover:bg-[#6e0d2b]"
                >
                  My Account
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-[#8b1038] px-5 py-2.5 text-center text-sm font-bold text-white transition hover:bg-[#6e0d2b]"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
