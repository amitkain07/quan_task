"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";

type Step = "account" | "industry" | "team-size" | "integrations" | "plan";

const stepOrder: Step[] = [
  "account",
  "industry",
  "team-size",
  "integrations",
  "plan",
];

export default function OnboardingPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<Step>("account");
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);

  const { isLoaded, isSignedIn, user } = useUser();

  useEffect(() => {
    if (!isLoaded) return;
    const query = searchParams.get("query");
    if (!query && !isSignedIn) {
      router.replace("/signup");
      return;
    }
    if (query) {
        const parsed = JSON.parse(decodeURIComponent(query));
        if (parsed.is_verified) {
            setCurrentStep("account");
            setVerifiedEmail(parsed.email);
            router.replace("/onboarding", { scroll: false });
        }
    } else if (isSignedIn && user) {
        const email = user.primaryEmailAddress?.emailAddress || null;
        setVerifiedEmail(email);
    } else {
      router.push("/signup");
    }
  }, [isLoaded, isSignedIn, searchParams, router, user]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      {/* Your existing UI */}
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">
          Create Your Sole Business Account
        </h1>

        {/* Step Indicator */}
        <div className="flex justify-center mb-10">
          {stepOrder.map((step, idx) => (
            <div
              key={step}
              className={`flex items-center ${
                idx < stepOrder.indexOf(currentStep) + 1
                  ? "text-blue-600"
                  : "text-gray-400"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-medium ${
                  stepOrder.indexOf(currentStep) >= idx
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-300"
                }`}
              >
                {idx + 1}
              </div>
              {idx < stepOrder.length - 1 && (
                <div className="w-24 h-1 bg-gray-300 mx-2" />
              )}
            </div>
          ))}
        </div>

        {/* Render current step form */}
        {currentStep === "account" && (
          <AccountStep onNext={() => setCurrentStep("industry")} />
        )}
        {/* {currentStep === "industry" && <IndustryStep onNext={() => setCurrentStep("team-size")} />}
        {currentStep === "team-size" && <TeamSizeStep onNext={() => setCurrentStep("integrations")} />}
        {currentStep === "integrations" && <IntegrationsStep onNext={() => setCurrentStep("plan")} />}
        {currentStep === "plan" && <PlanStep onComplete={() => router.push("/dashboard")} />} */}
      </div>
    </div>
  );
}

// Example step components (you can extract these)
function AccountStep({ onNext }: { onNext: () => void }) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm">
      {/* Your form from the screenshot */}
      <button
        onClick={onNext}
        className="w-full bg-blue-600 text-white py-4 rounded-lg mt-8"
      >
        Continue
      </button>
    </div>
  );
}
// ... other steps
