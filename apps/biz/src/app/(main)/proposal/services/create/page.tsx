"use client";

import { useEffect, useState } from 'react'
import { useToast } from '@spmfrontend/ui-components';
import { useRouter, useSearchParams } from 'next/navigation';
import AddService from '../../AddService'
import { initialFormData } from '../ServiceFormData';
import * as yup from 'yup';
import { apiGet, apiPost, apiPut } from '@/app/helper/api';
import { getLexicalTextLength } from '@/lib/utils';
const tagOptions = [
    { label: "Branding", value: "BRANDING" },
    { label: "Design", value: "DESIGN" },
    { label: "Development", value: "DEVELOPMENT" },
    { label: "Consulting", value: "CONSULTING" },
    { label: "Accounting", value: "ACCOUNTING" },
    { label: "Compliance", value: "COMPLIANCE" },
    { label: "Marketing", value: "MARKETING" },
    { label: "Strategy", value: "STRATEGY" },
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
    { label: "One Off", value: "ONE_OFF" },
    // { label: "Deposit", value: "DIPOSIT" }
]
const priceTypeOptions = [
    { label: "Fixed", value: "FIXED" },
    { label: "Unit Price", value: "UNIT_PRICE" },
    { label: "Minimum Price", value: "MINIMUM_PRICE" },
    { label: "Price Range", value: "PRICE_RANGE" },
    { label: 'Included', value: 'INCLUDED' }
]
const priceChargeTypeOptions = [
    { label: "Per Day", value: "PER_DAY" },
    { label: "Per Week", value: "PER_WEEK" },
    { label: "Per Month", value: "PER_MONTH" },
    { label: "Per Year", value: "PER_YEAR" }
]
const taxRateOptions = [
    { label: "0%", value: '0' },
    { label: "5%", value: '5' },
    { label: "10%", value: '10' },
    { label: "Custom", value: 'custom' },
]

export default function ServiceCreatePage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const toast = useToast();
    const [openDialog, setOpenDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState(initialFormData);
    const [errors, setErrors] = useState<Record<string, string>>({});
    let serviceSchema = yup.object({
        serviceName: yup.string().required("Service Name is required."),
        tags: yup.array().min(1, "Category is required.").required("Category is required."),
        taxCustomRate: yup.number().max(100, "Tax rate must be less than 100%").min(0, "Tax rate must be greater than 0%").optional(),
    })
    let serviceLimitSchema = yup.object({
        revisionLimit: yup.number().required("Revision Limit is required"),
        deliveryTime: yup.string().required("Delivery Time is required"),
        supportPeriod: yup.string().required("Support Period is required"),
    })
    let pricingSchema = yup.object({
        currency: yup.string().required("Currency is required"),
        amount: yup.string().required("Amount is required"),
    })
    let priceRangeSchema = yup.object({
        minAmount: yup.string().required("Min Amount is required").test(
            "min-less-than-max",
            "Min Amount must be less than Max Amount",
            function (min) {
                const { maxAmount } = this.parent;
                if (min == null || maxAmount == null) return true;
                return Number(min) < Number(maxAmount);
            }
        ),
        maxAmount: yup.string().required("Max Amount is required").test(
            "max-greater-than-min",
            "Max Amount must be greater than Min Amount",
            function (max) {
                const { minAmount } = this.parent;
                if (minAmount == null || max == null) return true;
                return Number(max) > Number(minAmount);
            }
        ),
    })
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
        setErrors(prev => ({ ...prev, [key]: "" }));
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const updatedSelectedValues = (values: any) => {
        setErrors(prev => ({ ...prev, tags: "" }));
        setFormData((prev) => ({
            ...prev,
            tags: values
        }));
    }
    const updatePricing = (
        key: 'currency' | 'amount',
        value: string
    ) => {
        setErrors(prev => ({ ...prev, [key]: "" }));
        setFormData((prev) => ({
            ...prev,
            pricing: {
                ...prev.pricing,
                [key]: value
            },
        }))
    };

    const updatePricingRange = (key: any, value: any) => {
        setErrors(prev => ({ ...prev, minAmount: "", maxAmount: "" }));
        setFormData((prev) => ({
            ...prev,
            pricingRange: {
                ...prev.pricingRange,
                [key]: value
            },
        }))
    }

    const validatePriceRange = async () => {
        try {
            await priceRangeSchema.validate(formData.pricingRange, { abortEarly: false });
        } catch (err: any) {
            if (err.name === "ValidationError") {
                const fieldErrors: Record<string, string> = {};

                err.inner.forEach((e: any) => {
                    if (e.path && !fieldErrors[e.path]) {
                        fieldErrors[e.path] = e.message;
                    }
                });

                setErrors(fieldErrors);
                return;
            }
        }
    }

    const handleOpenChange = (open: boolean) => {
        if (open) {
            setPreFilledLimits(formData.serviceLimits);
        }
        setOpenDialog(open);
    }

    const handleServiceLimitChange = (key: string, value: any) => {
        setErrors(prev => ({ ...prev, [key]: "" }));
        setPreFilledLimits(prev => ({ ...prev, [key]: value }));
    }
    const handleSaveServiceLimit = async() => {
        try {
            await serviceLimitSchema.validate(preFilledLimits, { abortEarly: false });
        } catch (err: any) {
            if (err.name === "ValidationError") {
                const fieldErrors: Record<string, string> = {};

                err.inner.forEach((e: any) => {
                    if (e.path && !fieldErrors[e.path]) {
                        fieldErrors[e.path] = e.message;
                    }
                });

                setErrors(fieldErrors);
                return;
            }
        }
        setFormData(prev => ({
            ...prev,
            serviceLimits: preFilledLimits,
        }));
        setPreFilledLimits({ revisionLimit: 0, deliveryTime: "", supportPeriod: "" });
        setOpenDialog(false);
    }
    const getDeliveryValue = (value: string) => {
        const selectedOption = deliveryOptions.find((option: any) => option.value === value);
        return selectedOption ? selectedOption.label : "";
    }

    const handleSave = async () => {
        try {
            const id = searchParams.get("id");
            setLoading(true);
            let isValid = true;
            await serviceSchema.validate(formData, { abortEarly: false });
            if (formData?.priceType !== 'PRICE_RANGE') {
                await pricingSchema.validate(formData.pricing, { abortEarly: false });
            } else {
                await priceRangeSchema.validate(formData.pricingRange, { abortEarly: false });
            }
            if (hasServiceLimits) {
                await serviceLimitSchema.validate(formData.serviceLimits, { abortEarly: false });
            }
            if (getLexicalTextLength(formData.description) < 50) {
                setErrors(prev => ({ ...prev, description: "Description must be at least 50 characters." }));
                isValid = false;
            }
            if (getLexicalTextLength(formData.serviceTerms) < 50) {
                setErrors(prev => ({ ...prev, serviceTerms: "Service Terms must be at least 50 characters." }));
                isValid = false;
            }
            if (!isValid) {
                setLoading(false);
                return;
            }
            let payload: any = {
                service_name: formData.serviceName,
                tags: formData.tags,
                description: formData.description?.json,
                price_type: formData.priceType,
                price: formData.pricing.amount ? parseFloat(formData.pricing.amount) : 0,
                price_charge_type: formData.priceChargeType ?? null,
                price_range_start: formData.pricingRange.minAmount ? parseFloat(formData.pricingRange.minAmount) : 0,
                price_range_end: formData.pricingRange.maxAmount ? parseFloat(formData.pricingRange.maxAmount) : 0,
                currency: formData.pricing.currency,
                quantity: 5,
                tax_rate: formData.taxRate,
                tax_custom_rate: formData.taxCustomRate ? parseFloat(formData.taxCustomRate) : 0,
                billing_type: formData.billingType,
                service_terms_lexical: formData.serviceTerms?.json,
                revision_limit: formData.serviceLimits.revisionLimit,
                delivery_time: formData.serviceLimits.deliveryTime,
                support_period: formData.serviceLimits.supportPeriod
            }
            if (id) {
                payload = {
                    ...payload,
                    service_id: id
                }
                const res: any = await apiPut('/services', payload);
                if (res?.data?.success) {
                    toast.push({
                        message: "Service Updated Successfully",
                        type: "success",
                    });
                    router.push('/proposal/services/list');
                } else {
                    setLoading(false);
                    toast.push({
                        message: res?.data?.message || "Something went wrong",
                        type: "error",
                    });
                }
            } else {
                const res: any = await apiPost('/services', payload);
    
                if (res?.data?.success) {
                    toast.push({
                        message: "Service Created Successfully",
                        type: "success",
                    });
                    router.push('/proposal/services/list');
                } else {
                    setLoading(false);
                    toast.push({
                        message: res?.data?.message || "Something went wrong",
                        type: "error",
                    });
                }
            }
        } catch (err: any) {
            setLoading(false);
            if (err.name === "ValidationError") {
                const fieldErrors: Record<string, string> = {};

                err.inner.forEach((e: any) => {
                    if (e.path && !fieldErrors[e.path]) {
                        fieldErrors[e.path] = e.message;
                    }
                });

                setErrors(fieldErrors);
                return;
            } else {
                toast.push({
                    message: err.message || "Failed to create service",
                    type: "error",
                });
            }
        }
    };

    const getCopyServiceData = async (id: any) => {
        setLoading(true);
        const res: any = await apiGet(`/services?service_id=${id}`);
        if (res?.data?.success) {
            const serviceData = res?.data?.data;
            setFormData((prev) => ({
                ...res?.data?.data,
                ...prev,
                serviceName: serviceData?.service_name + ' (Copy)',
                tags: serviceData?.tags || [],
                description: { json: serviceData?.description, html: serviceData?.description_html },
                serviceTerms: { json: serviceData?.service_terms_lexical, html: serviceData?.service_terms_html },

                priceType: serviceData?.price_type || 'FIXED',
                priceChargeType: serviceData?.price_charge_type || 'PER_DAY',
                taxRate: serviceData?.tax_rate || '0',
                taxCustomRate: serviceData?.tax_custom_rate || '0',
                billingType: serviceData?.billing_type || 'RECURRING',

                serviceLimits: {
                    revisionLimit: serviceData?.revision_limit || 0,
                    deliveryTime: serviceData?.delivery_time || '',
                    supportPeriod: serviceData?.support_period || '',
                },

                pricing: {
                    currency: serviceData?.currency || 'USD',
                    amount: serviceData?.price || '0',
                },

                pricingRange: {
                    minAmount: serviceData?.price_range_start || '0',
                    maxAmount: serviceData?.price_range_end || '0',
                }
            }))
            setLoading(false);
        } else {
            setLoading(false);
            toast.push({
                message: res?.data?.message || "Something went wrong",
                type: "error",
            });
        }
    }

    useEffect(() => {
        const id = searchParams.get("service_id");
        const createCopy = searchParams.get("create_type");
        if (id && createCopy === "copy") {
            getCopyServiceData(id);
        }
    }, [searchParams])

    return (
        <div>
            <AddService
                loading={loading}
                setLoading={setLoading}
                formData={formData}
                errors={errors}
                setFormData={setFormData}
                hasServiceLimits={hasServiceLimits}
                preFilledLimits={preFilledLimits}
                setPreFilledLimits={setPreFilledLimits}
                openDialog={openDialog}
                setOpenDialog={setOpenDialog}
                openEditDialog={openEditDialog}
                setOpenEditDialog={setOpenEditDialog}
                tagOptions={tagOptions}
                deliveryOptions={deliveryOptions}
                billingTypeOptions={billingTypeOptions}
                priceTypeOptions={priceTypeOptions}
                priceChargeTypeOptions={priceChargeTypeOptions}
                taxRateOptions={taxRateOptions}
                updateForm={updateForm}
                updatedSelectedValues={updatedSelectedValues}
                updatePricing={updatePricing}
                updatePricingRange={updatePricingRange}
                validatePriceRange={validatePriceRange}
                handleOpenChange={handleOpenChange}
                handleServiceLimitChange={handleServiceLimitChange}
                handleSaveServiceLimit={handleSaveServiceLimit}
                getDeliveryValue={getDeliveryValue}
                handleSave={handleSave}
            />
        </div>
    )
}

