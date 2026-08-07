"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Download, ListChecks, Sparkles, Trash2 } from "lucide-react";
import { useRuleSets } from "@/hooks/useRuleSets";
import { listRuleSets, listSessions, listViolations } from "@/lib/db";
import { PageHeader } from "@/components/layout/PageHeader";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";

export default function SettingsPage() {
  const { activeRuleSet, ruleSets, loading, removeRuleSet } = useRuleSets();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  async function handleExport() {
    const [exportedRuleSets, exportedSessions, exportedViolations] =
      await Promise.all([listRuleSets(), listSessions(), listViolations()]);
    const payload = {
      exportedAt: new Date().toISOString(),
      ruleSets: exportedRuleSets,
      sessions: exportedSessions,
      violations: exportedViolations,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `praxis-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleResetAll() {
    setConfirmResetOpen(false);
    await Promise.all(ruleSets.map((r) => removeRuleSet(r.id)));
  }

  if (loading) return null;

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your data and active group."
      />

      <div className="mb-4 rounded-2xl border border-border bg-surface p-4">
        <p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-accent-blue">
          <ListChecks size={14} />
          Active group
        </p>
        <p className="text-base font-semibold text-foreground">
          {activeRuleSet ? activeRuleSet.name : "None selected"}
        </p>
        <Link
          href="/rules"
          className="mt-3 inline-block text-sm font-semibold text-accent-blue"
        >
          Manage groups →
        </Link>
      </div>

      <Link
        href="/changelog"
        className="mb-3 flex w-full items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5 text-left active:opacity-80"
      >
        <Sparkles size={18} className="text-accent-blue" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">What&apos;s new</p>
          <p className="text-xs text-muted">Updates and changelogs</p>
        </div>
        <ChevronRight size={18} className="text-muted" />
      </Link>

      <button
        type="button"
        onClick={handleExport}
        className="mb-3 flex w-full items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5 text-left active:opacity-80"
      >
        <Download size={18} className="text-accent-blue" />
        <div>
          <p className="text-sm font-semibold text-foreground">Export data</p>
          <p className="text-xs text-muted">
            Download all groups, sessions, and violations as JSON
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={() => setConfirmResetOpen(true)}
        disabled={ruleSets.length === 0}
        className="flex w-full items-center gap-3 rounded-2xl border border-accent-red/30 px-4 py-3.5 text-left disabled:opacity-40 active:opacity-80"
      >
        <Trash2 size={18} className="text-accent-red" />
        <div>
          <p className="text-sm font-semibold text-accent-red">
            Delete all data
          </p>
          <p className="text-xs text-muted">
            Removes every group, session, and violation entry
          </p>
        </div>
      </button>

      <p className="mt-8 text-center text-xs text-muted">
        Praxis stores everything locally on this device. Nothing is sent to a
        server.
      </p>

      <ConfirmSheet
        open={confirmResetOpen}
        title="Delete all data?"
        description="This permanently removes every group, logged session, and violation entry on this device. This cannot be undone."
        confirmLabel="Delete everything"
        onConfirm={handleResetAll}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
