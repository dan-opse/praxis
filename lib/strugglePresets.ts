import { PRESET_RULES } from "./presetRules";

export type Struggle = {
  id: string;
  label: string;
  presets: readonly (typeof PRESET_RULES)[number][];
};

export const STRUGGLES: Struggle[] = [
  {
    id: "overtrading",
    label: "Overtrading",
    presets: ["Stop after 2 losses", "Only A+ setups"],
  },
  {
    id: "oversizing",
    label: "Oversizing",
    presets: ["Stop at daily loss limit"],
  },
  {
    id: "fomo",
    label: "FOMO",
    presets: ["No FOMO"],
  },
  {
    id: "revenge-trading",
    label: "Revenge trading",
    presets: ["No revenge trades"],
  },
  {
    id: "chasing-entries",
    label: "Chasing entries",
    presets: ["Only A+ setups", "Take profit at target"],
  },
];

export function getSuggestedPresets(
  struggleIds: string[]
): (typeof PRESET_RULES)[number][] {
  const selected = new Set(struggleIds);
  const suggested = new Set(
    STRUGGLES.filter((s) => selected.has(s.id)).flatMap((s) => s.presets)
  );
  return PRESET_RULES.filter((preset) => suggested.has(preset));
}
