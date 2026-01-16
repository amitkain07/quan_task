"use client";

import { useState } from 'react'
import { useToast } from '@spmfrontend/ui-components';
import { useRouter } from 'next/navigation';
import AddService from '../../AddService'
import { initialFormData } from '../ServiceFormData';

const tagOptions = [
    { label: "Branding", value: "branding" },
    { label: "Design", value: "design" },
    { label: "Development", value: "development" },
    { label: "Consulting", value: "consulting" },
    { label: "Accounting", value: "accounting" },
    { label: "Compliance", value: "compliance" },
    { label: "Marketing", value: "marketing" },
    { label: "Strategy", value: "strategy" },
]
const deliveryOptions = [
    { label: "1 Day", value: "1_day" },
    { label: "2 Days", value: "2_days" },
    { label: "3 Days", value: "3_days" },
    { label: "4 Days", value: "4_days" },
    { label: "5 Days", value: "5_days" },
    { label: "1 Week", value: "1_week" },
    { label: "2 Weeks", value: "2_weeks" },
    { label: "1 Month", value: "1_month" },
    { label: "6 Weeks", value: "6_weeks" },
    { label: "2 Months", value: "2_months" },
    { label: "3 Months", value: "3_months" },
]
const billingTypeOptions = [
    { label: "Recurring", value: "RECURRING" },
    { label: "One Time", value: "ONE_TIME" },
    { label: "MileStone", value: "MILESTONE" }
]
const priceTypeOptions = [
    { label: "Fixed", value: "FIXED" },
    { label: "Hourly", value: "HOURLY" },
    { label: "Package", value: "PACKAGE" },
    { label: "Retainer", value: "RETAINER" }
]
const taxRateOptions = [
    { label: "0%", value: '0' },
    { label: "5%", value: '5' },
    { label: "10%", value: '10' },
    { label: "Custom", value: '-1' },
]

export default function ServiceCreatePage() {

    const router = useRouter();
    const toast = useToast();
    const [openDialog, setOpenDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [loading, setLoading] = useState(false);
    const [editorValue, setEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [formData, setFormData] = useState(initialFormData);
    const hasServiceLimits =
        formData.serviceLimits.revisionLimit > 0 ||
        formData.serviceLimits.deliveryTime.trim() !== "" ||
        formData.serviceLimits.supportPeriod.trim() !== "";
    const [preFilledLimits, setPreFilledLimits] = useState({
        revisionLimit: 0,
        deliveryTime: "",
        supportPeriod: "",
    });

    const updateForm = (key: string, value: any) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };
    const updatePricing = (
        key: 'currency' | 'amount',
        value: string
    ) => {
        setFormData((prev) => ({
            ...prev,
            pricing: {
                ...prev.pricing,
                [key]: value
            },
        }))
    };
    const handleOpenChange = (open: boolean) => {
        if (open) {
            setPreFilledLimits(formData.serviceLimits);
        }
        setOpenDialog(open);
    }
    const handleSaveServiceLimit = () => {
        setFormData(prev => ({
            ...prev,
            serviceLimits: preFilledLimits,
        }));
        setOpenDialog(false);
        toast.push({ message: "Attribute Successfully Addedd", type: "success" })
    }
    const getDeliveryValue = (value: string) => {
        const selectedOption = deliveryOptions.find((option: any) => option.value === value);
        return selectedOption ? selectedOption.label : "";
    }

    const handleSave = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setOpenDialog(false);
            router.push("/proposal/services/list");
            {
                formData?.id ? toast.push({ message: "Service Successfully Updated", type: "success" })
                    :
                    toast.push({ message: "Service Successfully Added", type: "success" })
            }
        }, 1500);
    }
    return (
        <div>
            <AddService
                loading={loading}
                setLoading={setLoading}
                formData={formData}
                setFormData={setFormData}
                hasServiceLimits={hasServiceLimits}
                preFilledLimits={preFilledLimits}
                openDialog={openDialog}
                setOpenDialog={setOpenDialog}
                openEditDialog={openEditDialog}
                setOpenEditDialog={setOpenEditDialog}
                tagOptions={tagOptions}
                deliveryOptions={deliveryOptions}
                billingTypeOptions={billingTypeOptions}
                priceTypeOptions={priceTypeOptions}
                taxRateOptions={taxRateOptions}
                editorValue={editorValue}
                // setEditorValue={setEditorValue}
                updateForm={updateForm}
                updatePricing={updatePricing}
                handleOpenChange={handleOpenChange}
                setPreFilledLimits={setPreFilledLimits}
                handleSaveServiceLimit={handleSaveServiceLimit}
                getDeliveryValue={getDeliveryValue}
                handleSave={handleSave}
            />
        </div>
    )
}

