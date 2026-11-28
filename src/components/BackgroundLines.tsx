"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMotionControl } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function BackgroundLines() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const ringGroupARef = useRef<SVGGElement>(null);
  const ringGroupBRef = useRef<SVGGElement>(null);
  const arcGroupRef = useRef<SVGGElement>(null);
  const pulse1Ref = useRef<SVGPathElement>(null);
  const pulse2Ref = useRef<SVGPathElement>(null);
  const pulse3Ref = useRef<SVGCircleElement>(null);
  const { isPaused, prefersReducedMotion } = useMotionControl();

  useGSAP(
    () => {
      if (prefersReducedMotion || isPaused) return;

      const tweens: gsap.core.Tween[] = [];

      // Slow organic orbital drift of the giant curved line groups
      if (ringGroupARef.current) {
        tweens.push(
          gsap.to(ringGroupARef.current, {
            rotation: 360,
            duration: 95,
            repeat: -1,
            ease: "none",
            svgOrigin: "1180 260",
          })
        );
      }

      if (ringGroupBRef.current) {
        tweens.push(
          gsap.to(ringGroupBRef.current, {
            rotation: -360,
            duration: 120,
            repeat: -1,
            ease: "none",
            svgOrigin: "260 820",
          })
        );
      }

      if (arcGroupRef.current) {
        tweens.push(
          gsap.to(arcGroupRef.current, {
            x: 34,
            y: -26,
            duration: 14,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          })
        );
      }

      // Subtle traveling light streaks along the curves
      if (pulse1Ref.current) {
        tweens.push(
          gsap.fromTo(
            pulse1Ref.current,
            { strokeDashoffset: 0 },
            {
              strokeDashoffset: -2200,
              duration: 16,
              repeat: -1,
              ease: "none",
            }
          )
        );
      }

      if (pulse2Ref.current) {
        tweens.push(
          gsap.fromTo(
            pulse2Ref.current,
            { strokeDashoffset: 0 },
            {
              strokeDashoffset: 2400,
              duration: 21,
              repeat: -1,
              ease: "none",
            }
          )
        );
      }

      if (pulse3Ref.current) {
        tweens.push(
          gsap.fromTo(
            pulse3Ref.current,
            { strokeDashoffset: 0 },
            {
              strokeDashoffset: -3400,
              duration: 24,
              repeat: -1,
              ease: "none",
            }
          )
        );
      }

      return () => {
        tweens.forEach((t) => t.kill());
      };
    },
    { scope: wrapRef, dependencies: [prefersReducedMotion, isPaused] }
  );

  // Subtle vertical parallax on scroll so the arcs respond smoothly to scrolling
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || prefersReducedMotion) return;

    const tween = gsap.to(el, {
      y: -48,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.2,
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle ambient crimson & obsidian corner glow matching the reference mood */}
      <div className="absolute -right-[12%] -top-[10%] size-[620px] rounded-full bg-[radial-gradient(circle,rgba(179,2,25,0.16)_0%,rgba(99,10,22,0.06)_45%,transparent_72%)] blur-2xl" />
      <div className="absolute -left-[14%] bottom-[8%] size-[540px] rounded-full bg-[radial-gradient(circle,rgba(157,4,23,0.11)_0%,transparent_70%)] blur-2xl" />

      <div ref={wrapRef} className="absolute -inset-y-16 inset-x-0 will-change-transform">
        <svg
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          className="size-full"
          fill="none"
        >
          <defs>
            <linearGradient id="bg-line-crimson" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(179, 2, 25, 0)" />
              <stop offset="50%" stopColor="rgba(179, 2, 25, 0.55)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
            </linearGradient>
            <linearGradient id="bg-line-pearl" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0)" />
              <stop offset="50%" stopColor="rgba(255, 255, 255, 0.24)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
            </linearGradient>
          </defs>

          {/* Upper-right giant concentric orbital rings */}
          <g ref={ringGroupARef}>
            <circle
              cx="1180"
              cy="260"
              r="430"
              stroke="rgba(255, 255, 255, 0.055)"
              strokeWidth="1"
            />
            <circle
              cx="1180"
              cy="260"
              r="690"
              stroke="rgba(255, 255, 255, 0.045)"
              strokeWidth="1"
            />
            <circle
              ref={pulse3Ref}
              cx="1180"
              cy="260"
              r="690"
              stroke="url(#bg-line-crimson)"
              strokeWidth="1.4"
              strokeDasharray="240 3160"
              strokeLinecap="round"
            />
          </g>

          {/* Lower-left sweeping orbital rings */}
          <g ref={ringGroupBRef}>
            <circle
              cx="260"
              cy="820"
              r="540"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="1"
            />
            <circle
              cx="260"
              cy="820"
              r="860"
              stroke="rgba(255, 255, 255, 0.04)"
              strokeWidth="1"
            />
          </g>

          {/* Diagonal sweeping Bezier arcs & traveling light streaks */}
          <g ref={arcGroupRef}>
            <path
              d="M -120 880 C 340 520, 920 340, 1740 120"
              stroke="rgba(255, 255, 255, 0.055)"
              strokeWidth="1"
            />
            <path
              ref={pulse1Ref}
              d="M -120 880 C 340 520, 920 340, 1740 120"
              stroke="url(#bg-line-pearl)"
              strokeWidth="1.4"
              strokeDasharray="260 1940"
              strokeLinecap="round"
            />

            <path
              d="M -160 320 C 360 660, 1020 760, 1760 440"
              stroke="rgba(255, 255, 255, 0.045)"
              strokeWidth="1"
            />
            <path
              ref={pulse2Ref}
              d="M -160 320 C 360 660, 1020 760, 1760 440"
              stroke="url(#bg-line-crimson)"
              strokeWidth="1.4"
              strokeDasharray="220 2180"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
