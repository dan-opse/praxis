"use client";

import { TrendingUp } from "lucide-react";
import type { Performance } from "@/lib/types";

type PerformanceCardProps = {
  value: Performance | undefined;
  onChange: (value: Performance) => void;
  disabled?: boolean;
};

const OPTIONS: { value: Performance; label: string; activeClass: string }[] = [
  { value: "win", label: "Win", activeClass: "bg-accent-green text-black" },
  { value: "loss", label: "Loss", activeClass: "bg-accent-red text-white" },
  { value: "flat", label: "Flat", activeClass: "bg-muted text-black" },
];

export function PerformanceCard({
  value,
  onChange,
  disabled,
}: PerformanceCardProps) {
  return (
    <div className="mt-4 rounded-2xl border border-border bg-surface p-4">
      <div className="mb-1 flex items-center gap-2">
        <TrendingUp size={16} className="text-accent-blue" />
        <span className="text-xs font-bold uppercase tracking-wide text-accent-blue">
          Performance
        </span>
      </div>
      <p className="mb-3 text-sm text-muted">Group P&amp;L (Optional)</p>
      <div className="flex gap-2">
        {OPTIONS.map((option) => {
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={`flex-1 rounded-xl border py-2.5 text-sm font-semibold disabled:opacity-40 active:opacity-80 ${
                isActive
                  ? `border-transparent ${option.activeClass}`
                  : "border-border bg-surface-elevated text-foreground"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
