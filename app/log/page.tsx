"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ClipboardList, Search, Trash2 } from "lucide-react";
import { useRuleSets } from "@/hooks/useRuleSets";
import { useViolations } from "@/hooks/useViolations";
import { PageHeader } from "@/components/layout/PageHeader";
import { RuleSetSelector } from "@/components/today/RuleSetSelector";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { parseLocalDate } from "@/lib/date";
import { VIOLATION_REASON_TAGS } from "@/lib/types";
import type { ViolationReasonTag } from "@/lib/types";

export default function ViolationLogPage() {
  const { ruleSets, activeRuleSetId, activeRuleSet, loading, setActiveRuleSetId } =
    useRuleSets();
  const { violations, loading: violationsLoading, removeViolation } =
    useViolations(activeRuleSetId);

  const [search, setSearch] = useState("");
  const [ruleFilter, setRuleFilter] = useState<string>("all");
  const [tagFilter, setTagFilter] = useState<ViolationReasonTag | "all">(
    "all"
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const ruleTextById = useMemo(
    () => new Map((activeRuleSet?.rules ?? []).map((r) => [r.id, r.text])),
    [activeRuleSet]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return violations.filter((v) => {
      if (ruleFilter !== "all" && v.ruleId !== ruleFilter) return false;
      if (tagFilter !== "all" && v.reasonTag !== tagFilter) return false;
      if (!q) return true;
      const ruleText = ruleTextById.get(v.ruleId) ?? "";
      return (
        ruleText.toLowerCase().includes(q) ||
        v.note.toLowerCase().includes(q) ||
        v.improvementNote.toLowerCase().includes(q)
      );
    });
  }, [violations, ruleFilter, tagFilter, search, ruleTextById]);

  if (loading) return null;

  if (ruleSets.length === 0 || !activeRuleSet) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
        <ClipboardList size={32} className="mb-3 text-accent-blue" />
        <p className="text-base font-semibold text-foreground">
          No log yet
        </p>
        <p className="mt-1.5 text-sm text-muted">
          Create a group and log a session to start your violation log.
        </p>
        <Link
          href="/rules"
          className="mt-5 rounded-xl bg-accent-blue px-5 py-3 text-sm font-semibold text-white active:opacity-80"
        >
          Go to Rules
        </Link>
      </div>
    );
  }

  const rules = [...activeRuleSet.rules].sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHeader
        title="Violation Log"
        description="Every broken rule, why it happened, and what you'd do differently."
      />

      <div className="mb-4 flex justify-center">
        <RuleSetSelector
          ruleSets={ruleSets}
          activeRuleSetId={activeRuleSetId}
          onChange={setActiveRuleSetId}
        />
      </div>

      <div className="mb-3 flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5">
        <Search size={16} className="shrink-0 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes…"
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
        />
      </div>

      <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setRuleFilter("all")}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
            ruleFilter === "all"
              ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
              : "border-border bg-surface text-muted"
          }`}
        >
          All rules
        </button>
        {rules.map((rule) => (
          <button
            key={rule.id}
            type="button"
            onClick={() => setRuleFilter(rule.id)}
            className={`shrink-0 truncate rounded-full border px-3 py-1.5 text-xs font-semibold ${
              ruleFilter === rule.id
                ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                : "border-border bg-surface text-muted"
            }`}
            style={{ maxWidth: 160 }}
          >
            {rule.text}
          </button>
        ))}
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setTagFilter("all")}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
            tagFilter === "all"
              ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
              : "border-border bg-surface text-muted"
          }`}
        >
          All reasons
        </button>
        {VIOLATION_REASON_TAGS.map((tag) => (
          <button
            key={tag.value}
            type="button"
            onClick={() => setTagFilter(tag.value)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
              tagFilter === tag.value
                ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                : "border-border bg-surface text-muted"
            }`}
          >
            {tag.label}
          </button>
        ))}
      </div>

      {!violationsLoading && filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-muted">
          {violations.length === 0
            ? "No violations logged yet — a clean sheet."
            : "No entries match these filters."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((violation) => {
            const tagLabel =
              VIOLATION_REASON_TAGS.find((t) => t.value === violation.reasonTag)
                ?.label ?? violation.reasonTag;
            return (
              <div
                key={violation.id}
                className="rounded-xl border border-border bg-surface px-4 py-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted">
                      {parseLocalDate(violation.date).toLocaleDateString(
                        undefined,
                        { month: "short", day: "numeric", year: "numeric" }
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                      {ruleTextById.get(violation.ruleId) ?? "Deleted rule"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full bg-accent-red/10 px-2.5 py-1 text-xs font-semibold text-accent-red">
                      {tagLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(violation.id)}
                      aria-label="Delete entry"
                      className="text-muted active:opacity-60"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {violation.note ? (
                  <p className="mt-2 text-sm text-foreground/90">
                    {violation.note}
                  </p>
                ) : null}
                {violation.improvementNote ? (
                  <p className="mt-1.5 text-sm text-muted">
                    Next time: {violation.improvementNote}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmSheet
        open={confirmDeleteId !== null}
        title="Delete this entry?"
        description="This permanently removes this log entry."
        confirmLabel="Delete"
        onConfirm={() => {
          if (confirmDeleteId) removeViolation(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
}
