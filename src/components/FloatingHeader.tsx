"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SITE_CONFIG } from "@/data/siteConfig";
import { useMotionControl } from "./SmoothScrollProvider";

gsap.registerPlugin(useGSAP);

const SECTION_IDS = [
  "#hero",
  "#about",
  "#services",
  "#skillset",
  "#selected-works",
  "#footer",
];

export function FloatingHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeTarget, setActiveTarget] = useState<string>("#hero");
  const { prefersReducedMotion, scrollTo } = useMotionControl();

  useGSAP(
    () => {
      if (!headerRef.current) return;
      if (prefersReducedMotion) {
        gsap.set(headerRef.current, { y: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        headerRef.current,
        { y: -80, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: 0.1 }
      );
    },
    { scope: headerRef, dependencies: [prefersReducedMotion] }
  );

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.min(1, Math.max(0, y / maxScroll)));

      const scrollMarker = y + window.innerHeight * 0.38;
      let current = "#hero";
      for (const id of SECTION_IDS) {
        const el = document.querySelector<HTMLElement>(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveTarget(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      ref={headerRef}
      className={`fixed top-3.5 lg:top-5 inset-x-0 mx-auto z-50 w-fit max-w-[calc(100%-1.5rem)] rounded-full border backdrop-blur-xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        scrolled
          ? "h-[46px] lg:h-[50px] px-2.5 lg:px-3 bg-[#121212]/88 border-[#b30219]/45 shadow-[0_12px_36px_rgba(179,2,25,0.22),0_10px_28px_rgba(0,0,0,0.65)] scale-[0.985]"
          : "h-[48px] lg:h-[54px] px-3 lg:px-3.5 bg-[#121212]/55 border-white/12 shadow-[0_8px_28px_rgba(0,0,0,0.45)] scale-100"
      } flex items-center gap-2 sm:gap-3`}
    >
      {/* Subtle crimson scroll progress hairline along bottom edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-4 right-4 h-[1.5px] origin-left rounded-full bg-gradient-to-r from-[#b30219] via-[#e11d48] to-[#b30219] transition-opacity duration-300"
        style={{
          transform: `scaleX(${scrollProgress})`,
          opacity: scrolled ? 0.9 : 0,
        }}
      />

      <a
        href="#hero"
        onClick={(e) => {
          e.preventDefault();
          scrollTo("#hero");
        }}
        className="shrink-0 flex items-center justify-center pl-1.5 pr-1 py-1 rounded-full transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-white"
        aria-label="Satheem Visuals Home"
      >
        <img
          src={SITE_CONFIG.hero.logoSrc}
          alt="Satheem Visuals monogram"
          width={36}
          height={28}
          className="h-[24px] lg:h-[28px] w-auto object-contain"
        />
      </a>

      <span
        className={`hidden sm:block h-4 w-px shrink-0 transition-colors duration-500 ${
          scrolled ? "bg-[#b30219]/45" : "bg-white/15"
        }`}
        aria-hidden="true"
      />

      <nav
        aria-label="Primary navigation"
        className="flex items-center gap-1 overflow-x-auto no-scrollbar"
      >
        {SITE_CONFIG.navLinks.map((link) => {
          const isActive = link.target === activeTarget;

          return (
            <button
              key={link.label}
              type="button"
              onClick={() => scrollTo(link.target)}
              className={`group relative overflow-hidden whitespace-nowrap px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13.5px] lg:text-[14px] font-medium tracking-[-0.01em] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
                isActive
                  ? "bg-[#b30219] text-white shadow-[0_4px_18px_rgba(179,2,25,0.55)]"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {/* Crimson rising curtain fill on hover */}
              {!isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full bg-[#b30219] translate-y-[110%] scale-[0.9] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:scale-105"
                />
              )}

              {/* Smooth vertical rolling text */}
              <span className="relative z-10 inline-flex flex-col overflow-hidden h-[1.35em] leading-[1.35em]">
                <span className="inline-block transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-hover:opacity-0">
                  {link.label}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 inline-block translate-y-full opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 text-white"
                >
                  {link.label}
                </span>
              </span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
