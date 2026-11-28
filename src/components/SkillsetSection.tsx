"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SITE_CONFIG } from "@/data/siteConfig";
import { AppleText } from "./AppleText";
import { useMotionControl } from "./SmoothScrollProvider";

gsap.registerPlugin(useGSAP);

export function SkillsetSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const orbRingRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const { isPaused, prefersReducedMotion } = useMotionControl();

  // Central Red Circle / Orb continuous animation
  useGSAP(
    () => {
      if (prefersReducedMotion || isPaused) return;

      const orbTween = gsap.to(orbRef.current, {
        scale: 1.14,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      const ringTween = gsap.to(orbRingRef.current, {
        rotation: 360,
        duration: 14,
        repeat: -1,
        ease: "none",
      });

      return () => {
        orbTween.kill();
        ringTween.kill();
      };
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion, isPaused] }
  );

  // Infinite Auto-Scrolling Logos around the Curved Arch / Orbital Path
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    // Duplicate the 5 skills to create a seamless 10-slot infinite loop across the arch
    const totalSlots = SITE_CONFIG.skills.length * 2;
    const stepDeg = 36; // angular spacing between cards
    const spanDeg = totalSlots * stepDeg; // 360 deg continuous loop

    const updatePositions = (phaseDeg: number) => {
      const width = stage.clientWidth || 1220;
      const isCompact = width < 640;
      const rx = isCompact ? width * 0.35 : Math.min(460, Math.max(240, width * 0.38));
      const ry = isCompact ? 175 : 320;
      const centerX = width / 2;
      const centerY = isCompact ? 275 : 430;

      for (let i = 0; i < totalSlots; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        // Angle wrapped continuously in [-180, 180) where 0 is top apex
        let deg = ((i * stepDeg + phaseDeg + 180) % spanDeg) - 180;
        if (deg < -180) deg += spanDeg;

        // Map angle: 0 deg = top apex (-90 deg in standard trig)
        const rad = ((deg - 90) * Math.PI) / 180;
        const x = centerX + Math.cos(rad) * rx;
        const y = centerY + Math.sin(rad) * ry;

        // Fade smoothly to 0 before reaching +/-94deg so cards never touch edges or clip
        const absDeg = Math.abs(deg);
        const linearRatio = Math.max(0, Math.min(1, (94 - absDeg) / 26));
        const smooth = linearRatio * linearRatio * (3 - 2 * linearRatio);
        const scale = (isCompact ? 0.68 : 1) * (0.76 + 0.24 * smooth);
        const tilt = deg * 0.55;

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(
          2
        )}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(
          2
        )}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = smooth.toFixed(3);
        el.style.pointerEvents = smooth > 0.2 ? "auto" : "none";
      }
    };

    if (prefersReducedMotion) {
      updatePositions(0);
      return;
    }

    let phase = 0;
    let last = performance.now();
    let rafId = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!isPaused) {
        phase = (phase + dt * 18) % spanDeg; // silky smooth orbital auto-scroll
      }
      updatePositions(phase);
      rafId = requestAnimationFrame(loop);
    };

    updatePositions(phase);
    rafId = requestAnimationFrame(loop);

    const onResize = () => updatePositions(phase);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [isPaused, prefersReducedMotion]);

  const doubledSkills = [...SITE_CONFIG.skills, ...SITE_CONFIG.skills];

  return (
    <section
      id="skillset"
      ref={sectionRef}
      className="relative z-10 mx-auto w-full max-w-[1512px] px-6 sm:px-12 lg:px-[90px] pt-20 lg:pt-[120px] pb-16"
    >
      {/* Heading */}
      <div className="flex items-center gap-[13px]">
        <AppleText
          as="span"
          text="04"
          className="font-[family-name:var(--font-red-rose)] text-6xl lg:text-[90px] font-bold leading-[74px] text-[#9d0417]/30 shrink-0"
        />
        <AppleText
          as="h2"
          lines={["My", "Skillset"]}
          stagger={0.07}
          className="text-5xl sm:text-6xl lg:text-[70px] font-normal leading-[1.02] text-white"
        />
      </div>

      {/* Orbital Auto-Scrolling Arch + Animated Red Orb */}
      <div
        ref={stageRef}
        className="relative mx-auto mt-6 lg:mt-4 w-full max-w-[1220px] h-[420px] sm:h-[620px]"
      >
        {/* Central Animated Red Orb */}
        <div className="absolute left-1/2 top-[275px] sm:top-[430px] -translate-x-1/2 -translate-y-1/2 size-[180px] sm:size-[260px] flex items-center justify-center pointer-events-none">
          {/* Rotating crimson aura ring */}
          <div
            ref={orbRingRef}
            className="absolute inset-0 rounded-full opacity-75"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(179,2,25,0.55), rgba(179,2,25,0.05), rgba(255,60,90,0.45), rgba(18,18,18,0))",
              filter: "blur(18px)",
            }}
          />
          <div
            ref={orbRef}
            className="relative size-[140px] sm:size-[200px] flex items-center justify-center"
          >
            <img
              src="/images/skills/red-orb.svg"
              alt=""
              aria-hidden="true"
              width={200}
              height={200}
              loading="lazy"
              className="size-[220%] max-w-none object-contain"
            />
          </div>
        </div>

        {/* Auto-Scrolling Tool Cards */}
        {doubledSkills.map((skill, idx) => (
          <div
            key={`${skill.id}-${idx}`}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            title={skill.name}
            className="absolute left-0 top-0 size-[124px] sm:size-[144px] rounded-[20px] bg-white shadow-[0_18px_45px_rgba(0,0,0,0.55)] border border-black/10 flex items-center justify-center will-change-transform transition-shadow duration-300 hover:shadow-[0_0_36px_rgba(179,2,25,0.45)]"
          >
            <div className="size-[64px] sm:size-[80px] rounded-[16px] overflow-hidden flex items-center justify-center">
              <img
                src={skill.iconSrc}
                alt={skill.name}
                width={80}
                height={80}
                loading="lazy"
                className="size-full object-contain"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
