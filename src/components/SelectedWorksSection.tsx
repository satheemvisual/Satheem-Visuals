"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Film } from "lucide-react";
import { SITE_CONFIG, type SelectedWorkItem } from "@/data/siteConfig";
import { AppleText } from "./AppleText";
import { useMotionControl } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function SelectedWorksSection({
  works = SITE_CONFIG.selectedWorks,
}: {
  works?: SelectedWorkItem[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { prefersReducedMotion, isPaused } = useMotionControl();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const cards = section.querySelectorAll<HTMLElement>(".work-card");
      if (!cards.length) return;

      if (prefersReducedMotion) {
        gsap.set(cards, { opacity: 1, y: 0, scale: 1 });
        return;
      }

      gsap.fromTo(
        cards,
        { opacity: 0, y: 42, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section.querySelector(".works-grid"),
            start: "top 84%",
            once: true,
          },
        }
      );
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  useEffect(() => {
    const videos = sectionRef.current?.querySelectorAll("video");
    if (!videos?.length) return;
    videos.forEach((video) => {
      if (isPaused || prefersReducedMotion) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    });
  }, [isPaused, prefersReducedMotion]);

  return (
    <section
      id="selected-works"
      ref={sectionRef}
      className="relative z-10 mx-auto w-full max-w-[1512px] px-6 sm:px-12 lg:px-[90px] pt-20 lg:pt-[120px] pb-16"
    >
      {/* Heading */}
      <div className="flex items-center gap-[13px]">
        <AppleText
          as="span"
          text="05"
          className="font-[family-name:var(--font-red-rose)] text-6xl lg:text-[90px] font-bold leading-[74px] text-[#9d0417]/30 shrink-0"
        />
        <AppleText
          as="h2"
          lines={["Selected", "Works"]}
          stagger={0.07}
          className="text-5xl sm:text-6xl lg:text-[70px] font-normal leading-[1.02] text-white"
        />
      </div>

      {/* 3x2 Grid of 6 Cards (Alternating 2-Poster Frame & Reels Frame) */}
      <div className="works-grid mt-12 lg:mt-[56px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[24px]">
        {works.map((work, index) => {
          const hasDuoPosters = Boolean(work.posters?.length === 2);
          const hasMedia = Boolean(work.videoSrc || work.imageSrc || hasDuoPosters);

          return (
            <a
              key={work.id}
              href={work.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${work.title} on Instagram`}
              className={`work-card group relative block h-[420px] sm:h-[460px] lg:h-[500px] w-full rounded-[20px] overflow-hidden border transition-transform duration-500 ease-out hover:-translate-y-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                hasMedia
                  ? "bg-[#171717] border-white/10 text-white"
                  : "bg-white border-transparent text-[#121212]"
              }`}
            >
              {/* 1) Dual-Poster Frame (Two posters showcased inside one card) */}
              {hasDuoPosters && work.posters ? (
                <div className="absolute inset-0 flex items-center justify-center px-5 pt-14 pb-20">
                  {/* Subtle ambient glow behind the pair */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-10 top-20 bottom-24 rounded-full blur-2xl opacity-35 transition-opacity duration-500 group-hover:opacity-80"
                    style={{ backgroundColor: work.hoverColor }}
                  />

                  <div className="relative z-10 flex w-full max-w-[360px] items-center justify-center">
                    {/* Poster Left */}
                    <div className="relative w-[54%] aspect-[4/5] -mr-5 -rotate-[5deg] rounded-[12px] overflow-hidden border border-white/20 shadow-[0_18px_38px_rgba(0,0,0,0.65)] transition-all duration-500 ease-out group-hover:-translate-x-2 group-hover:-translate-y-1.5 group-hover:-rotate-[7deg] group-hover:scale-[1.03]">
                      <img
                        src={work.posters[0]}
                        alt={`${work.title} poster 1`}
                        width={220}
                        height={275}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    </div>

                    {/* Poster Right */}
                    <div className="relative w-[54%] aspect-[4/5] -ml-5 translate-y-3 rotate-[5deg] rounded-[12px] overflow-hidden border border-white/25 shadow-[0_22px_44px_rgba(0,0,0,0.75)] transition-all duration-500 ease-out group-hover:translate-x-2 group-hover:-translate-y-0.5 group-hover:rotate-[7deg] group-hover:scale-[1.05]">
                      <img
                        src={work.posters[1]}
                        alt={`${work.title} poster 2`}
                        width={220}
                        height={275}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              ) : work.videoSrc ? (
                /* 2) Reels / Video Frame */
                <video
                  src={work.videoSrc}
                  width={428}
                  height={500}
                  autoPlay={!prefersReducedMotion && !isPaused}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  // @ts-expect-error loading attribute on video is supported in modern Chromium
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : work.imageSrc ? (
                /* 3) Single Image Frame */
                <img
                  src={work.imageSrc}
                  alt={work.title}
                  width={428}
                  height={500}
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                /* Empty Reel Slot Placeholder */
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="flex flex-col items-center gap-2 text-[#121212]/25 transition-colors duration-300 group-hover:text-white/40">
                    <Film className="size-10" aria-hidden="true" />
                    <span className="text-xs font-medium uppercase tracking-widest">
                      Reel Slot
                    </span>
                  </div>
                </div>
              )}

              {/* Readability gradient when media is present */}
              {hasMedia && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/45"
                />
              )}

              {/* Hover Color Sweep Overlay */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 ease-out ${
                  hasMedia ? "group-hover:opacity-55" : "group-hover:opacity-100"
                }`}
                style={{ background: work.hoverGradient }}
              />

              {/* Card Header & Footer Labels */}
              <div className="relative z-20 flex h-full flex-col justify-between p-6">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium tracking-wide transition-colors duration-300 ${
                      hasMedia
                        ? "bg-black/50 text-white backdrop-blur-md border border-white/15 group-hover:bg-white/20"
                        : "bg-[#121212]/10 text-[#121212]/80 group-hover:bg-white/20 group-hover:text-white"
                    }`}
                  >
                    <span
                      className="size-2 rounded-full transition-colors duration-300"
                      style={{ backgroundColor: work.hoverColor }}
                    />
                    {work.category}
                  </span>
                  <span
                    className={`font-[family-name:var(--font-red-rose)] text-xl font-bold transition-colors duration-300 ${
                      hasMedia
                        ? "text-white/70 group-hover:text-white"
                        : "text-[#121212]/25 group-hover:text-white/50"
                    }`}
                  >
                    0{index + 1}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div className="transition-colors duration-300 group-hover:text-white">
                    <p className="text-2xl font-bold leading-tight">{work.title}</p>
                    <p
                      className={`mt-1 text-sm transition-colors duration-300 ${
                        hasMedia
                          ? "text-white/75 group-hover:text-white/95"
                          : "text-[#121212]/60 group-hover:text-white/80"
                      }`}
                    >
                      View on Instagram
                    </p>
                  </div>

                  {/* Bottom-Right Red Radial Arrow Button */}
                  <span className="bg-crimson-orb size-[50px] shrink-0 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12 shadow-lg">
                    <img
                      src="/images/icons/arrow-up-right.svg"
                      alt=""
                      aria-hidden="true"
                      width={30}
                      height={30}
                      loading="lazy"
                      className="size-[28px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
