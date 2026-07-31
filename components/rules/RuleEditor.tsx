"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { Rule, RuleSet } from "@/lib/types";
import { PRESET_RULES } from "@/lib/presetRules";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { RuleSetForm } from "@/components/rules/RuleSetForm";

type RuleEditorProps = {
  ruleSet: RuleSet;
  isActive: boolean;
  onBack: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
  onSetActive: () => void;
  onAddRule: (text: string) => void;
  onUpdateRule: (ruleId: string, text: string) => void;
  onDeleteRule: (ruleId: string) => void;
  onMoveRule: (ruleId: string, direction: "up" | "down") => void;
};

export function RuleEditor({
  ruleSet,
  isActive,
  onBack,
  onRename,
  onDelete,
  onSetActive,
  onAddRule,
  onUpdateRule,
  onDeleteRule,
  onMoveRule,
}: RuleEditorProps) {
  const [newRuleText, setNewRuleText] = useState("");
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [confirmDeleteSet, setConfirmDeleteSet] = useState(false);
  const [confirmDeleteRuleId, setConfirmDeleteRuleId] = useState<
    string | null
  >(null);

  const rules = [...ruleSet.rules].sort((a, b) => a.order - b.order);
  const existingRuleTexts = new Set(
    rules.map((rule) => rule.text.trim().toLowerCase())
  );
  const availablePresets = PRESET_RULES.filter(
    (preset) => !existingRuleTexts.has(preset.toLowerCase())
  );

  function handleAddRule(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newRuleText.trim();
    if (!trimmed) return;
    onAddRule(trimmed);
    setNewRuleText("");
  }

  function startEditing(rule: Rule) {
    setEditingRuleId(rule.id);
    setEditingText(rule.text);
  }

  function commitEdit() {
    if (editingRuleId && editingText.trim()) {
      onUpdateRule(editingRuleId, editingText.trim());
    }
    setEditingRuleId(null);
  }

  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full p-1.5 text-muted active:opacity-60"
          aria-label="Back to groups"
        >
          <ArrowLeft size={22} />
        </button>
        <h2 className="min-w-0 flex-1 truncate text-xl font-bold text-foreground">
          {ruleSet.name}
        </h2>
        <button
          type="button"
          onClick={() => setRenaming(true)}
          className="rounded-full p-1.5 text-muted active:opacity-60"
          aria-label="Rename group"
        >
          <Pencil size={18} />
        </button>
      </div>

      {isActive ? (
        <div className="mb-5 flex items-center gap-2 rounded-xl bg-accent-blue/10 px-4 py-3 text-sm font-medium text-accent-blue">
          <ShieldCheck size={16} />
          This is your active group
        </div>
      ) : (
        <button
          type="button"
          onClick={onSetActive}
          className="mb-5 w-full rounded-xl border border-accent-blue/40 bg-accent-blue/5 py-3 text-sm font-semibold text-accent-blue active:opacity-70"
        >
          Set as active group
        </button>
      )}

      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
        Rules
      </p>

      {rules.length === 0 ? (
        <p className="mb-4 rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-muted">
          No rules yet. Add your first rule below.
        </p>
      ) : (
        <div className="mb-4 flex flex-col gap-2">
          {rules.map((rule, index) => (
            <div
              key={rule.id}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-3"
            >
              <div className="flex flex-col">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onMoveRule(rule.id, "up")}
                  className="text-muted disabled:opacity-20 active:opacity-60"
                  aria-label="Move rule up"
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  type="button"
                  disabled={index === rules.length - 1}
                  onClick={() => onMoveRule(rule.id, "down")}
                  className="text-muted disabled:opacity-20 active:opacity-60"
                  aria-label="Move rule down"
                >
                  <ChevronDown size={16} />
                </button>
              </div>

              {editingRuleId === rule.id ? (
                <input
                  autoFocus
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  onBlur={commitEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitEdit();
                    if (e.key === "Escape") setEditingRuleId(null);
                  }}
                  className="flex-1 rounded-lg border border-accent-blue bg-surface-elevated px-2.5 py-1.5 text-sm text-foreground focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => startEditing(rule)}
                  className="flex-1 truncate text-left text-sm text-foreground"
                >
                  {rule.text}
                </button>
              )}

              <button
                type="button"
                onClick={() => setConfirmDeleteRuleId(rule.id)}
                className="shrink-0 text-muted active:opacity-60"
                aria-label="Delete rule"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {availablePresets.length > 0 ? (
        <div className="mb-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            Suggested rules
          </p>
          <div className="flex flex-wrap gap-2">
            {availablePresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onAddRule(preset)}
                className="rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-sm text-foreground active:opacity-70"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <form onSubmit={handleAddRule} className="mb-8 flex gap-2">
        <input
          value={newRuleText}
          onChange={(e) => setNewRuleText(e.target.value)}
          placeholder="Add a rule..."
          className="flex-1 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-accent-blue focus:outline-none"
          maxLength={140}
        />
        <button
          type="submit"
          disabled={!newRuleText.trim()}
          className="flex items-center justify-center rounded-xl bg-accent-blue px-4 text-white disabled:opacity-40 active:opacity-80"
          aria-label="Add rule"
        >
          <Plus size={20} />
        </button>
      </form>

      <button
        type="button"
        onClick={() => setConfirmDeleteSet(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-accent-red/30 py-3 text-sm font-semibold text-accent-red active:opacity-70"
      >
        <Trash2 size={16} />
        Delete Group
      </button>

      <RuleSetForm
        open={renaming}
        title="Rename Group"
        initialName={ruleSet.name}
        submitLabel="Save"
        onSubmit={(name) => {
          onRename(name);
          setRenaming(false);
        }}
        onCancel={() => setRenaming(false)}
      />

      <ConfirmSheet
        open={confirmDeleteSet}
        title="Delete this group?"
        description="This permanently deletes the group and all of its logged sessions."
        confirmLabel="Delete"
        onConfirm={() => {
          setConfirmDeleteSet(false);
          onDelete();
        }}
        onCancel={() => setConfirmDeleteSet(false)}
      />

      <ConfirmSheet
        open={confirmDeleteRuleId !== null}
        title="Delete this rule?"
        confirmLabel="Delete"
        onConfirm={() => {
          if (confirmDeleteRuleId) onDeleteRule(confirmDeleteRuleId);
          setConfirmDeleteRuleId(null);
        }}
        onCancel={() => setConfirmDeleteRuleId(null)}
      />
    </div>
  );
}
