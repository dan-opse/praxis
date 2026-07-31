"use client";

import { useLayoutEffect, useRef } from "react";
import { animateStepEnter } from "@/lib/motion";

type OnboardingStepTransitionProps = {
  step: number;
  direction: "forward" | "back";
  children: React.ReactNode;
};

export function OnboardingStepTransition({
  step,
  direction,
  children,
}: OnboardingStepTransitionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    animateStepEnter(el, direction);
  }, [step, direction]);

  return <div ref={ref}>{children}</div>;
}
