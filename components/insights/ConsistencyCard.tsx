import { TrendingDown, TrendingUp } from "lucide-react";

type ConsistencyCardProps = {
  daysFollowed: number;
  totalLogged: number;
  rate: number;
  comparisonLabel?: string;
  delta?: number;
};

export function ConsistencyCard({
  daysFollowed,
  totalLogged,
  rate,
  comparisonLabel,
  delta,
}: ConsistencyCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-accent-blue">
        Rule Consistency
      </p>
      <p className="mt-2 text-sm text-muted">Followed Rules</p>
      <p className="mt-1 text-2xl font-extrabold text-foreground">
        {daysFollowed} of {totalLogged} days · {rate}%
      </p>
      <p className="mt-1 text-sm text-muted">
        Logged {totalLogged} {totalLogged === 1 ? "session" : "sessions"}
      </p>

      {comparisonLabel && delta !== undefined ? (
        <div
          className={`mt-2 flex items-center gap-1 text-sm font-semibold ${
            delta >= 0 ? "text-accent-green" : "text-accent-red"
          }`}
        >
          {delta >= 0 ? (
            <TrendingUp size={15} strokeWidth={2.5} />
          ) : (
            <TrendingDown size={15} strokeWidth={2.5} />
          )}
          {Math.abs(delta)}% · {comparisonLabel}
        </div>
      ) : null}
    </div>
  );
}
