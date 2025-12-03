import { useState } from "react";
import PlanList from "./PlanSelection/planList";
import { useToast } from "../../../../../../libs/ui-components/src/components/ui/ToastProvider";
import PlanPurchase from "./PlanSelection/PlanPurchase";

export default function PlanStep({
    onNext,
    monthPlanList,
    yearlyPlanList
} : {
    onNext: () => void;
    monthPlanList: any,
    yearlyPlanList: any
}) {
    const toast = useToast();
  const [isPanSelected, setIsPanSelected] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isYearlyPlan, setIsYearlyPlan] = useState(false);

  const handlePlanSelect = () => {
    if (selectedPlan === null) {
        toast.push({ message: "Please select a plan", type: "error" });
        return;
    }
    setIsPanSelected(true);
  };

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
        />
    </div>
  );
}
