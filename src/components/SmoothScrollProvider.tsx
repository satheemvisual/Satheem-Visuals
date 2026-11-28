"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface MotionContextValue {
  isPaused: boolean;
  togglePause: () => void;
  prefersReducedMotion: boolean;
  scrollTo: (target: string | HTMLElement) => void;
}

const MotionContext = createContext<MotionContextValue>({
  isPaused: false,
  togglePause: () => {},
  prefersReducedMotion: false,
  scrollTo: () => {},
});

export function useMotionControl() {
  return useContext(MotionContext);
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");
  const lenisRef = useRef<Lenis | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotionPref = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) {
        setIsPaused(true);
      }
    };
    syncMotionPref();
    mq.addEventListener("change", syncMotionPref);
    return () => mq.removeEventListener("change", syncMotionPref);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const scrollTo = useCallback(
    (target: string | HTMLElement) => {
      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(target, {
          duration: 1.25,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
        return;
      }

      const el =
        typeof target === "string" ? document.querySelector(target) : target;
      el?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    },
    [prefersReducedMotion]
  );

  return (
    <MotionContext.Provider
      value={{ isPaused, togglePause, prefersReducedMotion, scrollTo }}
    >
      {children}

      {/* Accessible pause/play control for continuous background animations (WCAG 2.2.2) */}
      {!isAdminRoute && (
        <button
          type="button"
          onClick={togglePause}
          className="fixed bottom-4 right-4 lg:bottom-auto lg:top-7 lg:right-7 z-50 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121212]/80 px-3.5 py-2 text-xs font-medium text-white/85 backdrop-blur-md transition-colors hover:border-[#b30219]/70 hover:bg-[#1a1a1a] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isPaused ? (
            <>
              <Play className="size-3.5 text-[#b30219]" aria-hidden="true" />
              <span>Play motion</span>
            </>
          ) : (
            <>
              <Pause className="size-3.5 text-[#b30219]" aria-hidden="true" />
              <span>Pause motion</span>
            </>
          )}
        </button>
      )}
    </MotionContext.Provider>
  );
}
