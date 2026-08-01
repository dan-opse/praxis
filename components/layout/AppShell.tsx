"use client";

import { usePathname } from "next/navigation";
import { BottomNav } from "./BottomNav";
import { PageTransition } from "./PageTransition";
import { OnboardingGate } from "@/components/onboarding/OnboardingGate";
import { WeekendRelaxModal } from "@/components/today/WeekendRelaxModal";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isOnboarding = pathname.startsWith("/onboarding");

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col">
        <main
          className={`flex-1 px-4 pt-[calc(2.5rem+env(safe-area-inset-top,0px))] ${
            isOnboarding ? "pb-8" : "pb-28"
          }`}
        >
          <PageTransition>
            <OnboardingGate>{children}</OnboardingGate>
          </PageTransition>
        </main>
      </div>
      <BottomNav />
      <WeekendRelaxModal />
    </div>
  );
}
