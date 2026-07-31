"use client";

import { useLayoutEffect, useRef } from "react";
import { animateStaggerEnter } from "@/lib/motion";

type StaggeredItemProps = {
  index: number;
  children: React.ReactNode;
  className?: string;
};

export function StaggeredItem({ index, children, className }: StaggeredItemProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    animateStaggerEnter(el, index);
  }, [index]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
