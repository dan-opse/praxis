"use client";

import { useState } from "react";
import { ChevronDown, Flame } from "lucide-react";
import type { RuleAdherenceStat } from "@/lib/analytics";

const VISIBLE_COUNT = 3;

function tierClass(pct: number): { bar: string; text: string } {
  if (pct >= 90) return { bar: "bg-accent-green", text: "text-accent-green" };
  if (pct >= 70) return { bar: "bg-accent-gold", text: "text-accent-gold" };
  return { bar: "bg-accent-red", text: "text-accent-red" };
}

export function BrokenRulesCard({
  stats,
  windowLabel,
  totalLogged,
  streaksByRuleId,
}: {
  stats: RuleAdherenceStat[];
  windowLabel: string;
  totalLogged: number;
  streaksByRuleId?: Map<string, number>;
}) {
  const [expanded, setExpanded] = useState(false);

  if (totalLogged === 0) {
    return (
      <div className="mt-4 rounded-2xl border border-border bg-surface p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-accent-blue">
          Per-Rule Adherence
        </p>
        <p className="mt-3 text-sm text-muted">
          Log a few sessions to see which rules cost you the most.
        </p>
      </div>
    );
  }

  const withData = stats.filter((s) => s.logged > 0);
  const visible = expanded ? withData : withData.slice(0, VISIBLE_COUNT);
  const remaining = withData.length - visible.length;

  return (
    <div className="mt-4 rounded-2xl border border-border bg-surface p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-accent-blue">
        Per-Rule Adherence
      </p>
      <p className="mt-1 mb-4 text-sm text-muted">
        {windowLabel} · {totalLogged} logged{" "}
        {totalLogged === 1 ? "day" : "days"}
      </p>

      {withData.length === 0 ? (
        <p className="text-sm text-muted">
          No adherence data for these rules in this window yet.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((stat) => {
            const pct = stat.adherencePct ?? 0;
            const tier = tierClass(pct);
            const streak = streaksByRuleId?.get(stat.ruleId) ?? 0;
            return (
              <div key={stat.ruleId}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex min-w-0 items-center gap-1.5 truncate pr-2 text-foreground">
                    <span className="truncate">{stat.text}</span>
                    {streak > 0 ? (
                      <span className="flex shrink-0 items-center gap-0.5 text-xs font-semibold text-accent-gold">
                        <Flame size={11} fill="currentColor" strokeWidth={0} />
                        {streak}
                      </span>
                    ) : null}
                  </span>
                  <span className={`shrink-0 font-semibold ${tier.text}`}>
                    {pct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className={`h-full rounded-full ${tier.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {stat.followed} of {stat.logged} days followed
                </p>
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
          +{remaining} more rule{remaining === 1 ? "" : "s"}
          <ChevronDown size={15} />
        </button>
      ) : null}
    </div>
  );
}
