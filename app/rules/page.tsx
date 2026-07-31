"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useRuleSets } from "@/hooks/useRuleSets";
import { PageHeader } from "@/components/layout/PageHeader";
import { RuleSetList } from "@/components/rules/RuleSetList";
import { RuleSetForm } from "@/components/rules/RuleSetForm";
import { RuleEditor } from "@/components/rules/RuleEditor";

export default function RulesPage() {
  const {
    ruleSets,
    activeRuleSetId,
    loading,
    setActiveRuleSetId,
    createRuleSet,
    renameRuleSet,
    removeRuleSet,
    addRule,
    updateRule,
    deleteRule,
    moveRule,
  } = useRuleSets();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const editingRuleSet = ruleSets.find((r) => r.id === editingId) ?? null;

  if (loading) {
    return null;
  }

  if (editingRuleSet) {
    return (
      <RuleEditor
        ruleSet={editingRuleSet}
        isActive={editingRuleSet.id === activeRuleSetId}
        onBack={() => setEditingId(null)}
        onRename={(name) => renameRuleSet(editingRuleSet.id, name)}
        onDelete={() => {
          removeRuleSet(editingRuleSet.id);
          setEditingId(null);
        }}
        onSetActive={() => setActiveRuleSetId(editingRuleSet.id)}
        onAddRule={(text) => addRule(editingRuleSet.id, text)}
        onUpdateRule={(ruleId, text) =>
          updateRule(editingRuleSet.id, ruleId, text)
        }
        onDeleteRule={(ruleId) => deleteRule(editingRuleSet.id, ruleId)}
        onMoveRule={(ruleId, direction) =>
          moveRule(editingRuleSet.id, ruleId, direction)
        }
      />
    );
  }

  return (
    <div>
      <PageHeader
        title="Rules"
        description="Create and manage the checklists you hold yourself to."
      />

      {ruleSets.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
          <p className="text-base font-semibold text-foreground">
            No rule sets yet
          </p>
          <p className="mt-1.5 text-sm text-muted">
            Build a checklist for any strategy or session — you define every
            rule.
          </p>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="mt-5 flex items-center gap-2 rounded-xl bg-accent-blue px-5 py-3 text-sm font-semibold text-white active:opacity-80"
          >
            <Plus size={18} strokeWidth={2.5} />
            Create your first rule set
          </button>
        </div>
      ) : (
        <RuleSetList
          ruleSets={ruleSets}
          activeRuleSetId={activeRuleSetId}
          onSelect={setEditingId}
          onCreateNew={() => setCreating(true)}
        />
      )}

      <RuleSetForm
        open={creating}
        title="New Rule Set"
        submitLabel="Create"
        onSubmit={async (name) => {
          setCreating(false);
          const ruleSet = await createRuleSet(name);
          setEditingId(ruleSet.id);
        }}
        onCancel={() => setCreating(false)}
      />
    </div>
  );
}
