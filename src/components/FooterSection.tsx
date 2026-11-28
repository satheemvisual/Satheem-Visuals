"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/data/siteConfig";
import { AppleText } from "./AppleText";
import { AnimatedCta } from "./AnimatedCta";
import { useMotionControl } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function FooterSection() {
  const footerRef = useRef<HTMLElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion, scrollTo } = useMotionControl();

  useGSAP(
    () => {
      if (!ctaWrapRef.current) return;
      if (prefersReducedMotion) {
        gsap.set(ctaWrapRef.current, { opacity: 1, scale: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        ctaWrapRef.current,
        { scale: 0.86, y: 20, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ctaWrapRef.current,
            start: "top 90%",
            once: true,
          },
        }
      );
    },
    { scope: footerRef, dependencies: [prefersReducedMotion] }
  );

  const handleWordmarkMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = wordmarkRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--mx", `${x.toFixed(1)}%`);
    el.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  return (
    <footer
      id="footer"
      ref={footerRef}
      className="relative z-10 mx-auto w-full max-w-[1512px] px-6 sm:px-12 lg:px-[90px] pt-20 lg:pt-[120px] pb-6 overflow-hidden"
    >
      {/* 3-Column Footer Content */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 lg:gap-10">
        {/* Left: Headline + Let's Talk WhatsApp CTA (matches Hero CTA kinetic animation) */}
        <div className="w-full lg:w-[339px] flex flex-col gap-[30px] items-start">
          <AppleText
            as="h2"
            lines={["Okay, that's", "enough", "website"]}
            stagger={0.07}
            className="text-4xl sm:text-5xl lg:text-[60px] font-bold leading-[1.02] lg:leading-[58px] text-white"
          />

          <div ref={ctaWrapRef}>
            <AnimatedCta
              label="Let’s Talk"
              variant="primary"
              href={SITE_CONFIG.whatsappUrl}
              className="h-[54px] lg:h-[58px] px-7 text-lg lg:text-[22px]"
            />
          </div>
        </div>

        {/* Center: Wrapped Navigation Links */}
        <nav
          aria-label="Footer navigation"
          className="w-full lg:w-[354px] flex flex-wrap items-center gap-x-[20px] gap-y-[12px]"
        >
          {SITE_CONFIG.navLinks.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => scrollTo(link.target)}
              className="p-[10px] text-lg sm:text-[22px] font-normal text-white/90 hover:text-white transition-colors cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-white"
            >
              <AppleText as="span" text={link.label} stagger={0.04} />
            </button>
          ))}
        </nav>

        {/* Right: Social Links & Email */}
        <div className="w-full lg:w-[448px] flex flex-col items-start lg:items-end gap-[30px]">
          <div className="w-full max-w-[210px] flex flex-col gap-[20px]">
            {SITE_CONFIG.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between w-full text-2xl sm:text-[28px] font-medium text-white hover:text-[#d2c1c3] transition-colors focus-visible:outline-2 focus-visible:outline-white rounded-md"
              >
                <AppleText as="span" text={social.label} stagger={0.05} />
                <img
                  src="/images/icons/arrow-up-right.svg"
                  alt=""
                  aria-hidden="true"
                  width={30}
                  height={30}
                  loading="lazy"
                  className="size-[30px] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </a>
            ))}
          </div>

          <div className="w-full flex flex-col gap-[10px] lg:text-right">
            <AppleText
              as="p"
              text="Email"
              className="text-2xl sm:text-[28px] font-medium text-[#969593]"
            />
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="text-xl sm:text-2xl lg:text-[28px] font-medium text-white hover:text-[#d2c1c3] transition-colors break-all focus-visible:outline-2 focus-visible:outline-white rounded-md"
            >
              <AppleText as="span" text={SITE_CONFIG.email} stagger={0.05} />
            </a>
            <Link
              href="/admin"
              className="mt-2 inline-flex lg:self-end w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white/75 transition-colors hover:border-[#b30219]/70 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              Studio Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Oversized Wordmark with Interactive Space & Starfield Hover */}
      <div className="mt-16 lg:mt-[100px] w-full flex justify-center">
        <div
          ref={wordmarkRef}
          onMouseMove={handleWordmarkMove}
          className="group/wordmark relative inline-block w-fit text-center select-none cursor-default"
        >
          {/* Subtle cosmic nebula aura behind the letters on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[6%] inset-y-[10%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(179,2,25,0.38)_0%,rgba(76,29,149,0.22)_45%,transparent_75%)] blur-2xl opacity-0 transition-opacity duration-500 group-hover/wordmark:opacity-100"
          />

          {/* Subtle twinkling star glints on hover */}
          <Sparkles
            aria-hidden="true"
            className="pointer-events-none absolute left-[8%] top-[8%] size-5 text-white/80 opacity-0 scale-75 transition-all duration-500 group-hover/wordmark:opacity-100 group-hover/wordmark:scale-100 group-hover/wordmark:animate-pulse"
          />
          <Sparkles
            aria-hidden="true"
            className="pointer-events-none absolute right-[8%] bottom-[16%] size-6 text-[#ffd6df]/85 opacity-0 scale-75 transition-all duration-700 group-hover/wordmark:opacity-100 group-hover/wordmark:scale-100 group-hover/wordmark:animate-pulse"
          />

          {/* Base crisp white wordmark (dims slightly on hover so cosmic text rim stays sharp) */}
          <div className="relative transition-opacity duration-500 ease-out group-hover/wordmark:opacity-20">
            <AppleText
              as="p"
              text={SITE_CONFIG.brandName}
              stagger={0.09}
              className="font-[family-name:var(--font-red-rose)] font-bold leading-none text-white text-[clamp(2.35rem,9.1vw,10.75rem)] tracking-tight whitespace-nowrap"
            />
          </div>

          {/* Interactive space/starfield clipped inside the letterforms */}
          <p
            aria-hidden="true"
            className="wordmark-cosmos pointer-events-none absolute inset-0 font-[family-name:var(--font-red-rose)] font-bold leading-none text-[clamp(2.35rem,9.1vw,10.75rem)] tracking-tight whitespace-nowrap opacity-0 transition-opacity duration-500 ease-out group-hover/wordmark:opacity-100"
          >
            {SITE_CONFIG.brandName}
          </p>
        </div>
      </div>
    </footer>
  );
}
