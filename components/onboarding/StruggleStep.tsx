"use client";

import { Check, Rabbit, Repeat2, Scale, Swords, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { STRUGGLES } from "@/lib/strugglePresets";
import { StaggeredItem } from "@/components/onboarding/StaggeredItem";

const STRUGGLE_ICONS: Record<string, LucideIcon> = {
  overtrading: Repeat2,
  oversizing: Scale,
  fomo: Zap,
  "revenge-trading": Swords,
  "chasing-entries": Rabbit,
};

type StruggleStepProps = {
  selected: string[];
  onToggle: (id: string) => void;
  onContinue: () => void;
};

export function StruggleStep({
  selected,
  onToggle,
  onContinue,
}: StruggleStepProps) {
  return (
    <div>
      <StaggeredItem index={0}>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          What do you struggle with most?
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Pick everything that applies — we&apos;ll suggest rules to help.
        </p>
      </StaggeredItem>

      <div className="mt-6 flex flex-col gap-2">
        {STRUGGLES.map((struggle, index) => {
          const Icon = STRUGGLE_ICONS[struggle.id];
          const isSelected = selected.includes(struggle.id);
          return (
            <StaggeredItem key={struggle.id} index={index + 1}>
              <button
                type="button"
                onClick={() => onToggle(struggle.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors duration-200 active:scale-[0.98] ${
                  isSelected
                    ? "border-accent-blue bg-accent-blue/10"
                    : "border-border bg-surface"
                }`}
              >
                <Icon
                  size={20}
                  className={`transition-colors duration-200 ${
                    isSelected ? "text-accent-blue" : "text-muted"
                  }`}
                />
                <span className="flex-1 text-base font-medium text-foreground">
                  {struggle.label}
                </span>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200 ${
                    isSelected
                      ? "scale-100 border-accent-blue bg-accent-blue"
                      : "scale-100 border-border"
                  }`}
                >
                  {isSelected ? (
                    <Check size={13} strokeWidth={3} className="text-white" />
                  ) : null}
                </span>
              </button>
            </StaggeredItem>
          );
        })}
      </div>

      <StaggeredItem index={STRUGGLES.length + 1}>
        <button
          type="button"
          disabled={selected.length === 0}
          onClick={onContinue}
          className="mt-8 w-full rounded-xl bg-accent-blue py-3.5 text-sm font-semibold text-white transition-opacity duration-200 disabled:opacity-40 active:scale-[0.98] active:opacity-80"
        >
          Continue
        </button>
      </StaggeredItem>
    </div>
  );
}
