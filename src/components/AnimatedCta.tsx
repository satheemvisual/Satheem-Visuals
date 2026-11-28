"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { useMotionControl } from "./SmoothScrollProvider";

interface AnimatedCtaProps {
  label: string;
  variant?: "primary" | "outline";
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function AnimatedCta({
  label,
  variant = "primary",
  href,
  onClick,
  className = "",
}: AnimatedCtaProps) {
  const elRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const { prefersReducedMotion } = useMotionControl();

  useEffect(() => {
    const el = elRef.current;
    const inner = innerRef.current;
    if (!el || !inner || prefersReducedMotion) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    const innerXTo = gsap.quickTo(inner, "x", { duration: 0.45, ease: "power3.out" });
    const innerYTo = gsap.quickTo(inner, "y", { duration: 0.45, ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      xTo(relX * 12);
      yTo(relY * 8);
      innerXTo(relX * 5);
      innerYTo(relY * 3);
    };

    const onLeave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.65, ease: "elastic.out(1, 0.5)" });
      gsap.to(inner, { x: 0, y: 0, duration: 0.65, ease: "elastic.out(1, 0.5)" });
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [prefersReducedMotion]);

  const isPrimary = variant === "primary";

  const baseStyles = isPrimary
    ? "bg-white text-[#121212] border border-white/80 hover:border-[#b30219] shadow-[0_8px_24px_rgba(0,0,0,0.3)] hover:shadow-[0_12px_32px_rgba(179,2,25,0.5)]"
    : "bg-white/[0.04] text-white border-[1.5px] border-white/75 backdrop-blur-sm hover:border-[#b30219] shadow-[0_8px_24px_rgba(0,0,0,0.2)] hover:shadow-[0_12px_32px_rgba(179,2,25,0.5)]";

  const curtainColor = "bg-[#b30219]";
  const restingTextColor = isPrimary ? "text-[#121212]" : "text-white";
  const hoverTextColor = "text-white";

  const content = (
    <>
      {/* Rising liquid curtain fill */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[-2px] rounded-full ${curtainColor} translate-y-[108%] scale-[0.9] transition-all duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:scale-105`}
      />

      {/* Rolling text + sliding arrow */}
      <span
        ref={innerRef}
        className="relative z-10 inline-flex items-center gap-2.5 will-change-transform"
      >
        <span className="relative inline-flex flex-col overflow-hidden h-[1.35em] leading-[1.35em]">
          <span
            className={`inline-block transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-hover:opacity-0 ${restingTextColor}`}
          >
            {label}
          </span>
          <span
            aria-hidden="true"
            className={`absolute inset-0 inline-block translate-y-full opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 ${hoverTextColor}`}
          >
            {label}
          </span>
        </span>

        <span className="relative inline-flex size-[20px] items-center justify-center overflow-hidden">
          <ArrowUpRight
            aria-hidden="true"
            className={`size-[18px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-5 group-hover:-translate-y-5 group-hover:opacity-0 ${restingTextColor}`}
          />
          <ArrowUpRight
            aria-hidden="true"
            className={`absolute size-[18px] -translate-x-5 translate-y-5 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 ${hoverTextColor}`}
          />
        </span>
      </span>
    </>
  );

  const sharedClassName = `hero-cta-btn group relative inline-flex h-[48px] lg:h-[52px] items-center justify-center overflow-hidden rounded-full px-6 text-base lg:text-[18px] font-medium tracking-[-0.01em] transition-[border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white ${baseStyles} ${className}`;

  if (href) {
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={sharedClassName}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      className={sharedClassName}
    >
      {content}
    </button>
  );
}
