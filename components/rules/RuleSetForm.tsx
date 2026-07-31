"use client";

import { useState } from "react";
import { useSheetOverlay } from "@/hooks/useSheetOverlay";

type RuleSetFormProps = {
  open: boolean;
  title: string;
  initialName?: string;
  submitLabel: string;
  onSubmit: (name: string) => void;
  onCancel: () => void;
};

export function RuleSetForm({
  open,
  title,
  initialName = "",
  submitLabel,
  onSubmit,
  onCancel,
}: RuleSetFormProps) {
  const [name, setName] = useState(initialName);

  useSheetOverlay(open);

  if (!open) return null;

  const trimmed = name.trim();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!trimmed) return;
    onSubmit(trimmed);
    setName("");
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[480px] rounded-t-3xl border-t border-border bg-surface-elevated p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. NQ Scalping, London Open"
          className="mt-4 w-full rounded-xl border border-border bg-surface px-4 py-3 text-base text-foreground placeholder:text-muted focus:border-accent-blue focus:outline-none"
          maxLength={60}
        />
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={() => {
              setName(initialName);
              onCancel();
            }}
            className="flex-1 rounded-xl border border-border bg-surface py-3 text-sm font-semibold text-foreground active:opacity-70"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!trimmed}
            className="flex-1 rounded-xl bg-accent-blue py-3 text-sm font-semibold text-white disabled:opacity-40 active:opacity-80"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
