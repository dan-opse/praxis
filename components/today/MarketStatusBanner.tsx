"use client";

import { Clock } from "lucide-react";
import { isLoggingBlockedNow } from "@/lib/marketHours";

export function MarketStatusBanner() {
  if (!isLoggingBlockedNow()) return null;

  return (
    <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-border bg-surface px-3.5 py-3">
      <Clock size={16} className="mt-0.5 shrink-0 text-accent-gold" />
      <p className="text-sm leading-snug text-muted">
        Markets are closed (Sat + Sun before 6pm ET). Past weekdays are still
        editable; the new week opens Sunday 6pm.
      </p>
    </div>
  );
}
