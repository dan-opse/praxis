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
