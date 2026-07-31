"use client";

import { useState } from "react";
import { ArrowLeft, Check, Plus, Sparkles, Trash2 } from "lucide-react";
import { PRESET_RULES } from "@/lib/presetRules";
import { StaggeredItem } from "@/components/onboarding/StaggeredItem";

type SetupStepProps = {
  suggestedPresets: string[];
  selectedRules: string[];
  onToggleRule: (text: string) => void;
  onAddCustomRule: (text: string) => void;
  onBack: () => void;
  onContinue: () => void;
};

export function SetupStep({
  suggestedPresets,
  selectedRules,
  onToggleRule,
  onAddCustomRule,
  onBack,
  onContinue,
}: SetupStepProps) {
  const [customText, setCustomText] = useState("");

  const otherPresets = PRESET_RULES.filter(
    (preset) => !suggestedPresets.includes(preset)
  );
  const customRules = selectedRules.filter(
    (text) => !PRESET_RULES.includes(text as (typeof PRESET_RULES)[number])
  );

  const stagger = { i: 0 };
  const nextIndex = () => stagger.i++;

  function handleAddCustom(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = customText.trim();
    if (!trimmed) return;
    onAddCustomRule(trimmed);
    setCustomText("");
  }

  return (
    <div>
      <StaggeredItem index={nextIndex()}>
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
            Set up your rules
          </h1>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-muted">
          Choose the rules you want to hold yourself to. You can always add more
          later.
        </p>
      </StaggeredItem>

      {suggestedPresets.length > 0 ? (
        <div className="mb-6">
          <StaggeredItem index={nextIndex()}>
            <div className="mb-2 flex items-center gap-1.5">
              <Sparkles size={14} className="text-accent-gold" />
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Suggested for you
              </p>
            </div>
          </StaggeredItem>
          <div className="flex flex-col gap-2">
            {suggestedPresets.map((preset) => (
              <StaggeredItem key={preset} index={nextIndex()}>
                <RuleToggle
                  text={preset}
                  selected={selectedRules.includes(preset)}
                  onToggle={() => onToggleRule(preset)}
                />
              </StaggeredItem>
            ))}
          </div>
        </div>
      ) : null}

      {otherPresets.length > 0 ? (
        <div className="mb-6">
          <StaggeredItem index={nextIndex()}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              More rules
            </p>
          </StaggeredItem>
          <div className="flex flex-col gap-2">
            {otherPresets.map((preset) => (
              <StaggeredItem key={preset} index={nextIndex()}>
                <RuleToggle
                  text={preset}
                  selected={selectedRules.includes(preset)}
                  onToggle={() => onToggleRule(preset)}
                />
              </StaggeredItem>
            ))}
          </div>
        </div>
      ) : null}

      {customRules.length > 0 ? (
        <div className="mb-6">
          <StaggeredItem index={nextIndex()}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              Your rules
            </p>
          </StaggeredItem>
          <div className="flex flex-col gap-2">
            {customRules.map((text) => (
              <StaggeredItem key={text} index={nextIndex()}>
                <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-3">
                  <span className="flex-1 truncate text-sm text-foreground">
                    {text}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleRule(text)}
                    className="shrink-0 text-muted transition-opacity duration-200 active:opacity-60"
                    aria-label="Remove rule"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </StaggeredItem>
            ))}
          </div>
        </div>
      ) : null}

      <StaggeredItem index={nextIndex()}>
        <form onSubmit={handleAddCustom} className="mb-8 flex gap-2">
          <input
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Add your own rule..."
            className="flex-1 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-muted transition-colors duration-200 focus:border-accent-blue focus:outline-none"
            maxLength={140}
          />
          <button
            type="submit"
            disabled={!customText.trim()}
            className="flex items-center justify-center rounded-xl bg-accent-blue px-4 text-white transition-opacity duration-200 disabled:opacity-40 active:scale-[0.98] active:opacity-80"
            aria-label="Add rule"
          >
            <Plus size={20} />
          </button>
        </form>
      </StaggeredItem>

      <StaggeredItem index={nextIndex()}>
        <button
          type="button"
          disabled={selectedRules.length === 0}
          onClick={onContinue}
          className="w-full rounded-xl bg-accent-blue py-3.5 text-sm font-semibold text-white transition-opacity duration-200 disabled:opacity-40 active:scale-[0.98] active:opacity-80"
        >
          Continue
        </button>
      </StaggeredItem>
    </div>
  );
}

function RuleToggle({
  text,
  selected,
  onToggle,
}: {
  text: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors duration-200 active:scale-[0.98] ${
        selected ? "border-accent-blue bg-accent-blue/10" : "border-border bg-surface"
      }`}
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200 ${
          selected ? "border-accent-blue bg-accent-blue" : "border-border"
        }`}
      >
        {selected ? <Check size={13} strokeWidth={3} className="text-white" /> : null}
      </span>
      <span className="flex-1 text-sm text-foreground">{text}</span>
    </button>
  );
}
