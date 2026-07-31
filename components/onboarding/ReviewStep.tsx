"use client";

import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { StaggeredItem } from "@/components/onboarding/StaggeredItem";

type ReviewStepProps = {
  rules: string[];
  onBack: () => void;
  onLockIn: () => void;
};

export function ReviewStep({ rules, onBack, onLockIn }: ReviewStepProps) {
  const cardHeaderIndex = 1;
  const firstRuleIndex = 2;
  const lockInIndex = firstRuleIndex + rules.length;

  return (
    <div>
      <StaggeredItem index={0}>
        <div className="mb-5 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full p-1.5 text-muted transition-opacity duration-200 active:opacity-60"
            aria-label="Back"
          >
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Your rules
          </h1>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-muted">
          This is what you&apos;re committing to follow every trading day.
        </p>
      </StaggeredItem>

      <div className="mb-8 rounded-2xl border border-border bg-surface p-4">
        <StaggeredItem index={cardHeaderIndex}>
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck size={16} className="text-accent-blue" />
            <span className="text-xs font-bold uppercase tracking-wide text-accent-blue">
              My rules
            </span>
            <span className="ml-auto text-xs font-medium text-muted">
              {rules.length} rule{rules.length === 1 ? "" : "s"}
            </span>
          </div>
        </StaggeredItem>
        <div className="flex flex-col gap-2">
          {rules.map((text, index) => (
            <StaggeredItem key={text} index={firstRuleIndex + index}>
              <div className="rounded-xl border border-border bg-surface-elevated px-3 py-2.5 text-sm text-foreground">
                {text}
              </div>
            </StaggeredItem>
          ))}
        </div>
      </div>

      <StaggeredItem index={lockInIndex}>
        <button
          type="button"
          onClick={onLockIn}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-blue py-3.5 text-sm font-semibold text-white transition-opacity duration-200 active:scale-[0.98] active:opacity-80"
        >
          <Lock size={16} strokeWidth={2.5} />
          Lock in
        </button>
      </StaggeredItem>
    </div>
  );
}
