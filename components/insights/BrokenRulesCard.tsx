"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { BrokenRuleStat } from "@/lib/streak";

const VISIBLE_COUNT = 3;

export function BrokenRulesCard({
  stats,
  totalLogged,
}: {
  stats: BrokenRuleStat[];
  totalLogged: number;
}) {
  const [expanded, setExpanded] = useState(false);

  if (totalLogged === 0) {
    return (
      <div className="mt-4 rounded-2xl border border-border bg-surface p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-accent-blue">
          Most-Broken Rules
        </p>
        <p className="mt-3 text-sm text-muted">
          Log a few sessions to see which rules cost you the most.
        </p>
      </div>
    );
  }

  const broken = stats.filter((s) => s.brokenCount > 0);
  const visible = expanded ? broken : broken.slice(0, VISIBLE_COUNT);
  const remaining = broken.length - visible.length;

  return (
    <div className="mt-4 rounded-2xl border border-border bg-surface p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-accent-blue">
        Most-Broken Rules
      </p>
      <p className="mt-1 mb-4 text-sm text-muted">
        Days each rule cost you, of {totalLogged} logged{" "}
        {totalLogged === 1 ? "day" : "days"}.
      </p>

      {broken.length === 0 ? (
        <p className="text-sm text-accent-green">
          No broken rules in this period. Clean sheet.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((stat) => {
            const pct = Math.min(
              100,
              Math.round((stat.brokenCount / totalLogged) * 100)
            );
            return (
              <div key={stat.ruleId}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="truncate pr-2 text-foreground">
                    {stat.text}
                  </span>
                  <span className="shrink-0 text-muted">
                    {stat.brokenCount} of {totalLogged}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-accent-red"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {remaining > 0 ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-3 flex items-center gap-1 text-sm font-semibold text-accent-blue"
        >
          +{remaining} more rule{remaining === 1 ? "" : "s"} broken less often
          <ChevronDown size={15} />
        </button>
      ) : null}
    </div>
  );
}
