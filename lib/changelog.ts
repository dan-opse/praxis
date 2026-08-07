export type ChangelogSection = {
  heading: string;
  items: string[];
};

export type ChangelogEntry = {
  id: string;
  date: string;
  dateLabel: string;
  title: string;
  summary: string;
  sections: ChangelogSection[];
};

export const CHANGELOG: ChangelogEntry[] = [
  {
    id: "2026-08-07",
    date: "2026-08-07",
    dateLabel: "August 7, 2026",
    title: "PRD roadmap: per-rule analytics, violations & weekly report",
    summary:
      "Per-rule adherence breakdown, per-rule streaks, a violation post-mortem flow, and an in-app weekly report card. Push notifications deferred.",
    sections: [
      {
        heading: "Shipped",
        items: [
          "Per-rule adherence % across 7 / 30 / 90 / All-day windows",
          "Per-rule streaks (consecutive trading days a rule passed; weekends skipped)",
          "Violation post-mortem: reason tag, note, and improvement note, plus a searchable /log",
          "Weekly report card on /report (Mon–Fri trading week)",
        ],
      },
      {
        heading: "New screens",
        items: [
          "/log — searchable violation log, filter by rule and tag",
          "/report — full weekly report card",
        ],
      },
      {
        heading: "Under the hood",
        items: [
          "New violations store in IndexedDB (DB version 2) with cascade delete",
          "Analytics helpers: ruleAdherence, sessionsInWindow, findWorstRule, weeklyReport",
          "Insights now uses a rolling 7D / 30D / 90D / All selector with per-rule adherence and streaks",
        ],
      },
      {
        heading: "Deferred",
        items: [
          "Push notifications — needs a backend and is incompatible with static export",
        ],
      },
    ],
  },
];
