export const MOTION_EASING = "cubic-bezier(0.32, 0.72, 0, 1)";
export const STEP_ENTER_MS = 280;
export const STAGGER_MS = 45;
export const STAGGER_ITEM_MS = 220;

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function animateStepEnter(
  el: HTMLElement,
  direction: "forward" | "back"
) {
  if (prefersReducedMotion()) return;

  const offset = direction === "forward" ? "20px" : "-20px";
  el.animate(
    [
      { opacity: 0, transform: `translateX(${offset})` },
      { opacity: 1, transform: "translateX(0)" },
    ],
    {
      duration: STEP_ENTER_MS,
      easing: MOTION_EASING,
      fill: "both",
    }
  );
}

export function animateStaggerEnter(el: HTMLElement, index: number) {
  if (prefersReducedMotion()) return;

  el.animate(
    [
      { opacity: 0, transform: "translateY(10px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    {
      duration: STAGGER_ITEM_MS,
      delay: index * STAGGER_MS,
      easing: MOTION_EASING,
      fill: "both",
    }
  );
}
