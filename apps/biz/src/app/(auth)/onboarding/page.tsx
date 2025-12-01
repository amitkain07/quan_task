"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { Button, useToast } from "@spmfrontend/ui-components";
import AccountStep from "./AccountStep";
import { ArrowLeft, ChevronRight } from "lucide-react";
import countryList from 'country-list';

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
  const [onboardingFormData, setOnboardingFormData] = useState<Record<string, any>>({
    firstName: "",
    lastName: "",
    email: "",
    country: "",
    organization_name: "",
  });
  const [accountDataLoading, setAccountDataLoading] = useState(false);
  const [companyLogoFile, setCompanyLogoFile] = useState<string | null>(null);
  const [countryOptions, setCountryOptions] = useState<{ value: string; label: string, flagCode: string }[]>([]);
  let toast = useToast();
  const { isLoaded, isSignedIn, user } = useUser();

  const handleSignOut = async () => {
    await signOut();
    router.replace("/signup");
  };

  const isCompletedStep = (step: Step) => {
    return stepOrder.indexOf(step) < stepOrder.indexOf(currentStep);
  }

  const getStepLabel = (step: string) => {
    const labels: Record<string, string> = {
      account: 'Account',
      industry: 'Industry',
      'team-size': 'Team Size',
      integrations: 'Integrations',
      plan: 'Plan',
    };
    return labels[step as keyof typeof labels] || step;
  };

  const handleInputChange = (field: string, value: any) => {
    setOnboardingFormData((prevData) => ({
      ...prevData,
      [field]: value,
    }));
  }

  const handleBack = () => {
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(stepOrder[currentIndex - 1]);
    }
  }

  const handleNextStep = async (step: Step) => {
    try {
      setAccountDataLoading(true);
      let payload: any = {
        organization_name: onboardingFormData.organization_name,
        country: onboardingFormData.country,
        domain: verifiedEmail?.split('@')[1] || '',
        email: verifiedEmail,
        firstName: onboardingFormData.firstName,
        lastName: onboardingFormData.lastName,
      };

      if (companyLogoFile) {
        payload.logo = companyLogoFile;
      }
      const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/organization`, {
        method: "POST",
        body: payload ? JSON.stringify(payload) : null,
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (res?.ok) {
        const responseData = await res.json();
        const organizationId = responseData.organization.id;

        const currentUrl = new URL(window.location.href);
        const currentSearchParams = new URLSearchParams(currentUrl.search);

        // Append or update the organization ID in query parameters
        currentSearchParams.set('organizationId', encodeURIComponent(organizationId.toString()));

        // Update the URL with the new query parameters
        router.replace(`?${currentSearchParams.toString()}`);
        setAccountDataLoading(false);
        const currentIndex = stepOrder.indexOf(step);
        if (currentIndex < stepOrder.length - 1) {
          setCurrentStep(stepOrder[currentIndex + 1]);
        }
      }
    } catch (error) {
      setAccountDataLoading(false);
      console.error("Error in handleNextStep:", error);
      toast.push({ message: "An error occurred. Please try again.", type: "error" });
    }
  }

  const getOrgDetails = async (orgId: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/organization?org_id=${(orgId)}`, {
        method: "GET",
      });
      if (res?.ok) {
        const data = await res.json();
        console.log('data', data)
        setCurrentStep(data?.current_step?.toLowerCase() || 'account');
        setOnboardingFormData((prev: any) => ({
          ...prev,
          organization_name: data.organization_name || '',
          country: data.country || '',
          firstName: data.first_name || '',
          lastName: data.last_name || '',
        }));
        setVerifiedEmail(data.email);
        setCompanyLogoFile(data.logo_url || null);
      }
    } catch (error) {
      console.error("Error fetching organization details:", error);
    }
  }

  useEffect(() => {
    const countries = countryList.getData().map((country: any) => ({
      value: country.code,
      label: country.name,
      flagCode: country.code.toLowerCase(),
    }));
    setCountryOptions(countries);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    const query = searchParams.get("query");
    const verifyQuery = searchParams.get("verifyQuery");
    let orgId = searchParams.get("organizationId");
    if (orgId) {
      orgId = decodeURIComponent(orgId);
      getOrgDetails(orgId);
    }
    if (verifyQuery) {
      const parsedQuery = JSON.parse(decodeURIComponent(verifyQuery));
      if (parsedQuery.is_verified == true) {
        setVerifiedEmail(parsedQuery.email);
        return;
      }
    }
    if (!query && !isSignedIn) {
      router.replace("/signup");
      return;
    }
    if (query) {
      const email = searchParams.get("email");
      if (!email) {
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
            router.replace("/onboarding?verifyQuery=" + encodeURIComponent(JSON.stringify({ is_verified: true, email: email })));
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
    <div className="min-h-[calc(100vh-34px)] bg-white m-4 p-4 rounded-2xl shadow-[0_12.52px_10.02px_0px_#00000009,0_100px_80px_0px_#00000012]">
      {/* Your existing UI */}
      <div className="">
        <button onClick={handleSignOut}>Sign out</button>
        <div className="flex justify-between">
          <div>
            <img
              src="/assets/login/sole-practice-logo.svg"
              alt="Sole Practice Logo"
            />
          </div>
          {/* Step Indicator */}
          <div className="flex gap-3 justify-center mr-[4rem]">
            {stepOrder.map((step, idx) => (
              <div
                key={step}
                className={`flex gap-2 items-center ${currentStep === step
                  ? "font-semibold text-black"
                  : "text-gray-400"
                  }`}
              >
                <div
                  className={`w-[20px] h-[20px] rounded-full border-2 flex items-center justify-center text-[12px] ${currentStep == step
                    ? "border-blue-600 bg-blue-600 text-white"
                    : isCompletedStep(step)
                      ? "border-[#38C793] bg-[#38C793] text-white"
                      : "border-gray-300"
                    }`}
                >
                  {idx + 1}
                </div>
                <div className="">
                  <span>{getStepLabel(step)}</span>
                </div>
                {idx < stepOrder.length - 1 && (
                  <div className="ml-2">
                    <ChevronRight className="text-gray-300" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div>
            <Button
              className={`flex items-center gap-1 ${currentStep === "account" ? "opacity-0 cursor-default" : ""}`}
              variant="secondary"
              onClick={handleBack}
            >
              <ArrowLeft />
              Back
            </Button>
          </div>
        </div>

        {/* Render current step form */}
        <div className="mx-auto max-w-[35rem]">
          {currentStep === "account" && (
            <AccountStep
              verifiedEmail={verifiedEmail}
              onNext={() => handleNextStep('account')}
              countryOptions={countryOptions}
              onboardingFormData={onboardingFormData}
              handleInputChange={handleInputChange}
              companyLogoFile={companyLogoFile}
              setCompanyLogoFile={setCompanyLogoFile}
              accountDataLoading={accountDataLoading}
            />
          )}
        </div>
        {/* {currentStep === "industry" && <IndustryStep onNext={() => setCurrentStep("team-size")} />}
        {currentStep === "team-size" && <TeamSizeStep onNext={() => setCurrentStep("integrations")} />}
        {currentStep === "integrations" && <IntegrationsStep onNext={() => setCurrentStep("plan")} />}
        {currentStep === "plan" && <PlanStep onComplete={() => router.push("/dashboard")} />} */}
      </div>
    </div>
  );
}
