import { useState } from "react";
import PlanList from "./PlanSelection/planList";
import { useToast } from "@spmfrontend/ui-components";
import PlanPurchase from "./PlanSelection/PlanPurchase";
import InviteMember from "./PlanSelection/InviteMember";

export default function PlanStep({
  currentStep,
  onNext,
  onboardingFormData,
  billingData,
  billingDataError,
  setBillingDataError,
  setBillingData,
  paymentMethod,
  setPaymentMethod,
  cardData,
  setCardData,
  cardDataError,
  setCardDataError,
  planList,
  handlePayment,
  showInviteMember,
  showInviteMemberPage,
  inviteMemberIds,
  inviteMemberErrors,
  handleInviteMemberChange,
  handleAddNewMember,
  removeMemberId,
  handleInviteMembers,
  skipInvite,
  inviteMemberLoading,
  showFreeTrialModal,
  setShowFreeTrialModal,
  startFreeTrial,
  freeTrialLoading,
  planPurchaseLoading,
  startWithFreeTrial
}: {
  currentStep: any;
  onNext: () => void;
  onboardingFormData: any
  billingData: any
  billingDataError: any
  setBillingDataError: any
  paymentMethod: any
  setPaymentMethod: any
  cardData: any
  setCardData: any
  cardDataError: any
  setCardDataError: any
  setBillingData: any
  planList: any
  handlePayment: any
  showInviteMember: any
  showInviteMemberPage: boolean
  inviteMemberIds: any
  inviteMemberErrors: any
  handleInviteMemberChange: any
  handleAddNewMember: any
  removeMemberId: any
  handleInviteMembers: any
  skipInvite: any
  inviteMemberLoading: any
  showFreeTrialModal: any
  setShowFreeTrialModal: any
  startFreeTrial: any
  freeTrialLoading: any
  planPurchaseLoading: any
  startWithFreeTrial: any
}) {
  const toast = useToast();
  const [isPanSelected, setIsPanSelected] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [isYearlyPlan, setIsYearlyPlan] = useState(false);

  const handlePlanSelect = () => {
    if (selectedPlan === null) {
      toast.push({ message: "Please select a plan", type: "error" });
      return;
    }
    if (selectedPlan?.name == 'Free') {
      setShowFreeTrialModal(true);
    } else {
      setIsPanSelected(true);
    }
  };

  const handleBillingDataInput = (value: any, name: any) => {
    setBillingDataError((prev: any) => ({
      ...prev,
      [name]: { showError: value === '' ? true : false, message: value === '' ? prev[name].message : "" },
    }))
    setBillingData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  }

  const handleCardInput = (value: any, name: string) => {
    const formatCardNumber = (value: string) => {
      return value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim();
    };
    if (name === "cardNumber") {
      setCardData((prev: any) => ({
        ...prev,
        [name]: formatCardNumber(value),
      }))
    } else if (name == 'expiry') {
      let val = value.replace(/\D/g, "");

      // Limit to max 4 digits (MMYY)
      if (val.length > 4) val = val.slice(0, 4);

      // Restrict month to 01-12
      if (val && val > 1) {
        let month = parseInt(val.slice(0, 2), 10);

        if (month > 12) {
          month = 12;
        } else if (month === 0) {
          month = 1;
        }

        val = month.toString().padStart(2, "0") + val.slice(2);
      }

      // Add slash after month if length > 2
      if (val.length > 2) val = val.slice(0, 2) + "/" + val.slice(2);
      setCardData((prev: any) => ({
        ...prev,
        [name]: val,
      }))
    } else if (name == 'cvv') {
      const val = value.replace(/\D/g, "");
      setCardData((prev: any) => ({
        ...prev,
        [name]: val,
      }))
    }
  }

  const handleChangePlan = () => {
    setIsPanSelected(false);
    setSelectedPlan(null);
    setIsYearlyPlan(false);
    setBillingData({
      taxNumber: "",
      address: "",
      city: "",
      state: "",
      postcode: "",
    });
    setBillingDataError({});
    setCardData({
      cardNumber: "",
      expiry: "",
      cvv: "",
      nameOnCard: "",
    });
    setCardDataError({});
  }

  return (!isPanSelected && !showInviteMemberPage) ? (
    <div className="max-h-[70vh] overflow-auto">
      <PlanList
        handlePlanSelect={handlePlanSelect}
        planList={planList}
        selectedPlan={selectedPlan}
        setSelectedPlan={setSelectedPlan}
        isYearlyPlan={isYearlyPlan}
        setIsYearlyPlan={setIsYearlyPlan}
        showFreeTrialModal={showFreeTrialModal}
        setShowFreeTrialModal={setShowFreeTrialModal}
        startFreeTrial={startFreeTrial}
        freeTrialLoading={freeTrialLoading}
        startWithFreeTrial={startWithFreeTrial}
      />
    </div>
  ) : (
    <div className="max-h-[80vh] overflow-auto">
      {!showInviteMemberPage ?
      <PlanPurchase
        handleChangePlan={handleChangePlan}
        onboardingFormData={onboardingFormData}
        billingData={billingData}
        billingDataError={billingDataError}
        handleBillingDataInput={handleBillingDataInput}
        selectedPlan={selectedPlan}
        isYearlyPlan={isYearlyPlan}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        handleCardInput={handleCardInput}
        cardData={cardData}
        cardDataError={cardDataError}
        handlePayment={handlePayment}
        showInviteMember={showInviteMember}
        planPurchaseLoading={planPurchaseLoading}
      />
      :
      <InviteMember
        inviteMemberIds={inviteMemberIds}
        inviteMemberErrors={inviteMemberErrors}
        handleInviteMemberChange={handleInviteMemberChange}
        handleAddNewMember={handleAddNewMember}
        removeMemberId={removeMemberId}
        handleInviteMembers={handleInviteMembers}
        skipInvite={skipInvite}
        inviteMemberLoading={inviteMemberLoading}
      />
      }
    </div>
  );
}
