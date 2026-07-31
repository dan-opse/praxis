"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

const FADE_MS = 200;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const prevPath = useRef(pathname);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || pathname === prevPath.current) return;

    prevPath.current = pathname;

    if (prefersReducedMotion()) return;

    el.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: FADE_MS,
      easing: "ease",
      fill: "both",
    });
  }, [pathname]);

  return <div ref={ref}>{children}</div>;
}
