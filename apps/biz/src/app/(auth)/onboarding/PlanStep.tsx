import { useState } from "react";
import PlanList from "./PlanSelection/planList";
import { useToast } from "../../../../../../libs/ui-components/src/components/ui/ToastProvider";
import PlanPurchase from "./PlanSelection/PlanPurchase";

export default function PlanStep({
  onNext,
  monthPlanList,
  yearlyPlanList
}: {
  onNext: () => void;
  monthPlanList: any,
  yearlyPlanList: any
}) {
  const toast = useToast();
  const [isPanSelected, setIsPanSelected] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isYearlyPlan, setIsYearlyPlan] = useState(false);
  const [cardData, setCardData] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('credit-card');

  const handlePlanSelect = () => {
    if (selectedPlan === null) {
      toast.push({ message: "Please select a plan", type: "error" });
      return;
    }
    setIsPanSelected(true);
  };

  const handleCardInput = (value: string, name: string) => {
    const formatCardNumber = (value: string) => {
      return value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim();
    };
    if (name === "cardNumber") {
      setCardData((prev) => ({
        ...prev,
        [name]: formatCardNumber(value),
      }))
    } else if (name == 'expiry') {
      let val = value.replace(/\D/g, "");

      // Limit to max 4 digits (MMYY)
      if (val.length > 4) val = val.slice(0, 4);

      // Restrict month to 01-12
      if (val.length >= 1) {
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
      setCardData((prev) => ({
        ...prev,
        [name]: val,
      }))
    } else if (name == 'cvv') {
      const val = value.replace(/\D/g, "");
      setCardData((prev) => ({
        ...prev,
        [name]: val,
      }))
    }
  }

  return !isPanSelected ? (
    <div>
      <PlanList
        handlePlanSelect={handlePlanSelect}
        monthPlanList={monthPlanList}
        yearlyPlanList={yearlyPlanList}
        selectedPlan={selectedPlan}
        setSelectedPlan={setSelectedPlan}
        isYearlyPlan={isYearlyPlan}
        setIsYearlyPlan={setIsYearlyPlan}
      />
    </div>
  ) : (
    <div className="max-h-[80vh] overflow-auto">
      <PlanPurchase
        selectedPlan={selectedPlan}
        isYearlyPlan={isYearlyPlan}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        handleCardInput={handleCardInput}
        cardData={cardData}
      />
    </div>
  );
}
