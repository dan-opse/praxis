export type Rule = {
  id: string;
  text: string;
  order: number;
};

export type RuleSet = {
  id: string;
  name: string;
  rules: Rule[];
  createdAt: string;
  updatedAt: string;
};

export type RuleResult = {
  ruleId: string;
  passed: boolean;
};

export type Performance = "win" | "loss" | "flat";

export type Session = {
  id: string;
  ruleSetId: string;
  ruleSetName: string;
  /** YYYY-MM-DD in local time */
  date: string;
  /** ISO timestamp of last save */
  timestamp: string;
  ruleResults: RuleResult[];
  allPassed: boolean;
  performance?: Performance;
};

export type AppState = {
  id: "singleton";
  activeRuleSetId: string | null;
};

export type ViolationReasonTag =
  | "FOMO"
  | "revenge_trade"
  | "boredom"
  | "overconfidence"
  | "other";

export const VIOLATION_REASON_TAGS: {
  value: ViolationReasonTag;
  label: string;
}[] = [
  { value: "FOMO", label: "FOMO" },
  { value: "revenge_trade", label: "Revenge trade" },
  { value: "boredom", label: "Boredom" },
  { value: "overconfidence", label: "Overconfidence" },
  { value: "other", label: "Other" },
];

/** A qualitative post-mortem captured when a rule is marked not-followed. */
export type Violation = {
  id: string;
  ruleSetId: string;
  ruleId: string;
  /** YYYY-MM-DD in local time; matches the Session date the break occurred on */
  date: string;
  reasonTag: ViolationReasonTag;
  /** What was happening / why */
  note: string;
  /** What to do differently next time */
  improvementNote: string;
  /** ISO timestamp of creation */
  timestamp: string;
};
