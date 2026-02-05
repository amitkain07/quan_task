"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTrigger, Spinner, useToast } from "@spmfrontend/ui-components";
import AccountStep from "./AccountStep";
import { ArrowLeft, Check, ChevronRight, Dot } from "lucide-react";
import countryList from 'country-list';
import IndustryStep from "./IndustryStep";
import TeamSizeStep from "./TeamSizeStep";
import IntegrationStep from "./IntegrationStep";
import PlanStep from "./PlanStep";
import { DialogTitle } from "@radix-ui/react-dialog";
import Cookies from 'js-cookie';
import { useAuthStore } from "@/app/store";

type Step = "account" | "industry" | "teamsize" | "integrations" | "plan" | "invitemembers";

const stepOrder: Step[] = [
  "account",
  "industry",
  "teamsize",
  "integrations",
  "plan"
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

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 py-12 px-4">Loading onboarding...</div>}>
      <OnboardingContent />
    </Suspense>
  );
}

function OnboardingContent() {
  const setOrgId = useAuthStore((s: any) => s.setOrgId);
  const searchParams = useSearchParams();
  const router: any = useRouter();
  const { setActive } = useClerk();

  const [currentStep, setCurrentStep] = useState<Step>("account");
  const [currentOrgId, setCurrentOrgId] = useState<any>(null);
  const [planList, setPlanList] = useState<any>([]);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [showIntConfirmModal, setShowIntConfirmModal] = useState<any>(false);
  const [freeTrialLoading, setFreeTrialLoading] = useState<any>({});
  const [showFreeTrialModal, setShowFreeTrialModal] = useState(false);
  const [currentIntType, setCurrentIntType] = useState<any>(null);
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
  const [paymentMethod, setPaymentMethod] = useState('stripe');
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
  const [integrationsLoading, setIntegrationsLoading] = useState(false);
  const [planPurchaseLoading, setPlanPurchaseLoading] = useState(false);
  const [showConfirmPayModal, setShowConfirmPayModal] = useState(false);
  const [showInviteMemberPage, setShowInviteMemberPage] = useState(false);
  const [companyLogoFile, setCompanyLogoFile] = useState<string | null>(null);
  const [inviteMemberIds, setInviteMemberIds] = useState<any>(['']);
  const [inviteMemberErrors, setInviteMemberErrors] = useState<any>([]);
  const [inviteMemberLoading, setInviteMemberLoading] = useState(false);
  const [countryOptions, setCountryOptions] = useState<{ value: string; label: string, flagCode: string }[]>([]);
  let toast = useToast();
  const { isLoaded, isSignedIn, user } = useUser();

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

  const connectXero = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_INTREGATION_BASE_URL}/integrations/xero/connect?orgId=${currentOrgId || searchParams.get("organizationId")}`;
  }

  const connectHubspot = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_INTREGATION_BASE_URL}/integrations/hubspot/connect?orgId=${currentOrgId || searchParams.get("organizationId")}`;
  }

  const handleNextStep = async (step: Step) => {
    try {
      if (step === 'account') {
        let isValidData = validateOnboardingFormData();
        if (!isValidData) {
          return;
        }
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

          currentSearchParams.set('organizationId', encodeURIComponent(organizationId.toString()));

          router.replace(`?${currentSearchParams.toString()}`);
          setAccountDataLoading(false);
          const currentIndex = stepOrder.indexOf(step);
          if (currentIndex < stepOrder.length - 1) {
            setCurrentStep(stepOrder[currentIndex + 1]);
          }
        } else {
          setAccountDataLoading(false);
          toast.push({ message: "Error in creating organization", type: "error" });
        }
      } else if (step === 'industry') {
        if (!orgIndustryType) {
          toast.push({ message: "Please select an industry to continue.", type: "error" });
          return;
        }
        setIndustryLoading(true);
        
        let payload: any = {
          industry: orgIndustryType,
          current_step: 'INDUSTRY',
          org_id: currentOrgId || searchParams.get("organizationId")
        }
        const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/organization`, {
          method: "PUT",
          body: payload ? JSON.stringify(payload) : null,
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (res?.ok) {
          setIndustryLoading(false);
          const currentIndex = stepOrder.indexOf(step);
          if (currentIndex < stepOrder.length - 1) {
            setCurrentStep(stepOrder[currentIndex + 1]);
          }
        } else {
          setIndustryLoading(false);
          toast.push({ message: "Error in updating industryj", type: "error" });
        }
      } else if (step === 'teamsize') {
        setTeamSizeLoading(true);
        let payload: any = {
          team_size: orgTeamSize,
          current_step: 'TEAMSIZE',
          org_id: currentOrgId || searchParams.get("organizationId")
        }
        const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/organization`, {
          method: "PUT",
          body: payload ? JSON.stringify(payload) : null,
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (res?.ok) {
          setTeamSizeLoading(false);
          const currentIndex = stepOrder.indexOf(step);
          if (currentIndex < stepOrder.length - 1) {
            setCurrentStep(stepOrder[currentIndex + 1]);
          }
        } else {
          setTeamSizeLoading(false);
          toast.push({ message: "Error in updating team size", type: "error" });
        }
      } else if (step === 'integrations') {
        setIntegrationsLoading(true);
        let payload: any = {
          current_step: 'INTEGRATIONS',
          org_id: currentOrgId
        }
        const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/organization`, {
          method: "PUT",
          body: payload ? JSON.stringify(payload) : null,
          headers: {
            "Content-Type": "application/json",
          },
        });
        const body = await res.json().catch(() => ({}));
        if (body?.success) {
          setShowIntConfirmModal(false);
          const currentIndex = stepOrder.indexOf(step);
          if (currentIndex < stepOrder.length - 1) {
            setCurrentStep(stepOrder[currentIndex + 1]);
          }
        } else {
          setIntegrationsLoading(false);
          toast.push({ message: "Error in updating integrations", type: "error" });
        }
      }
    } catch (error: any) {
      setAccountDataLoading(false);
      setIndustryLoading(false);
      setTeamSizeLoading(false);
      setIntegrationsLoading(false);
      console.error("Error in handleNextStep:", error);
      toast.push({ message: error.response.message || "An error occurred. Please try again.", type: "error" });
    }
  }

  const getOrgDetails = async (orgId: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/organization?org_id=${(orgId)}`, {
        method: "GET",
      });
      if (res?.ok) {
        const data = await res.json();
        setCurrentStep(data?.current_step?.toLowerCase() || 'account');
        if (data?.current_step?.toLowerCase() === 'invitemembers') {
          let verifyQuery: any = searchParams.get('verifyQuery');
          verifyQuery = JSON.parse((verifyQuery));
          if (verifyQuery?.redirected_from == 'billing') {
            setShowConfirmPayModal(true);
          } else {
            setShowInviteMemberPage(true);
          }
          setCurrentStep('plan');
        }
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

  const handlePayment = async(planData: any, isYearlyPlan: boolean) => {
    try {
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
      setPlanPurchaseLoading(true);
      let payload = {
        plan_id: planData.id,
        org_id: currentOrgId || searchParams.get("organizationId"),
        is_yearly: isYearlyPlan,
        is_trial: false,
        final_amount: isYearlyPlan ? parseFloat(planData.amount_yearly) : parseFloat(planData.amount_monthly)
      }
      let res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/billing/stripe/checkout/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      let body = await res.json().catch(() => ({}));
      if (body.success) {
        window.location.href = body.url;
        setPlanPurchaseLoading(false);
        setShowConfirmPayModal(true);
      } else {
        setPlanPurchaseLoading(false);
        toast.push({ message: body.message, type: "error" });
      }
    } catch (error) {
      setPlanPurchaseLoading(false);
      console.error("Error in plan payment:", error);
    }
  }

  const handleRedirect = async() => {
    let payload: any = {
      industry: orgIndustryType,
      current_step: 'INVITEMEMBERS',
      org_id: currentOrgId || searchParams.get("organizationId")
    }
    const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/organization`, {
      method: "PUT",
      body: payload ? JSON.stringify(payload) : null,
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) {
      return
    }
    getUserAuthenticated();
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
    let currentErrors = [...inviteMemberErrors];
    currentErrors[index] = { showError: false, message: '' };
    setInviteMemberErrors(currentErrors);
    const updatedInviteMemberIds = [...inviteMemberIds];
    updatedInviteMemberIds[index] = value;
    setInviteMemberIds(updatedInviteMemberIds);
  }

  const validateMails = () => {
    let isValid = true;
    let errors = [...inviteMemberErrors];
    for (let i = 0; i < inviteMemberIds.length; i++) {
      if (inviteMemberIds[i] === '') {
        errors[i] = { showError: true, message: 'Email is required' };
        isValid = false;
      } else {
        errors[i] = { showError: false, message: '' };
      }
    }
    setInviteMemberErrors(errors);
    return isValid
  }

  const handleInviteMembers = async () => {
   try {
    let isValidMails = validateMails()
    if (!isValidMails) {
      return;
    }
    setInviteMemberLoading(true);
    let payload = {
      org_id: currentOrgId,
      users: inviteMemberIds,
      skip: false
    }
    let res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/invite/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
    let body = await res.json().catch(() => ({}));
    if (body.success) {
      toast.push({ message: body.message, type: "success" });
      getUserAuthenticated();
    } else {
      setInviteMemberLoading(false);
    }
   } catch (error: any) {
    setInviteMemberLoading(false);
    console.error('error in invite members', error);
    toast.push({ message: error.message || "Unexpected error. Please try again later.", type: "error" });
   }
  }

  const skipInvite = async () => {
    try {
      let payload = {
        org_id: currentOrgId,
        users: [],
        skip: true
      }
      let res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/invite/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      let body = await res.json().catch(() => ({}));
      if (body.success) {
        getUserAuthenticated();
      }
    } catch (error) {
      console.error('error in skip invite', error);
    }
  }

  const getUserAuthenticated = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: verifiedEmail }),
          credentials: "include",
        }
      );

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setInviteMemberLoading(false);
        toast.push({
          message: body?.message || "Login failed",
          type: "error",
        });
        return;
      }
      Cookies.set("__org_session", body.data.token);
      Cookies.set("orgId", body.data.org_id);
      await getUserData(body.data.token);
      setOrgId(body.data.org_id);
      router.push('proposal/list');
      setShowConfirmPayModal(false);
      setInviteMemberLoading(false);
    } catch (error) {
      console.error('error in get user authenticated', error);
    }
  }

  const getUserData = async (token: any) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/profile`,
        {
          method: "GET",
          headers: { "Authorization": `Bearer ${token}` }
        }
      ).then((res) => res.json());
      if(res.success && res.data) {
        Cookies.set("currentUser", JSON.stringify(res.data));
      }
    } catch (error) {
      console.error(error);
      toast.push({ message: "Unexpected error. Please try again later.", type: "error" });
    }
  }

  const startFreeTrial = async (planData: any, isYearlyPlan: boolean) => {
    try {
      setFreeTrialLoading((prev: any) => {
        return {
          ...prev,
          [planData.id]: true
        }
      });
      let payload = {
        plan_id: planData.id,
        org_id: currentOrgId || searchParams.get("organizationId"),
        is_yearly: isYearlyPlan,
        is_trial: true,
        final_amount: isYearlyPlan ? parseFloat(planData.amount_yearly) : parseFloat(planData.amount_monthly)
      }
      let res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/billing/stripe/checkout/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      if (!res.ok) {
        setFreeTrialLoading((prev: any) => {
          return {
            ...prev,
            [planData.id]: false
          }
        });
        toast.push({ message: "Plan purchase failed", type: "error" });
        return
      }
      let body = await res.json().catch(() => ({}));
      if (body.success) {
        toast.push({ message: body.message, type: "success" });
        setFreeTrialLoading((prev: any) => {
          return {
            ...prev,
            [planData.id]: false
          }
        });
        setShowFreeTrialModal(true);
      }
      setFreeTrialLoading((prev: any) => {
          return {
            ...prev,
            [planData.id]: false
          }
        });
    } catch (error) {
      setFreeTrialLoading((prev: any) => {
          return {
            ...prev,
            [planData.id]: false
          }
        });
      console.error('error in start free trial', error)
      toast.push({ message: "Unexpected error. Please try again later.", type: "error" });
    }
  }

  const startWithFreeTrial = async () => {
    let payload: any = {
      current_step: 'PLAN',
      org_id: currentOrgId || searchParams.get("organizationId")
    }
    const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/organization`, {
      method: "PUT",
      body: payload ? JSON.stringify(payload) : null,
      headers: {
        "Content-Type": "application/json",
      },
    });
    let body = await res.json().catch(() => ({}));
    if (body.success) {
      getUserAuthenticated();
    }
  }

  const getPlanList = async() => {
    try {
      let res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/billing/plans`, {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      })
      if (!res.ok) {
        return
      }
      let body = await res.json().catch(() => ({}));
      setPlanList(body);
    } catch (error) {
      
    }
  }

  useEffect(() => {
    const countries = countryList.getData().map((country: any) => ({
      value: country.code,
      label: country.name,
      flagCode: country.code.toLowerCase(),
    })).sort((a: any, b: any) => {
    if (a.value === "AU") return -1;
    if (b.value === "AU") return 1;
    return a.label.localeCompare(b.label);
  });
    setCountryOptions(countries);
    getPlanList();
  }, []);

  useEffect(() => {
    let integrationDone: any = searchParams.get("integration_query") || "{}";
    integrationDone = JSON.parse(integrationDone);
    if (integrationDone?.success && currentStep == 'integrations') {
      setShowIntConfirmModal(true);
      setCurrentIntType(integrationDone.type);
    }
    let orgId = searchParams.get("organizationId");
    if (orgId) {
      orgId = decodeURIComponent(orgId);
      setCurrentOrgId(orgId);
    }
  }, [router, currentStep]);

  useEffect(() => {
    if (!isLoaded) return;
    const query = searchParams.get("query");
    const verifyQuery = searchParams.get("verifyQuery");
    let orgId = searchParams.get("organizationId");
    if (orgId) {
      orgId = decodeURIComponent(orgId);
      setCurrentOrgId(orgId);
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
  }, [isLoaded, isSignedIn, user]);

  return (
    <div className="relative min-h-[calc(100vh-34px)] bg-white m-4 rounded-2xl shadow-[0_12.52px_10.02px_0px_#00000009,0_100px_80px_0px_#00000012]">
      <Dialog open={showConfirmPayModal} onOpenChange={setShowConfirmPayModal}>
        <DialogContent isClosable={false}>
          <DialogHeader>
            <DialogTitle></DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center">
            <div className="bg-[#EFFAF6] rounded-[10px] p-[8px] mb-4">
              <span className="rounded-[50%] bg-[#38C793]">
                <Check className="bg-[#38C793] text-[#fff] rounded-[50%] p-[2px]" size={14} />
              </span>
            </div>
            <span className="text-[#0A0D14] font-[500]">Payment Successful!</span>
            <span className="text-[12px] text-[#525866]">Your payment has been processed successfully.</span>
          </div>
          <DialogDescription>
          </DialogDescription>
          <DialogFooter>
            <DialogTrigger asChild>
              <Button className="flex w-full bg-white text-black border border-[#E2E4E9] rounded-[8px] hover:bg-white" onClick={() => handleRedirect()}>Go to dashboard</Button>
            </DialogTrigger>
            <DialogTrigger asChild>
              <Button className="flex w-full bg-[#4646E6] hover:bg-[#4646E6] rounded-[8px]" onClick={() => showInviteMember()}>Invite team members</Button>
            </DialogTrigger>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={showIntConfirmModal} onOpenChange={setShowIntConfirmModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle></DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center">
            <div className="bg-[#EFFAF6] rounded-[10px] p-[8px] mb-4">
              <span className="rounded-[50%] bg-[#38C793]">
                <Check className="bg-[#38C793] text-[#fff] rounded-[50%] p-[2px]" size={14} />
              </span>
            </div>
            <span className="text-[#0A0D14] font-[500]">{`${currentIntType} Successfully Connected`}</span>
            <span className="text-[12px] text-[#525866]">{`Your ${currentIntType} account has been successfully linked to Sole Practice.`}</span>
          </div>
          <DialogDescription>
          </DialogDescription>
          <DialogFooter>
            <DialogTrigger asChild>
              <Button disabled={integrationsLoading} className="flex justify-center items-center w-full bg-[#4646E6] hover:bg-[#3f3fd1] active:scale-[0.98] rounded-[10px]" onClick={() => handleNextStep('integrations')}>
                {integrationsLoading && <Spinner />}
                Continue
              </Button>
            </DialogTrigger>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Your existing UI */}
      <div style={{ backgroundImage: "url('assets/login/bg-watermark.svg')" }} className="min-h-[calc(92vh-34px)] p-4 bg-no-repeat bg-top">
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
              className={`flex items-center gap-1 group hover:scale-[1.02] border hover:border-[#3f3fd1] hover:text-[#3f3fd1] ${currentStep === "account" ? "opacity-0 cursor-default" : ""}`}
              variant="secondary"
              onClick={handleBack}
            >
              <ArrowLeft className="transform transition-transform duration-200 group-hover:-translate-x-1" />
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
          {currentStep === 'teamsize' && (
            <TeamSizeStep 
                onNext={() => handleNextStep('teamsize')}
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
              connectXero={connectXero}
              connectHubspot={connectHubspot}
            />
          )}
          {(currentStep === "plan" || currentStep === "invitemembers") && (
            <PlanStep
              currentStep={currentStep}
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
              planList={planList}
              handlePayment={handlePayment}
              showInviteMember={showInviteMember}
              showInviteMemberPage={showInviteMemberPage}
              inviteMemberIds={inviteMemberIds}
              inviteMemberErrors={inviteMemberErrors}
              handleInviteMemberChange={handleInviteMemberChange}
              handleAddNewMember={handleAddNewMember}
              removeMemberId={removeMemberId}
              handleInviteMembers={handleInviteMembers}
              skipInvite={skipInvite}
              inviteMemberLoading={inviteMemberLoading}
              showFreeTrialModal={showFreeTrialModal}
              setShowFreeTrialModal={setShowFreeTrialModal}
              startFreeTrial={startFreeTrial}
              freeTrialLoading={freeTrialLoading}
              planPurchaseLoading={planPurchaseLoading}
              startWithFreeTrial={startWithFreeTrial}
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
