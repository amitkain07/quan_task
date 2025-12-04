"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { Button, useToast } from "../../../../../../libs/ui-components/src";
import AccountStep from "./AccountStep";
import { ArrowLeft, ChevronRight, Dot } from "lucide-react";
import countryList from 'country-list';
import IndustryStep from "./IndustryStep";
import TeamSizeStep from "./TeamSizeStep";
import IntegrationStep from "./IntegrationStep";
import PlanStep from "./PlanStep";

type Step = "account" | "industry" | "team-size" | "integrations" | "plan";

const stepOrder: Step[] = [
  "account",
  "industry",
  "team-size",
  "integrations",
  "plan",
];

const industryTypes : string[] = [
    'Accounting',
    'Consulting',
    'Construction',
    'Education',
    'Finance',
    'Healthcare',
    'Hospitality',
    'Legal',
    'Manufacturing',
    'Marketing',
    'Real estate',
    'Technology',
    'Transportation',
    'Utilities',
    'Other'
]

const teamSizeOptions : string[] = [
    'Just Me',
    '2-10',
    '11-25',
    '26-50',
    '51-250',
    '251-500',
    '500+'
]

const monthPlanList: {name: string, price: any, key_features: string[]}[]  = [
  {name: 'Start', price: '39', key_features: ['1-5 Number of staff', '10 KYB per month', '30 e-sign docs', 'Core CRM + Onboarding']},
  {name: 'Run', price: '69', key_features: ['6-15 Number of staff', '30 KYB per month', '100 e-sign docs', 'Workflow automation']},
  {name: 'Scale-30', price: '89', key_features: ['9-25 Number of staff', '50 KYB per month', '140 e-sign docs', 'Compliance integration']},
  {name: 'Scale-50', price: '99', key_features: ['14-35 Number of staff', '80 KYB per month', '200 e-sign docs', 'Compliance integration']},
]

const yearlyPlanList: {name: string, price: any, key_features: string[]}[]  = [
  {name: 'Start', price: '400', key_features: ['1-10 Number of staff', '130 KYB per month', '410 e-sign docs', 'Core CRM + Onboarding']},
  {name: 'Run', price: '690', key_features: ['11-20 Number of staff', '380 KYB per month', '1250 e-sign docs', 'Workflow automation']},
  {name: 'Scale-30', price: '890', key_features: ['21-30 Number of staff', '420 KYB per month', '2050 e-sign docs', 'Compliance integration']},
  {name: 'Scale-50', price: '999', key_features: ['31-40 Number of staff', '620 KYB per month', '2450 e-sign docs', 'Compliance integration']},
]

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
  const { setActive } = useClerk();

  const [currentStep, setCurrentStep] = useState<Step>("account");
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [onboardingFormData, setOnboardingFormData] = useState<Record<string, any>>({
    firstName: "",
    lastName: "",
    email: "",
    country: "",
    organization_name: "",
  });
  const [onboardingErrors, setOnboardingErrors] = useState<any>({
    firstName: { showError: false, message: "" },
    lastName: { showError: false, message: "" },
    email: { showError: false, message: "" },
    country: { showError: false, message: "" }
  });
  const [billingData, setBillingData] = useState<Record<string, any>>({
    taxNumber: "",
    address: "",
    city: "",
    state: "",
    postcode: "",
  })
  const [billingDataError, setBillingDataError] = useState<any>({
    address: { showError: false, message: "" },
    city: { showError: false, message: "" },
    state: { showError: false, message: "" },
    postcode: { showError: false, message: "" },
  })
  const [companyLogoError, setCompanyLogoError] = useState<any>({
    showError: false,
    message: ""
  });
  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const [cardData, setCardData] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
    nameOnCard: "",
  });
  const [cardDataError, setCardDataError] = useState<any>({
    cardNumber: { showError: false, message: "" },
    expiry: { showError: false, message: "" },
    cvv: { showError: false, message: "" },
    nameOnCard: { showError: false, message: "" },
  })
  const [orgIndustryType, setOrgIndustryType] = useState<string | null>(null);
  const [orgTeamSize, setOrgTeamSize] = useState<string | null>('Just Me');
  const [accountDataLoading, setAccountDataLoading] = useState(false);
  const [industryLoading, setIndustryLoading] = useState(false);
  const [teamSizeLoading, setTeamSizeLoading] = useState(false);
  const [showConfirmPayModal, setShowConfirmPayModal] = useState(false);
  const [showInviteMemberPage, setShowInviteMemberPage] = useState(false);
  const [companyLogoFile, setCompanyLogoFile] = useState<string | null>(null);
  const [inviteMemberIds, setInviteMemberIds] = useState<any>(['']);
  const [countryOptions, setCountryOptions] = useState<{ value: string; label: string, flagCode: string }[]>([]);
  let toast = useToast();
  const { isLoaded, isSignedIn, user } = useUser();

  // const handleSignOut = async () => {
  //   await signOut();
  //   router.replace("/signup");
  // };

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
    setOnboardingErrors((prevErrors: any) => ({
      ...prevErrors,
      [field]: { showError: value === '' ? true : false, message: value === '' ? prevErrors[field].message : "" },
    }))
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

  const handleIndustryTypeChange = (industryType: string) => {
    if (industryType === orgIndustryType) {
      setOrgIndustryType(null);
    } else {
        setOrgIndustryType(industryType);
    }
  }

  const handleTeamSizeChange = (teamSize: string) => {
    setOrgTeamSize(teamSize);
  }

  const validateOnboardingFormData = () => {
    let isValid = true;
    let allErrors = { ...onboardingErrors };
    if (onboardingFormData?.firstName === '') {
      allErrors.firstName = { showError: true, message: 'First name is required' };
      isValid = false;
    }
    if (onboardingFormData?.lastName === '') {
      allErrors.lastName = { showError: true, message: 'Last name is required' };
      isValid = false;
    }
    if (verifiedEmail === '') {
      allErrors.email = { showError: true, message: 'Email is required' };
      isValid = false;
    }
    if (onboardingFormData?.country === '') {
      allErrors.country = { showError: true, message: 'Country is required' };
      isValid = false;
    }
    setOnboardingErrors(allErrors);
    return isValid;
  }

  const skipStep = () => {
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex < stepOrder.length - 1) {
      setCurrentStep(stepOrder[currentIndex + 1]);
    }
  }

  const handleNextStep = async (step: Step) => {
    try {
      if (step === 'account') {
        let isValidData = validateOnboardingFormData();
        if (!isValidData) {
          return;
        }
        // setAccountDataLoading(true);
        // let payload: any = {
        //   organization_name: onboardingFormData.organization_name,
        //   country: onboardingFormData.country,
        //   domain: verifiedEmail?.split('@')[1] || '',
        //   email: verifiedEmail,
        //   firstName: onboardingFormData.firstName,
        //   lastName: onboardingFormData.lastName,
        // };

        // if (companyLogoFile) {
        //   payload.logo = companyLogoFile;
        // }
        // const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/organization`, {
        //   method: "POST",
        //   body: payload ? JSON.stringify(payload) : null,
        //   headers: {
        //     "Content-Type": "application/json",
        //   },
        // });

        // if (res?.ok) {
        //   const responseData = await res.json();
        //   const organizationId = responseData.organization.id;

        //   const currentUrl = new URL(window.location.href);
        //   const currentSearchParams = new URLSearchParams(currentUrl.search);

        //   // Append or update the organization ID in query parameters
        //   currentSearchParams.set('organizationId', encodeURIComponent(organizationId.toString()));

        //   // Update the URL with the new query parameters
        //   router.replace(`?${currentSearchParams.toString()}`);
        //   setAccountDataLoading(false);
        // }
      } else if (step === 'industry') {
        if (!orgIndustryType) {
          toast.push({ message: "Please select an industry to continue.", type: "error" });
          return;
        }
        setIndustryLoading(true);
      } else if (step === 'team-size') {
        setTeamSizeLoading(true);
      }
      const currentIndex = stepOrder.indexOf(step);
      if (currentIndex < stepOrder.length - 1) {
        setCurrentStep(stepOrder[currentIndex + 1]);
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

  const validateBillingData = () => {
    let isValid = true;
    let allErrors = { ...billingDataError };
    if (billingData?.address === '') {
      allErrors.address = { showError: true, message: 'Address is required' };
      isValid = false;
    }
    if (billingData?.city === '') {
      allErrors.city = { showError: true, message: 'City is required' };
      isValid = false;
    }
    if (billingData?.state === '') {
      allErrors.state = { showError: true, message: 'State is required' };
      isValid = false;
    }
    if (billingData?.postcode === '') {
      allErrors.postcode = { showError: true, message: 'Postal code is required' };
      isValid = false;
    }
    setBillingDataError(allErrors);
    return isValid;
  }

  const validateCardData = () => {
    let isValid = true;
    let allErrors = { ...cardDataError };
    if (cardData?.cardNumber === '') {
      allErrors.cardNumber = { showError: true, message: 'Card number is required' };
      isValid = false;
    }
    if (cardData?.expiry === '') {
      allErrors.expiry = { showError: true, message: 'Expiration Date is required' };
      isValid = false;
    }
    if (cardData?.cvv === '') {
      allErrors.cvv = { showError: true, message: 'CVV is required' };
      isValid = false;
    }
    if (cardData?.nameOnCard === '') {
      allErrors.nameOnCard = { showError: true, message: 'Name on card is required' };
      isValid = false;
    }
    setCardDataError(allErrors);
    return isValid
  }

  const handlePayment = () => {
    let isValidData = validateBillingData()
    if (!isValidData) {
      return;
    }
    if (paymentMethod == 'credit-card') {
      let isValidCardData = validateCardData();
      if (!isValidCardData) {
        return;
      }

    }
    setShowConfirmPayModal(true);
  }

  const handleRedirect = () => {
    setShowConfirmPayModal(false);
    router.push('/dashboard');
  }

  const showInviteMember = () => {
    setShowInviteMemberPage(true);
  }

  const handleAddNewMember = () => {
    let currentInviteMemberIds = [...inviteMemberIds];
    currentInviteMemberIds.push('');
    setInviteMemberIds(currentInviteMemberIds);
  }

  const removeMemberId = (index: any) => {
    let currentInviteMemberIds = [...inviteMemberIds];
    currentInviteMemberIds.splice(index, 1);
    setInviteMemberIds(currentInviteMemberIds);
  }

  const handleInviteMemberChange = (value: any, index: any) => {
    const updatedInviteMemberIds = [...inviteMemberIds];
    updatedInviteMemberIds[index] = value;
    setInviteMemberIds(updatedInviteMemberIds);
  }

  const handleInviteMembers = () => {
    setShowInviteMemberPage(false);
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
              body: JSON.stringify({ email: email?.trim(), token: query }),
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
      fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/signup`, {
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
    <div className="relative min-h-[calc(100vh-34px)] bg-white m-4 rounded-2xl shadow-[0_12.52px_10.02px_0px_#00000009,0_100px_80px_0px_#00000012]">
      {/* Your existing UI */}
      <div className="min-h-[calc(92vh-34px)] p-4">
        {/* <button onClick={handleSignOut}>Sign out</button> */}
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
                  className={`w-[20px] h-[20px] rounded-full border-2 flex items-center justify-center text-[10px] ${currentStep == step
                    ? "border-blue-600 bg-blue-600 text-white"
                    : isCompletedStep(step)
                      ? "border-[#38C793] bg-[#38C793] text-white"
                      : "border-gray-300"
                    }`}
                >
                  {idx + 1}
                </div>
                <div className="">
                  <span className="text-[12px]">{getStepLabel(step)}</span>
                </div>
                {idx < stepOrder.length - 1 && (
                  <div className="ml-2">
                    <ChevronRight size={18} className="text-gray-300" />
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
        <div className={`mx-auto ${currentStep == 'plan' ? 'max-w-[71rem]' : 'max-w-[41rem]'}`}>
          {currentStep === "account" && (
            <AccountStep
              verifiedEmail={verifiedEmail}
              onNext={() => handleNextStep('account')}
              countryOptions={countryOptions}
              onboardingFormData={onboardingFormData}
              onboardingErrors={onboardingErrors}
              handleInputChange={handleInputChange}
              companyLogoFile={companyLogoFile}
              setCompanyLogoFile={setCompanyLogoFile}
              accountDataLoading={accountDataLoading}
              companyLogoError={companyLogoError}
              setCompanyLogoError={setCompanyLogoError}
            />
          )}
          {currentStep === "industry" && (
            <IndustryStep
                onNext={() => handleNextStep('industry')}
                skipStep={() => skipStep()}
                orgIndustryType={orgIndustryType}
                handleIndustryTypeChange={handleIndustryTypeChange}
                industryTypes={industryTypes}
                industryLoading={industryLoading}
            />
          )}
          {currentStep === 'team-size' && (
            <TeamSizeStep 
                onNext={() => handleNextStep('team-size')}
                orgTeamSize={orgTeamSize}
                handleTeamSizeChange={handleTeamSizeChange}
                teamSizeOptions={teamSizeOptions}
                teamSizeLoading={teamSizeLoading}
            />
          )}
          {currentStep === "integrations" && (
            <IntegrationStep
              onNext={() => handleNextStep('integrations')}
              skipStep={skipStep}
            />
          )}
          {currentStep === "plan" && (
            <PlanStep
              onNext={() => handleNextStep('plan')}
              onboardingFormData={onboardingFormData}
              billingData={billingData}
              billingDataError={billingDataError}
              setBillingDataError={setBillingDataError}
              setBillingData={setBillingData}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              cardData={cardData}
              setCardData={setCardData}
              cardDataError={cardDataError}
              setCardDataError={setCardDataError}
              monthPlanList={monthPlanList}
              yearlyPlanList={yearlyPlanList}
              showConfirmPayModal={showConfirmPayModal}
              setShowConfirmPayModal={setShowConfirmPayModal}
              handlePayment={handlePayment}
              handleRedirect={handleRedirect}
              showInviteMember={showInviteMember}
              showInviteMemberPage={showInviteMemberPage}
              inviteMemberIds={inviteMemberIds}
              handleInviteMemberChange={handleInviteMemberChange}
              handleAddNewMember={handleAddNewMember}
              removeMemberId={removeMemberId}
              handleInviteMembers={handleInviteMembers}
            />
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-1 border-t border-t-[#E2E4E9] w-full h-[8vh] font-[300] text-[#4A505D] text-[12px]">
          <span>Sole Practice © 2025</span>
          <Dot />
          <span>Contact</span>
          <span className="mx-2">|</span>
          <span>Privacy</span>
          <span className="mx-2">|</span>
          <span>Terms</span>
      </div>
    </div>
  );
}
