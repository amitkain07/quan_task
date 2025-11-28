"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { useToast } from "@spmfrontend/ui-components";

type Step = "account" | "industry" | "team-size" | "integrations" | "plan";

const stepOrder: Step[] = [
  "account",
  "industry",
  "team-size",
  "integrations",
  "plan",
];

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 py-12 px-4">Loading onboarding...</div>}>
      <OnboardingContent />
    </Suspense>
  );
}

function OnboardingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setActive, signOut } = useClerk();

  const [currentStep, setCurrentStep] = useState<Step>("account");
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  let toast = useToast();

  const { isLoaded, isSignedIn, user } = useUser();

  const handleSignOut = async () => {
    await signOut();
    router.replace("/signup");
  };

  useEffect(() => {
    if (!isLoaded) return;
    const query = searchParams.get("query");
    const verifyQuery = searchParams.get("verifyQuery");
    if(verifyQuery) {
        const parsedQuery = JSON.parse(decodeURIComponent(verifyQuery));
        if(parsedQuery.is_verified == true) {
            return;
        }
    }
    if (!query && !isSignedIn) {
        router.replace("/signup");
        return;
    }
    if (query) {
        const email = searchParams.get("email");
        if(!email) {
            toast.push({ message: "Link is invalid", type: "error" });
            router.replace("/signup");
            return;
        }
        setVerifiedEmail(email);
        try {
            setActive({ session: query })
            .then(() => {
                fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/verify/email`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: email?.trim() }),
                })
                router.replace("/onboarding");
            })
            .catch((err) => {
                console.error("Failed to activate session:", err);
                toast.push({ message: "Link is invalid", type: "error" });
                router.replace("/signup");
            });
        } catch (e) {
            console.error("Failed to parse query:", e);
        }
    }
    const email = user?.primaryEmailAddress?.emailAddress;
    const ssoSignup = localStorage.getItem("sso_signup");
    if (email && ssoSignup !== "done") {
        fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/sso/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, is_sso_user: true }),
        })
        .then((res) => {
            if (!res.ok) throw new Error("Signup API failed");
            setVerifiedEmail(email);
            setCurrentStep("account");
            localStorage.setItem("sso_signup", "done");
        })
        .catch((err) => {
            console.error("Signup API error:", err);
            toast.push({ message: "Failed to register user", type: "error" });
        });
    }

    return () => {
        localStorage.removeItem("sso_signup");
    }
  }, [isLoaded, isSignedIn, user]);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      {/* Your existing UI */}
      <button onClick={handleSignOut}>Sign out</button>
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
          <AccountStep
            verifiedEmail={verifiedEmail}
            onNext={() => setCurrentStep("industry")}
          />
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
function AccountStep({
  onNext,
  verifiedEmail,
}: {
  onNext: () => void;
  verifiedEmail?: string | null;
}) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm">
      {verifiedEmail && (
        <p className="mb-4 text-sm text-gray-600">
          Continuing onboarding for <span className="font-medium">{verifiedEmail}</span>
        </p>
      )}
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
