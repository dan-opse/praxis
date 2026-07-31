"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ListChecks, Plus } from "lucide-react";
import type { RuleSet } from "@/lib/types";
import { useSheetOverlay } from "@/hooks/useSheetOverlay";

type RuleSetSelectorProps = {
  ruleSets: RuleSet[];
  activeRuleSetId: string | null;
  onChange: (id: string) => void;
};

export function RuleSetSelector({
  ruleSets,
  activeRuleSetId,
  onChange,
}: RuleSetSelectorProps) {
  const [open, setOpen] = useState(false);
  const active = ruleSets.find((r) => r.id === activeRuleSetId);

  useSheetOverlay(open);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mx-auto flex items-center gap-2 rounded-full border border-accent-blue/50 bg-accent-blue/10 px-4 py-2 text-sm font-semibold text-foreground active:opacity-70"
      >
        <ListChecks size={16} className="text-accent-blue" />
        <span className="max-w-[160px] truncate">
          {active?.name ?? "Select group"}
        </span>
        <ChevronDown size={16} className="text-muted" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70">
          <div className="w-full max-w-[480px] rounded-t-3xl border-t border-border bg-surface-elevated p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
            <h3 className="mb-4 text-lg font-semibold text-foreground">
              Switch group
            </h3>
            <div className="flex max-h-[45vh] flex-col gap-2 overflow-y-auto">
              {ruleSets.map((ruleSet) => (
                <button
                  key={ruleSet.id}
                  type="button"
                  onClick={() => {
                    onChange(ruleSet.id);
                    setOpen(false);
                  }}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left ${
                    ruleSet.id === activeRuleSetId
                      ? "border-accent-blue bg-accent-blue/10"
                      : "border-border bg-surface"
                  }`}
                >
                  <span className="font-medium text-foreground">
                    {ruleSet.name}
                  </span>
                  <span className="text-xs text-muted">
                    {ruleSet.rules.length} rules
                  </span>
                </button>
              ))}
            </div>

            <Link
              href="/rules"
              onClick={() => setOpen(false)}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-border py-3 text-sm font-semibold text-accent-blue"
            >
              <Plus size={16} strokeWidth={2.5} />
              Manage groups
            </Link>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-3 w-full rounded-xl border border-border bg-surface py-3 text-sm font-semibold text-foreground active:opacity-70"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
