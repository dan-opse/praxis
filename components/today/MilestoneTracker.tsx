import { MILESTONES } from "@/lib/streak";

export function MilestoneTracker({ streak }: { streak: number }) {
  return (
    <div className="mt-6 flex flex-col items-center">
      <div className="flex items-center gap-2.5">
        {MILESTONES.map((milestone) => {
          const achieved = streak >= milestone;
          return (
            <div
              key={milestone}
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold ${
                achieved
                  ? "border-accent-gold text-accent-gold shadow-[0_0_10px_rgba(245,166,35,0.35)]"
                  : "border-border text-muted"
              }`}
            >
              {milestone}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm font-semibold text-accent-gold">
        {streak > 0 ? `${streak} Clean Day${streak === 1 ? "" : "s"}` : "Start your streak today"}
      </p>
    </div>
  );
}
