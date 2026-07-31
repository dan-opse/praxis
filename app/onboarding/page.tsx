"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useRuleSets } from "@/hooks/useRuleSets";
import { getSuggestedPresets } from "@/lib/strugglePresets";
import { OnboardingProgress } from "@/components/onboarding/OnboardingProgress";
import { StruggleStep } from "@/components/onboarding/StruggleStep";
import { SetupStep } from "@/components/onboarding/SetupStep";
import { ReviewStep } from "@/components/onboarding/ReviewStep";

export default function OnboardingPage() {
  const router = useRouter();
  const { createRuleSetWithRules } = useRuleSets();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedStruggles, setSelectedStruggles] = useState<string[]>([]);
  const [selectedRules, setSelectedRules] = useState<string[]>([]);

  function toggleStruggle(id: string) {
    setSelectedStruggles((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function goToSetup() {
    // Re-derive suggestions each time struggles are confirmed, keeping the
    // rule selection in sync with the latest picks.
    setSelectedRules(getSuggestedPresets(selectedStruggles));
    setStep(2);
  }

  function toggleRule(text: string) {
    setSelectedRules((prev) =>
      prev.includes(text) ? prev.filter((r) => r !== text) : [...prev, text]
    );
  }

  function addCustomRule(text: string) {
    setSelectedRules((prev) =>
      prev.some((r) => r.toLowerCase() === text.toLowerCase())
        ? prev
        : [...prev, text]
    );
  }

  async function handleLockIn() {
    await createRuleSetWithRules("My rules", selectedRules);
    router.replace("/");
  }

  return (
    <div>
      <OnboardingProgress step={step} />

      {step === 1 ? (
        <StruggleStep
          selected={selectedStruggles}
          onToggle={toggleStruggle}
          onContinue={goToSetup}
        />
      ) : null}

      {step === 2 ? (
        <SetupStep
          suggestedPresets={getSuggestedPresets(selectedStruggles)}
          selectedRules={selectedRules}
          onToggleRule={toggleRule}
          onAddCustomRule={addCustomRule}
          onBack={() => setStep(1)}
          onContinue={() => setStep(3)}
        />
      ) : null}

      {step === 3 ? (
        <ReviewStep
          rules={selectedRules}
          onBack={() => setStep(2)}
          onLockIn={handleLockIn}
        />
      ) : null}
    </div>
  );
}
