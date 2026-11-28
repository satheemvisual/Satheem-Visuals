"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SITE_CONFIG, type HeroCardItem } from "@/data/siteConfig";
import { AppleText } from "./AppleText";
import { AnimatedCta } from "./AnimatedCta";
import { useMotionControl } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroAndAbout({
  heroCards = SITE_CONFIG.heroCards,
  extraPosters = SITE_CONFIG.heroLoopExtraPosters,
  extraVideos = SITE_CONFIG.heroLoopExtraVideos,
}: {
  heroCards?: HeroCardItem[];
  extraPosters?: string[];
  extraVideos?: string[];
}) {
  const loopCards = useMemo(() => {
    if (heroCards.length === 0) return [];
    if (heroCards.length >= 20) return heroCards;
    let extraPosterIdx = 0;
    let extraVideoIdx = 0;
    const secondPass = heroCards.map((card, i) => {
      if (card.variant === "square") {
        const extraPoster =
          extraPosters.length > 0
            ? extraPosters[extraPosterIdx++ % extraPosters.length]
            : undefined;
        return {
          ...card,
          id: `${card.id}-loop-${i}`,
          imageSrc: extraPoster ?? card.imageSrc,
        };
      }
      const extraVideo =
        extraVideos.length > 0
          ? extraVideos[extraVideoIdx++ % extraVideos.length]
          : undefined;
      return {
        ...card,
        id: `${card.id}-loop-${i}`,
        videoSrc: extraVideo ?? card.videoSrc,
      };
    });
    return [...heroCards, ...secondPass];
  }, [heroCards, extraPosters, extraVideos]);
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const heroPortraitWrapRef = useRef<HTMLDivElement>(null);
  const heroPortraitInnerRef = useRef<HTMLDivElement>(null);
  const aboutSectionRef = useRef<HTMLElement>(null);
  const aboutCardRef = useRef<HTMLDivElement>(null);
  const aboutCardPortraitRef = useRef<HTMLDivElement>(null);
  const aboutBadgeRef = useRef<HTMLDivElement>(null);
  const trackWrapRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const { isPaused, prefersReducedMotion, scrollTo } = useMotionControl();

  // Mount & Scroll animations (CTA reveal, Portrait scale-up + Hero->About flow)
  useGSAP(
    () => {
      if (prefersReducedMotion) {
        gsap.set(
          [
            ctaWrapRef.current,
            heroPortraitInnerRef.current,
            aboutCardPortraitRef.current,
          ],
          {
            opacity: 1,
            y: 0,
            scale: 1,
          }
        );
        return;
      }

      // 1. Hero CTA buttons smooth entrance
      const buttons = ctaWrapRef.current?.querySelectorAll(".hero-cta-btn");
      if (buttons?.length) {
        gsap.fromTo(
          buttons,
          { scale: 0.86, y: 20, opacity: 0 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.14,
            delay: 0.5,
            ease: "power3.out",
          }
        );
      }

      // 3. Hero portrait scales up from 0% -> 100%
      gsap.fromTo(
        heroPortraitInnerRef.current,
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 1.05,
          delay: 0.22,
          ease: "expo.out",
          transformOrigin: "bottom center",
        }
      );

      // 4. About 20+ circular orb badge scale-in
      if (aboutBadgeRef.current) {
        gsap.fromTo(
          aboutBadgeRef.current,
          { scale: 0.4, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.8,
            ease: "back.out(1.5)",
            scrollTrigger: {
              trigger: aboutBadgeRef.current,
              start: "top 88%",
              once: true,
            },
          }
        );
      }

      // 5. Seamless Portrait Flow from Hero -> Section 2 (About card) on desktop
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const heroEl = heroRef.current;
        const moverEl = heroPortraitWrapRef.current;
        const moverInnerEl = heroPortraitInnerRef.current;
        const targetCardEl = aboutCardRef.current;
        const targetPortraitEl = aboutCardPortraitRef.current;
        if (!heroEl || !moverEl || !moverInnerEl || !targetCardEl || !targetPortraitEl) {
          return;
        }

        // Keep the inside-card portrait hidden until the flying portrait lands
        gsap.set(targetPortraitEl, { opacity: 0 });
        gsap.set(moverInnerEl, { opacity: 1 });

        let delta = { x: 0, y: 0, scale: 1 };

        const measureDelta = () => {
          const prevTransform = moverEl.style.transform;
          moverEl.style.transform = "none";

          const fromRect = moverEl.getBoundingClientRect();
          const toRect = targetPortraitEl.getBoundingClientRect();

          moverEl.style.transform = prevTransform;

          if (!fromRect.height || !toRect.height) return;

          const fromCenterX = fromRect.left + fromRect.width / 2;
          const fromBottomY = fromRect.bottom;
          const toCenterX = toRect.left + toRect.width / 2;
          const toBottomY = toRect.bottom;

          delta = {
            x: toCenterX - fromCenterX,
            y: toBottomY - fromBottomY,
            scale: toRect.height / fromRect.height,
          };
        };

        measureDelta();

        const syncHandoff = (landed: boolean) => {
          moverInnerEl.style.opacity = landed ? "0" : "1";
          targetPortraitEl.style.opacity = landed ? "1" : "0";
        };

        const flowTl = gsap.timeline({
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            endTrigger: targetCardEl,
            end: "center 58%",
            scrub: 0.65,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              gsap.set(moverEl, { clearProps: "x,y,scale" });
            },
            onRefresh: () => {
              measureDelta();
            },
            onUpdate: (self) => {
              syncHandoff(self.progress >= 0.995);
            },
            onLeave: () => syncHandoff(true),
            onEnterBack: () => syncHandoff(false),
          },
        });

        flowTl.fromTo(
          moverEl,
          { x: 0, y: 0, scale: 1, transformOrigin: "bottom center" },
          {
            x: () => delta.x,
            y: () => delta.y,
            scale: () => delta.scale,
            transformOrigin: "bottom center",
            ease: "power1.inOut",
          }
        );

        // Reveal the crimson backdrop frame cleanly without altering targetCardEl bounds
        gsap.fromTo(
          targetCardEl,
          { opacity: 0.25 },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: targetCardEl,
              start: "top 88%",
              end: "center 60%",
              scrub: true,
            },
          }
        );

        return () => {
          flowTl.kill();
          gsap.set(moverEl, { clearProps: "x,y,scale,transformOrigin" });
          gsap.set(moverInnerEl, { clearProps: "opacity" });
          gsap.set(targetPortraitEl, { clearProps: "opacity" });
        };
      });

      // Mobile / Tablet fallback entrance for Section 2 portrait card
      mm.add("(max-width: 1023px)", () => {
        if (aboutCardPortraitRef.current) {
          gsap.set(aboutCardPortraitRef.current, { opacity: 1 });
        }
        if (aboutCardRef.current) {
          gsap.fromTo(
            aboutCardRef.current,
            { scale: 0.85, opacity: 0, y: 30 },
            {
              scale: 1,
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: "power3.out",
              scrollTrigger: {
                trigger: aboutCardRef.current,
                start: "top 85%",
                once: true,
              },
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [prefersReducedMotion] }
  );

  // Infinite horizontal conveyor along the staggered Figma path + scaling down behind portrait
  useEffect(() => {
    const container = trackWrapRef.current;
    if (!container) return;

    const cardWidth = 130;
    const gap = 24;
    const stride = cardWidth + gap;
    const totalSpan = loopCards.length * stride; // 20 * 154 = 3080px

    const applyLayout = (offset: number) => {
      const wrapWidth = container.clientWidth || 1512;
      const heroHeight = heroRef.current?.clientHeight || 982;
      const isCompact = heroHeight < 860;
      const baseCardScale = isCompact
        ? Math.max(0.64, Math.min(0.8, (heroHeight - 470) / 360))
        : 1;
      const ySpread = isCompact ? 0.16 : 0.26;
      const waveAmp = isCompact ? 5 : 10;

      const center = wrapWidth / 2;
      const portraitHalfZone = Math.min(280, Math.max(180, wrapWidth * 0.2));
      // Center the 3080px track over the viewport so wrap happens far off-screen on both sides
      const offscreenPad = Math.max(stride * 1.5, (totalSpan - wrapWidth) / 2);

      loopCards.forEach((card, i) => {
        const el = cardRefs.current[i];
        if (!el) return;

        // Positive modulo across [0, totalSpan) then shifted offscreen left/right
        const rawX = (((i * stride + offset) % totalSpan) + totalSpan) % totalSpan;
        const x = rawX - offscreenPad;
        const cardCenter = x + cardWidth / 2;

        // Smooth wave inside the middle band between top text and bottom CTAs/tagline
        const normX = x / Math.max(wrapWidth, 1200);
        const wave = Math.sin(normX * Math.PI * 2) * waveAmp + waveAmp;
        const y = card.yOffset * ySpread + wave;

        // Scale down smoothly when passing behind the central portrait, scale back up as it exits
        const distFromPortrait = Math.abs(cardCenter - center);
        const normDist = Math.min(1, distFromPortrait / portraitHalfZone);
        const smooth = normDist * normDist * (3 - 2 * normDist);
        const scale = baseCardScale * (0.52 + 0.48 * smooth);
        const opacity = 0.28 + 0.72 * smooth;

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(
          2
        )}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
      });
    };

    if (prefersReducedMotion) {
      applyLayout(0);
      return;
    }

    let offset = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!isPaused) {
        offset += dt * 48; // smooth continuous rightward flow
      }
      applyLayout(offset);
      rafId = requestAnimationFrame(tick);
    };

    applyLayout(offset);
    rafId = requestAnimationFrame(tick);

    const onResize = () => applyLayout(offset);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [isPaused, prefersReducedMotion, loopCards]);

  useEffect(() => {
    const videos = trackWrapRef.current?.querySelectorAll("video");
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
    <div ref={rootRef} className="relative w-full">
      {/* ==================== SECTION 1: HERO ==================== */}
      <section
        id="hero"
        ref={heroRef}
        className="relative z-20 min-h-[700px] lg:h-[min(100svh,982px)] w-full flex flex-col justify-between pb-10 lg:pb-0"
      >
        {/* Clipped Radial Crimson Backdrop + Background Staggered Cards */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none bg-hero-radial">
          {/* Staggered Infinite Path Cards */}
          <div
            ref={trackWrapRef}
            aria-hidden="true"
            style={{
              maskImage:
                "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
            }}
            className="absolute inset-x-0 top-[288px] lg:top-[clamp(288px,39.5%,385px)] w-full h-[240px] lg:h-[300px] z-0"
          >
            {loopCards.map((card, idx) => (
              <div
                key={`${card.id}-${idx}`}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`absolute left-0 top-0 w-[130px] rounded-[12px] will-change-transform origin-top border border-white/15 bg-gradient-to-b from-[#d9d9d9]/90 to-[#bdbdbd]/80 shadow-[0_14px_32px_rgba(0,0,0,0.45)] overflow-hidden ${
                  card.variant === "tall" ? "h-[206px]" : "h-[130px]"
                }`}
              >
                {card.videoSrc ? (
                  <video
                    src={card.videoSrc}
                    width={130}
                    height={206}
                    autoPlay={!prefersReducedMotion && !isPaused}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="size-full object-cover"
                  />
                ) : card.imageSrc ? (
                  <img
                    src={card.imageSrc}
                    alt=""
                    width={130}
                    height={card.variant === "tall" ? 206 : 130}
                    className="size-full object-cover"
                    loading="eager"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between p-3 text-[#121212]">
                    <span className="inline-block w-fit rounded-full bg-[#121212]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#121212]/70">
                      {card.category}
                    </span>
                    <span className="text-xs font-medium leading-tight text-[#121212]/75">
                      {card.label}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Main Hero Content Container (1512px reference grid with 90px padding) */}
        <div className="relative z-20 mx-auto w-full max-w-[1512px] flex-1 px-6 sm:px-12 lg:px-[90px] pt-24 lg:pt-[96px]">
          {/* Top-left Eyebrow & Display Headline */}
          <div className="lg:absolute lg:left-[90px] lg:top-[108px] max-w-[433px] flex flex-col gap-[10px]">
            <AppleText
              as="p"
              trigger="mount"
              delay={0.2}
              stagger={0.03}
              text={SITE_CONFIG.hero.eyebrow}
              className="font-[family-name:var(--font-onest)] text-xs sm:text-[14px] font-normal tracking-wide text-[#d2c1c3]"
            />
            <AppleText
              as="h1"
              trigger="mount"
              delay={0.32}
              stagger={0.08}
              lines={["Hi! I’m", "Satheem"]}
              className="font-[family-name:var(--font-red-rose)] text-5xl sm:text-6xl lg:text-[clamp(3.3rem,5.2vw,5.625rem)] font-bold leading-[0.88] lg:leading-[0.85] text-white"
            />
          </div>

          {/* Top-right Intro Paragraph */}
          <div className="mt-6 lg:mt-0 lg:absolute lg:right-[90px] lg:top-[116px] max-w-[356px] lg:text-right">
            <AppleText
              as="p"
              trigger="mount"
              delay={0.42}
              stagger={0.025}
              text={SITE_CONFIG.hero.bio}
              className="text-base sm:text-lg lg:text-[20px] font-normal leading-[25px] text-white/95"
            />
          </div>

          {/* Center Portrait (LCP + Scale 0 -> 100% + Scroll Flow to Section 2) */}
          <div
            ref={heroPortraitWrapRef}
            className="relative mx-auto mt-6 lg:mt-0 lg:absolute lg:inset-x-0 lg:bottom-0 w-[300px] sm:w-[440px] lg:w-[min(calc(86svh*0.8255),700px)] h-[370px] sm:h-[540px] lg:h-[min(86svh,848px)] z-20 pointer-events-none select-none will-change-transform"
          >
            <div ref={heroPortraitInnerRef} className="relative size-full overflow-hidden">
              <img
                src={SITE_CONFIG.hero.portraitSrc}
                alt="Mohamed Satheem portrait in red studio lighting"
                width={700}
                height={848}
                fetchPriority="high"
                className="absolute h-[156.66%] left-0 max-w-none top-[-20.69%] w-[141.66%]"
              />
            </div>
          </div>

          {/* Bottom-left CTAs */}
          <div
            ref={ctaWrapRef}
            className="mt-6 lg:mt-0 lg:absolute lg:left-[90px] lg:bottom-[44px] z-30 flex flex-wrap items-center gap-[16px]"
          >
            <AnimatedCta
              label={SITE_CONFIG.hero.primaryCta}
              variant="primary"
              onClick={() => scrollTo("#selected-works")}
            />
            <AnimatedCta
              label={SITE_CONFIG.hero.secondaryCta}
              variant="outline"
              href={SITE_CONFIG.whatsappUrl}
            />
          </div>

          {/* Bottom-right Tagline */}
          <div className="mt-8 lg:mt-0 lg:absolute lg:right-[90px] lg:bottom-[22px] max-w-[275px] lg:text-right z-30">
            <AppleText
              as="p"
              trigger="mount"
              delay={0.62}
              stagger={0.07}
              lines={["Visual", "Stories.", "Creative", "Impact."]}
              className="font-[family-name:var(--font-red-rose)] text-4xl sm:text-5xl lg:text-[clamp(2rem,3.1vw,3.75rem)] font-bold leading-[1.02] lg:leading-[1.06] text-white"
            />
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: ABOUT ==================== */}
      <section
        id="about"
        ref={aboutSectionRef}
        className="relative z-10 mx-auto w-full max-w-[1512px] px-6 sm:px-12 lg:px-[90px] pt-20 lg:pt-[120px] pb-16"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 lg:gap-16">
          {/* Left Column */}
          <div className="w-full lg:max-w-[654px] flex flex-col gap-[30px]">
            <div className="flex flex-col gap-[20px] max-w-[541px]">
              <AppleText
                as="span"
                text={SITE_CONFIG.about.index}
                className="font-[family-name:var(--font-red-rose)] text-6xl lg:text-[90px] font-bold leading-[74px] text-[#9d0417]/30"
              />
              <AppleText
                as="p"
                text={SITE_CONFIG.about.eyebrow}
                stagger={0.04}
                className="text-base sm:text-lg lg:text-[20px] font-normal leading-[25px] tracking-wide text-white uppercase"
              />
              <AppleText
                as="h2"
                text={SITE_CONFIG.about.headline}
                stagger={0.05}
                className="text-3xl sm:text-4xl lg:text-[50px] font-normal leading-[1.12] lg:leading-[55px] text-white"
              />
            </div>

            <div className="flex flex-col gap-[20px]">
              {SITE_CONFIG.about.paragraphs.map((p, idx) => (
                <AppleText
                  key={idx}
                  as="p"
                  text={p}
                  stagger={0.02}
                  className="text-base sm:text-lg lg:text-[20px] font-normal leading-[25px] text-white/90"
                />
              ))}

              {/* Stat Callout */}
              <div className="mt-2 flex items-center gap-[20px]">
                <div
                  ref={aboutBadgeRef}
                  className="bg-crimson-orb size-[80px] sm:size-[92px] rounded-full flex items-center justify-center shrink-0 shadow-[0_0_32px_rgba(179,2,25,0.4)]"
                >
                  <span className="text-3xl sm:text-[40px] font-bold leading-none text-white">
                    {SITE_CONFIG.about.statNumber}
                  </span>
                </div>
                <AppleText
                  as="p"
                  text={SITE_CONFIG.about.statLabel}
                  stagger={0.05}
                  className="text-2xl sm:text-3xl lg:text-[40px] font-bold leading-[1.2] lg:leading-[49px] text-white max-w-[438px]"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Target Portrait Card */}
          <div
            id="about-portrait-card"
            ref={aboutCardRef}
            className="relative w-full max-w-[380px] h-[440px] sm:h-[520px] lg:h-[547px] rounded-[20px] overflow-hidden shrink-0 bg-about-card-radial border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.65)] mx-auto lg:mx-0"
          >
            <div
              ref={aboutCardPortraitRef}
              className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[389px] h-[471px] overflow-hidden lg:opacity-0"
            >
              <img
                src={SITE_CONFIG.hero.portraitSrc}
                alt="Mohamed Satheem"
                width={389}
                height={471}
                loading="lazy"
                className="absolute h-[156.66%] left-0 max-w-none top-[-20.69%] w-[141.66%]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
