"use client";

import { ChevronRight, Plus, ShieldCheck } from "lucide-react";
import type { RuleSet } from "@/lib/types";

type RuleSetListProps = {
  ruleSets: RuleSet[];
  activeRuleSetId: string | null;
  onSelect: (id: string) => void;
  onCreateNew: () => void;
};

export function RuleSetList({
  ruleSets,
  activeRuleSetId,
  onSelect,
  onCreateNew,
}: RuleSetListProps) {
  return (
    <div>
      <button
        type="button"
        onClick={onCreateNew}
        className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-surface py-3.5 text-sm font-semibold text-accent-blue active:opacity-70"
      >
        <Plus size={18} strokeWidth={2.5} />
        New Rule Set
      </button>

      <div className="flex flex-col gap-3">
        {ruleSets.map((ruleSet) => {
          const isActive = ruleSet.id === activeRuleSetId;
          return (
            <button
              key={ruleSet.id}
              type="button"
              onClick={() => onSelect(ruleSet.id)}
              className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-4 text-left active:opacity-80"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-base font-semibold text-foreground">
                    {ruleSet.name}
                  </span>
                  {isActive ? (
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-accent-blue/15 px-2 py-0.5 text-[11px] font-semibold text-accent-blue">
                      <ShieldCheck size={12} />
                      Active
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-sm text-muted">
                  {ruleSet.rules.length}{" "}
                  {ruleSet.rules.length === 1 ? "rule" : "rules"}
                </p>
              </div>
              <ChevronRight size={20} className="shrink-0 text-muted" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
