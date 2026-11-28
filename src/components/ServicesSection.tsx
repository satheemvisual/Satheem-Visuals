"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SITE_CONFIG, type ServiceItem } from "@/data/siteConfig";
import { AppleText } from "./AppleText";
import { useMotionControl } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ServicesSection({
  services = SITE_CONFIG.services,
}: {
  services?: ServiceItem[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { prefersReducedMotion } = useMotionControl();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const rows = section.querySelectorAll<HTMLElement>(".service-row");
      const cards = section.querySelectorAll<HTMLElement>(".service-media-card");

      if (prefersReducedMotion) {
        gsap.set([...rows, ...cards], { opacity: 1, x: 0, scale: 1 });
        return;
      }

      rows.forEach((row) => {
        const direction = row.dataset.direction;
        const startX = direction === "ltr" ? -110 : 110;

        gsap.fromTo(
          row,
          { x: startX, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: {
              trigger: row,
              start: "top 84%",
              once: true,
            },
          }
        );

        // Smooth 0 -> 100% opacity fade on the rectangular cards inside each row
        const rowCards = row.querySelectorAll<HTMLElement>(".service-media-card");
        if (rowCards.length) {
          gsap.fromTo(
            rowCards,
            { opacity: 0, scale: 0.96 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.85,
              stagger: 0.14,
              delay: 0.2,
              ease: "power2.out",
              scrollTrigger: {
                trigger: row,
                start: "top 82%",
                once: true,
              },
            }
          );
        }
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative z-10 mx-auto w-full max-w-[1512px] px-6 sm:px-12 lg:px-[90px] pt-20 lg:pt-[120px] pb-16 overflow-x-clip"
    >
      {/* Services Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-[80px]">
        <div className="flex items-center gap-[13px] shrink-0">
          <AppleText
            as="span"
            text={SITE_CONFIG.servicesIntro.index}
            className="font-[family-name:var(--font-red-rose)] text-6xl lg:text-[90px] font-bold leading-[74px] text-[#9d0417]/30"
          />
          <AppleText
            as="h2"
            text={SITE_CONFIG.servicesIntro.title}
            stagger={0.06}
            className="text-5xl sm:text-7xl lg:text-[90px] font-normal leading-none text-white"
          />
        </div>

        <AppleText
          as="p"
          text={SITE_CONFIG.servicesIntro.summary}
          stagger={0.025}
          className="max-w-[565px] text-base sm:text-lg lg:text-[20px] font-normal leading-[25px] text-[#969593]"
        />
      </div>

      {/* 3 Service Rows */}
      <div className="mt-14 lg:mt-[60px] flex flex-col gap-16 lg:gap-[80px]">
        {services.map((service) => {
          const isReversed = service.layout === "triple";

          const textBlock = (
            <div className="w-full lg:w-[565px] flex flex-col gap-[10px]">
              <AppleText
                as="h3"
                text={service.title}
                stagger={0.06}
                className="text-4xl sm:text-5xl lg:text-[70px] font-normal leading-[1.05] text-white"
              />
              <AppleText
                as="p"
                text={service.description}
                stagger={0.02}
                className="text-base sm:text-lg lg:text-[20px] font-normal leading-[25px] text-[#969593]"
              />
            </div>
          );

          const mediaBlock = (
            <div
              className={`flex flex-wrap sm:flex-nowrap items-center gap-4 lg:gap-[20px] ${
                isReversed ? "flex-row" : "flex-row"
              }`}
            >
              {isReversed && (
                <AppleText
                  as="span"
                  text={service.number}
                  className="font-[family-name:var(--font-red-rose)] text-[110px] sm:text-[150px] lg:text-[200px] font-normal leading-none text-[#969593] select-none"
                />
              )}

              {service.layout === "single" ? (
                <div className="service-media-card relative w-full sm:w-[440px] h-[220px] sm:h-[250px] rounded-[12px] overflow-hidden bg-[#d9d9d9] border border-white/10 group">
                  {service.media[0]?.videoSrc ? (
                    <video
                      src={service.media[0].videoSrc}
                      width={440}
                      height={250}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      // @ts-expect-error loading attribute on video is supported in modern Chromium
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  ) : service.media[0]?.imageSrc ? (
                    <img
                      src={service.media[0].imageSrc}
                      alt={service.title}
                      width={440}
                      height={250}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="size-full flex flex-col justify-between p-5 bg-gradient-to-br from-[#e2e2e2] via-[#d9d9d9] to-[#c4c4c4] text-[#121212]">
                      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#121212]/10 px-3 py-1 text-xs font-medium text-[#121212]/75">
                        <span className="size-1.5 rounded-full bg-[#b30219]" />
                        {service.number} / Preview
                      </span>
                      <span className="text-sm font-medium text-[#121212]/70">
                        {service.media[0]?.label}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-[10px]">
                  {service.media.map((item, mIdx) => (
                    <div
                      key={mIdx}
                      className="service-media-card relative w-[100px] sm:w-[140px] h-[200px] sm:h-[250px] rounded-[12px] overflow-hidden bg-[#d9d9d9] border border-white/10"
                    >
                      {item.videoSrc ? (
                        <video
                          src={item.videoSrc}
                          width={140}
                          height={250}
                          muted
                          loop
                          playsInline
                          preload="metadata"
                          // @ts-expect-error loading attribute on video is supported in modern Chromium
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : item.imageSrc ? (
                        <img
                          src={item.imageSrc}
                          alt={item.label}
                          width={140}
                          height={250}
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="size-full flex flex-col justify-between p-3 bg-gradient-to-b from-[#e5e5e5] to-[#c9c9c9] text-[#121212]">
                          <span className="size-2 rounded-full bg-[#b30219]/80" />
                          <span className="text-xs font-medium text-[#121212]/70">
                            {item.label}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {!isReversed && (
                <AppleText
                  as="span"
                  text={service.number}
                  className="font-[family-name:var(--font-red-rose)] text-[110px] sm:text-[150px] lg:text-[200px] font-normal leading-none text-[#969593] select-none"
                />
              )}
            </div>
          );

          return (
            <div
              key={service.number}
              data-direction={service.direction}
              className={`service-row flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-12 will-change-transform ${
                isReversed ? "lg:flex-row" : ""
              }`}
            >
              {isReversed ? (
                <>
                  <div className="order-2 lg:order-1">{mediaBlock}</div>
                  <div className="order-1 lg:order-2">{textBlock}</div>
                </>
              ) : (
                <>
                  <div>{textBlock}</div>
                  <div>{mediaBlock}</div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
