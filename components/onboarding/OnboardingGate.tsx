"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useRuleSets } from "@/hooks/useRuleSets";

/**
 * Routes users with no rule groups into `/onboarding`, and keeps users who
 * already onboarded out of it. Completion is inferred from rule group
 * presence — there is no separate "onboarding complete" flag.
 */
export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ruleSets, loading } = useRuleSets();

  const isOnboarding = pathname.startsWith("/onboarding");
  const needsOnboarding = ruleSets.length === 0;

  useEffect(() => {
    if (loading) return;
    if (needsOnboarding && !isOnboarding) {
      router.replace("/onboarding");
    } else if (!needsOnboarding && isOnboarding) {
      router.replace("/");
    }
  }, [loading, needsOnboarding, isOnboarding, router]);

  if (loading) return null;
  if (needsOnboarding !== isOnboarding) return null;

  return <>{children}</>;
}
