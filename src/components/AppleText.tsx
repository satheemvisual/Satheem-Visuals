"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMotionControl } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface AppleTextProps {
  text?: string;
  lines?: string[];
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  trigger?: "mount" | "scroll";
  delay?: number;
  stagger?: number;
  duration?: number;
  start?: string;
}

export function AppleText({
  text,
  lines,
  as: Tag = "p",
  className = "",
  trigger = "scroll",
  delay = 0,
  stagger = 0.045,
  duration = 0.75,
  start = "top 88%",
}: AppleTextProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { prefersReducedMotion } = useMotionControl();

  const resolvedLines = lines ?? (text ? [text] : []);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const words = container.querySelectorAll<HTMLElement>(".apple-word-inner");
      if (!words.length) return;

      if (prefersReducedMotion) {
        gsap.set(words, {
          yPercent: 0,
          opacity: 1,
          filter: "blur(0px)",
          clearProps: "transform,filter",
        });
        return;
      }

      const animationConfig: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration,
        stagger,
        delay: trigger === "mount" ? delay : 0,
        ease: "power3.out",
        clearProps: "filter",
      };

      if (trigger === "scroll") {
        animationConfig.scrollTrigger = {
          trigger: container,
          start,
          once: true,
        };
      }

      gsap.fromTo(
        words,
        {
          yPercent: 115,
          opacity: 0.06,
          filter: "blur(4px)",
        },
        animationConfig
      );
    },
    { scope: containerRef, dependencies: [prefersReducedMotion, trigger, delay] }
  );

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={className}
    >
      {resolvedLines.map((line, lineIdx) => {
        const tokens = line.trim().split(/\s+/).filter(Boolean);
        return (
          <span
            key={lineIdx}
            className={lineIdx < resolvedLines.length - 1 ? "block" : "inline"}
          >
            {tokens.map((word, wordIdx) => (
              <span
                key={`${lineIdx}-${wordIdx}`}
                className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
              >
                <span className="apple-word-inner inline-block will-change-transform">
                  {word}
                </span>
                {wordIdx < tokens.length - 1 ? "\u00A0" : ""}
              </span>
            ))}
          </span>
        );
      })}
    </Tag>
  );
}
