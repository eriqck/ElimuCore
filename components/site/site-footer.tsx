import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/kurevise-logo.png";

export function SiteFooter() {
  return (
    <footer
      id="footer"
      className="bg-[linear-gradient(108deg,#19346e_0%,#1b438e_56%,#006b70_100%)] px-5 py-7 text-white sm:px-7 lg:px-10"
    >
      <div className="mx-auto max-w-[1140px]">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/" aria-label="Kurevise home" className="inline-flex">
              <Image
                src={logo}
                alt="Kurevise — CBE Education Partner"
                width={420}
                height={128}
                className="h-12 w-auto sm:h-14"
              />
            </Link>
            <p className="font-display text-sm italic text-[#f4c2d2]">
              Learn. Improve. Succeed.
            </p>
          </div>
          <p className="mt-5 text-[9px] text-white/55">
            © 2026 Kurevise. Kenyan learning, made approachable.
          </p>
        </div>

      </div>
    </footer>
  );
}
