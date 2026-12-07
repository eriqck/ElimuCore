"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import codingArtwork from "@/assets/coding.png";
import familyArtwork from "@/assets/family.png";
import numbersArtwork from "@/assets/numbers1.png";

type HeroSlide = {
  image: StaticImageData;
  alt: string;
  href: string;
  ctaLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
  title: string;
  emphasis: string;
};

const slides: HeroSlide[] = [
  {
    image: familyArtwork,
    alt: "A parent guiding two children through their schoolwork",
    href: "/resources",
    ctaLabel: "Explore CBE resources",
    secondaryHref: "/classes",
    secondaryLabel: "See Self Learning Classes",
    title: "Support for",
    emphasis: "every learner."
  },
  {
    image: codingArtwork,
    alt: "Children learning coding on laptops",
    href: "/classes",
    ctaLabel: "See Self Learning Classes",
    secondaryHref: "/resources",
    secondaryLabel: "Browse CBE resources",
    title: "Learn coding.",
    emphasis: "Build the future."
  },
  {
    image: numbersArtwork,
    alt: "Learners practicing foundational numeracy",
    href: "/resources",
    ctaLabel: "Find learning resources",
    secondaryHref: "/account",
    secondaryLabel: "View membership",
    title: "Make learning",
    emphasis: "a daily habit."
  }
];

const autoAdvanceDelay = 6500;

export function HeroGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = slides[activeIndex];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, autoAdvanceDelay);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="bg-[linear-gradient(112deg,#eef5ff_0%,#fbfdff_54%,#fff8df_100%)]">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-7 lg:px-10">
        <div className="grid items-center gap-8 py-10 sm:py-12 lg:min-h-[500px] lg:grid-cols-[0.88fr_1.12fr] lg:gap-12 lg:py-8">
          <div className="order-2 max-w-[570px] lg:order-1">
            <h1 className="font-display text-[clamp(2.8rem,5.4vw,4.7rem)] leading-[0.98] tracking-[-0.045em] text-[#172a45]">
              {activeSlide.title}{" "}
              <span className="italic text-[#2764f5]">
                {activeSlide.emphasis}
              </span>
            </h1>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={activeSlide.href}
                className="inline-flex min-h-12 items-center gap-4 rounded-lg bg-[#2764f5] px-5 py-3 text-sm font-bold text-white shadow-[0_12px_24px_rgba(39,100,245,0.2)] transition hover:-translate-y-0.5 hover:bg-[#1d53d5]"
              >
                {activeSlide.ctaLabel}
              </Link>
              <Link
                href={activeSlide.secondaryHref}
                className="inline-flex min-h-12 items-center rounded-lg border border-[#b8ccff] bg-white/70 px-4 py-3 text-sm font-semibold text-[#245ee5] transition hover:bg-white"
              >
                {activeSlide.secondaryLabel}
              </Link>
            </div>

            <form
              action="/resources"
              method="get"
              className="mt-6 flex h-14 max-w-[500px] items-center gap-3 rounded-xl border border-[#c6d6ff] bg-white px-4 shadow-[0_8px_24px_rgba(39,100,245,0.06)]"
            >
              <input
                type="search"
                name="q"
                aria-label="Search learning topics"
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                aria-label="Search learning topics"
                className="h-10 shrink-0 rounded-lg bg-[#2764f5] px-4 text-xs font-semibold text-white transition hover:bg-[#1d53d5]"
              >
                Search
              </button>
            </form>

            <div className="mt-5 flex items-center gap-2" aria-label="Choose hero slide">
              {slides.map((slide, index) => (
                <button
                  key={slide.title}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show slide ${index + 1}`}
                  aria-pressed={activeIndex === index}
                  className={`h-2.5 rounded-full transition-all ${
                    activeIndex === index
                      ? "w-8 bg-[#2764f5]"
                      : "w-2.5 bg-[#d8c8c8] hover:bg-[#b9c9ed]"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative mx-auto h-[280px] w-full max-w-[680px] overflow-hidden rounded-[1.25rem] bg-[#e8edf5] shadow-[0_22px_55px_rgba(23,42,69,0.12)] sm:h-[360px] lg:h-[420px]">
              <Image
                key={activeSlide.alt}
                src={activeSlide.image}
                alt={activeSlide.alt}
                fill
                priority
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
