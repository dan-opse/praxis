"use client";

import { useMemo } from "react";
import {
  computeCurrentStreak,
  computeLongestStreak,
  currentMilestoneIndex,
} from "@/lib/streak";
import type { Session } from "@/lib/types";

export function useStreak(sessions: Session[]) {
  return useMemo(() => {
    const currentStreak = computeCurrentStreak(sessions);
    const longestStreak = computeLongestStreak(sessions);
    const milestoneIndex = currentMilestoneIndex(currentStreak);
    return { currentStreak, longestStreak, milestoneIndex };
  }, [sessions]);
}
