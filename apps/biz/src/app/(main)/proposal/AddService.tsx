'use client'
import { Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTrigger, Label, LabelInput, MultiSelect, SearchableSelect, Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue, Separator, Spinner } from '@spmfrontend/ui-components'
import { ArrowLeft, Clock, Copy, Dot, Edit, MessageCircleQuestionMark, Minus, Plus, RefreshCcw } from 'lucide-react'
import React, { useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import Editor from '@/app/(main)/common/LexicalEditor'
import { DialogTitle } from '@radix-ui/react-dialog'
import { PriceWithCountryCodeInput } from '../common/PriceInputComponent'
import { initialFormData } from './services/ServiceFormData'
import { CurrencySelectInput } from '../common/PriceInputComponent/CurrencySelectInput'
import { apiGet } from '@/app/helper/api'

export default function AddService({
    showInnerHeader = true,
    loading,
    setLoading,
    formData,
    errors,
    setFormData,
    preFilledLimits,
    setPreFilledLimits,
    hasServiceLimits,
    openDialog,
    setOpenDialog,
    openEditDialog,
    setOpenEditDialog,
    tagOptions,
    deliveryOptions,
    priceTypeOptions,
    priceChargeTypeOptions,
    billingTypeOptions,
    taxRateOptions,
    updateForm,
    updatedSelectedValues,
    updatePricing,
    updatePricingRange,
    validatePriceRange,
    handleOpenChange,
    handleServiceLimitChange,
    handleSaveServiceLimit,
    getDeliveryValue,
    handleSave,
}: {
    showInnerHeader?: boolean;
    loading: any;
    setLoading: any;
    formData: any;
    errors: any;
    setFormData: any;
    preFilledLimits: any;
    setPreFilledLimits: any
    hasServiceLimits: any;
    openDialog: any;
    setOpenDialog: any;
    openEditDialog: any;
    setOpenEditDialog: any;
    tagOptions: any;
    deliveryOptions: any;
    priceTypeOptions: any;
    priceChargeTypeOptions: any;
    billingTypeOptions: any;
    taxRateOptions: any;
    updateForm: any;
    updatedSelectedValues: any;
    updatePricing: any;
    updatePricingRange: any;
    validatePriceRange: any;
    handleOpenChange: any;
    handleServiceLimitChange: any;
    handleSaveServiceLimit: any
    handleSave: any;
    getDeliveryValue: any;
}) {
    const searchParams = useSearchParams();
    const id = searchParams.get("id");
    const router = useRouter();
    const pathname = usePathname();
    const scrollRef = useRef<HTMLDivElement | null>(null);

    const getServiceDetails = async () => {
        setLoading(true);
        await apiGet<any>(`/services?service_id=${id}`)
            .then(res => {
                if (res?.data?.data && res.data.success) {
                    setLoading(false);
                    const serviceData = res.data.data
                    setFormData({
                        id: id,
                        serviceName: serviceData?.service_name,
                        tags: serviceData?.tags,
                        description: { json: serviceData?.description, html: serviceData?.description_html },
                        serviceTerms: { json: serviceData?.service_terms_lexical, html: serviceData?.service_terms_html },

                        priceType: serviceData?.price_type,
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
                            minAmount: serviceData?.price_range_start || 0,
                            maxAmount: serviceData?.price_range_end || 0,
                        }
                    })
                    setPreFilledLimits({
                        revisionLimit: serviceData?.revision_limit || 0,
                        deliveryTime: serviceData?.delivery_time || '',
                        supportPeriod: serviceData?.support_period || '',
                    })
                }
            })
            .catch(err => {
                setLoading(false);
                console.log('err in proposal list', err)
            })
    }

    useEffect(() => {
        window.scrollTo(0, 0);

        setTimeout(() => {
            if (scrollRef.current) {
                scrollRef.current.scrollTop = 0;
            }
        }, 50);
    }, [pathname]);

    useEffect(() => {
        if (!id) {
            setFormData(initialFormData);
            return;
        }

        getServiceDetails();
    }, [id]);

    const handleBack = () => {
        router.back();
    }

    return (
        <>
            {loading && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30">
                    <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-5 shadow-lg">
                        <Spinner />
                        <p className="text-sm text-gray-600">Loading...</p>
                    </div>
                </div>
            )}

            <div className="flex flex-col">
                {showInnerHeader && <div className="py-4 px-10 flex justify-between items-center w-full">
                    <div className="flex items-center gap-2">
                        <div onClick={() => handleBack()} className="rounded-full bg-[#F6F8FA] p-3 cursor-pointer hover:bg-[#e5e5e7]">
                            <ArrowLeft size={20} className='text-[#525866]' />
                        </div>
                        <Label className="font-[500] text-lg">{id ? 'Edit Service' : 'Add Service'}</Label>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button
                            onClick={() => handleBack()}
                            variant='outline'
                            className="group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                if (formData?.id) {
                                    setOpenEditDialog(true);
                                }
                                else {
                                    handleSave();
                                }
                            }}
                            variant='primary'
                            className="flex gap-2 items-center bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7] text-white text-sm"
                        >
                            {formData?.id ? "Save Changes" : "Save"}
                        </Button>
                    </div>
                </div>}
                <div className="px-8 py-3">
                    <div className={`bg-[#F2F3F9] rounded-[22px] h-[85vh]`}>
                        <div ref={scrollRef} className='p-4 flex gap-5 items-start h-[83vh] overflow-y-auto'>
                            <div className="flex flex-col gap-5 w-[70%]">
                                <div className="flex-1 flex-col gap-3 bg-white border border-[#E2E4E9] p-6 items-start w-full rounded-[12px]">
                                    <div className="flex flex-col justify-center items-start gap-2 border-b border-[#E2E4E9] pb-6">
                                        <Label className='text-[16px] font-semibold'>Service Details</Label>
                                        <span className='text-[14px] text-[#525866]'>Provide the basic information about this service, including its name, category, and a clear description.</span>
                                    </div>
                                    <div className='pt-6'>
                                        <LabelInput
                                            id='service_name'
                                            placeholder='Enter services name'
                                            value={formData?.serviceName ?? ""}
                                            onChange={(e) => updateForm('serviceName', e.target.value)}
                                            inputLabel='Service Name'
                                            inputClassName={`${errors?.serviceName && 'border-red-500'}`}
                                            labelClassName="text-[13px]"
                                        />
                                        {errors?.serviceName && <span className="text-[12px] text-red-500">{errors.serviceName}</span>}
                                    </div>
                                    <div className="mt-4 flex flex-col gap-1">
                                        <Label className="text-[13px]">Tags</Label>
                                        <MultiSelect
                                            selectList={tagOptions}
                                            searchPlaceholder="Search..."
                                            listPlaceholder="Select Tags"
                                            emptyOptionsMessage="No tags found."
                                            selectedValues={formData?.tags ?? []}
                                            updatedSelectedValues={updatedSelectedValues}
                                        />
                                        {errors?.tags && <span className="text-[12px] text-red-500">{errors.tags}</span>}
                                    </div>
                                    <div className="mt-4 flex flex-col">
                                        <Label className="text-[13px]">Description</Label>
                                        <div className="border border-[#E2E4E9] mt-2 rounded-[10px] h-full">
                                            <Editor
                                                placeholder="Enter descriptions"
                                                onChange={(value) => updateForm("description", value)}
                                                initialValue={formData?.description}
                                                showAttrButton={false}
                                            />
                                        </div>
                                        {errors?.description && <span className="text-[12px] text-red-500">{errors.description}</span>}
                                    </div>
                                </div>
                                <div className="flex-1 flex-col gap-3 bg-white border border-[#E2E4E9] p-6 items-start w-full rounded-[12px]">
                                    <div className="flex flex-col justify-center items-start gap-2 border-b border-[#E2E4E9] pb-6">
                                        <Label className='text-[16px] font-semibold'>Service Terms</Label>
                                        <span className='text-[14px] text-[#525866]'>Define any specific terms or conditions that apply to this service, such as requirements, inclusions, exclusions, or client obligations</span>
                                    </div>
                                    <div className="mt-4 flex flex-col">
                                        <Label className="text-[13px]">Description</Label>
                                        <div className="border border-[#E2E4E9] mt-2 rounded-[10px] h-full">
                                            <Editor
                                                placeholder="Enter descriptions"
                                                onChange={(value) => updateForm("serviceTerms", value)}
                                                initialValue={formData?.serviceTerms}
                                                showAttrButton={false}
                                            />
                                        </div>
                                        {errors?.serviceTerms && <span className="text-[12px] text-red-500">{errors.serviceTerms}</span>}
                                    </div>
                                    <Dialog open={openDialog} onOpenChange={handleOpenChange}>
                                        <DialogTrigger asChild>
                                            <Button
                                                disabled={hasServiceLimits}
                                                variant='outline'
                                                className="mt-4 text-[14px] group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]  disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <Plus size={16} className='mr-2 ' />
                                                Service Limits
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent isClosable={false} className="w-[345px] rounded-[16px] p-6">
                                            <DialogHeader>
                                                <div className="flex items-center gap-2">
                                                    <Copy size={16} />
                                                    <DialogTitle className="text-[16px] font-semibold">
                                                        Service Limits
                                                    </DialogTitle>
                                                </div>
                                            </DialogHeader>
                                            <div className='mt-4 space-y-2'>
                                                <Label className='text-[14px] font-medium'>Revision Limit</Label>
                                                <div className="flex items-center justify-between text-[#525866] border border-[#E2E4E9] rounded-[10px] px-3 h-11">
                                                    <Minus
                                                        className={`cursor-pointer ${preFilledLimits.revisionLimit === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                                                        onClick={() => handleServiceLimitChange("revisionLimit", preFilledLimits.revisionLimit - 1)}
                                                    />
                                                    <span>{preFilledLimits?.revisionLimit ?? 0}</span>
                                                    <Plus
                                                        className="cursor-pointer"
                                                        onClick={() => handleServiceLimitChange("revisionLimit", preFilledLimits.revisionLimit + 1)}
                                                    />
                                                </div>
                                                {errors?.revisionLimit && <span className="text-[12px] text-red-500">{errors.revisionLimit}</span>}
                                            </div>

                                            <div className='mt-4 space-y-2'>
                                                <Label className='text-[14px] font-medium'>Delivery Time</Label>
                                                <Select
                                                    value={preFilledLimits?.deliveryTime ?? ""}
                                                    onValueChange={(value) => handleServiceLimitChange("deliveryTime", value)}>
                                                    <SelectTrigger className="w-full rounded-[10px] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33] data-[state=open]:border-[#4D4DFF]">
                                                        <Clock className="mr-2" size={16} />
                                                        <div className='flex flex-1'>
                                                            <SelectValue placeholder="Select delivery time" />
                                                        </div>
                                                    </SelectTrigger>
                                                    <SelectContent className="border-[#E2E4E9] rounded-[16px]">
                                                        <SelectGroup>
                                                            {deliveryOptions.map((item: any) => (
                                                                <SelectItem key={item.value} className="h-8 flex items-center justify-start px-2 w-full" value={item.value}>{item.label}</SelectItem>
                                                            ))}
                                                        </SelectGroup>
                                                    </SelectContent>
                                                </Select>
                                                {errors?.deliveryTime && <span className="text-[12px] text-red-500">{errors.deliveryTime}</span>}
                                            </div>

                                            <div className='mt-4 space-y-2'>
                                                <Label className='text-[14px] font-medium'>Support Period</Label>
                                                <Select
                                                    value={preFilledLimits?.supportPeriod ?? ""}
                                                    onValueChange={(value) => handleServiceLimitChange("supportPeriod", value)}
                                                >
                                                    <SelectTrigger className="w-full rounded-[10px] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33] data-[state=open]:border-[#4D4DFF]">
                                                        <Clock className="mr-2" size={16} />
                                                        <div className='flex flex-1'>
                                                            <SelectValue placeholder="Select support period" />
                                                        </div>
                                                    </SelectTrigger>
                                                    <SelectContent className="border-[#E2E4E9] rounded-[16px]">
                                                        <SelectGroup>
                                                            {deliveryOptions.map((item: any) => (
                                                                <SelectItem key={item.value} className="h-10 flex items-center justify-start px-2 w-full" value={item.value}>{item.label}</SelectItem>
                                                            ))}
                                                        </SelectGroup>
                                                    </SelectContent>
                                                </Select>
                                                {errors?.supportPeriod && <span className="text-[12px] text-red-500">{errors.supportPeriod}</span>}
                                            </div>
                                            <Separator className="my-2" />
                                            <DialogFooter>
                                                <Button
                                                    onClick={() => setOpenDialog(false)}
                                                    variant="secondaryoutline"
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    onClick={handleSaveServiceLimit}
                                                    variant="primary"
                                                    className="w-full"
                                                >
                                                    Save
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>

                                    {hasServiceLimits && (
                                        <div className="flex flex-col mt-4 ">
                                            <div className="flex  justify-between items-center">
                                                <Label className='text-[14px] font-semibold'>Service Limits</Label>
                                                <Button
                                                    onClick={() => setOpenDialog(true)}
                                                    variant="outline"
                                                    className='text-[#4646E6] border-none'
                                                >
                                                    <Edit size={16} />
                                                    Edit
                                                </Button>
                                            </div>

                                            <div className='flex items-center gap-3'>
                                                <div className='flex items-center gap-2'>
                                                    <RefreshCcw size={18} />
                                                    <Label className='text-[13px]'>{formData?.serviceLimits?.revisionLimit ?? 0} Revisions</Label>
                                                </div>
                                                <Dot size={26} />
                                                <div className='flex items-center gap-2'>
                                                    <Clock size={18} />
                                                    <Label className='text-[13px]'>{
                                                        formData?.serviceLimits?.deliveryTime
                                                            ? getDeliveryValue(formData?.serviceLimits?.deliveryTime)
                                                            : "Not set"
                                                    }</Label>
                                                </div>
                                                <Dot size={26} />
                                                <div className='flex items-center gap-2'>
                                                    <Clock size={18} />
                                                    <Label className='text-[13px]'>{formData?.serviceLimits?.supportPeriod ? getDeliveryValue(formData?.serviceLimits?.supportPeriod) : "Not Set"}</Label>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                    }

                                </div>
                            </div>
                            <div className="flex justify-center items-center w-[30%]">
                                <div className="flex-1 flex-col gap-3 bg-white border border-[#E2E4E9] p-6 items-start w-full rounded-[12px]">
                                    <div className="flex flex-col justify-center items-start gap-2 border-b border-[#E2E4E9] pb-6">
                                        <Label className='text-[16px] font-semibold'>Pricing</Label>
                                        <span className='text-[14px] text-[#525866]'>Set the billing method and pricing structure for this service.</span>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-1">
                                        <Label className="text-[13px]">Price Type</Label>
                                        <SearchableSelect
                                            options={priceTypeOptions}
                                            value={formData?.priceType ?? ''}
                                            onValueChange={(value) => updateForm('priceType', value)}
                                            placeholder="Select Price Type"
                                            selectClassName={`w-full`}
                                            showAsDropdown={true}
                                        />
                                    </div>
                                    {formData?.priceType !== 'PRICE_RANGE' ? 
                                        formData?.priceType !== 'INCLUDED' && <div className="mt-4 flex flex-col gap-1">
                                            <Label className="text-[13px]">Price Amount</Label>
                                            <PriceWithCountryCodeInput
                                                id="price"
                                                label="Price"
                                                currency={formData?.pricing?.currency ?? ''}
                                                onCurrencyChange={(value) =>
                                                    updatePricing('currency', value ?? '')
                                                }
                                                price={formData?.pricing?.amount ?? ''}
                                                onPriceChange={(value) =>
                                                    updatePricing('amount', value)
                                                }
                                            />
                                            {errors?.amount && <span className="text-[#FF3D3D] text-[12px]">{errors.amount}</span>}
                                        </div>
                                    :
                                    <>
                                        <div className="mt-4 flex flex-col gap-1">
                                            <Label className="text-[13px]">Price Range</Label>
                                            <div className='flex items-center'>
                                                <div className='flex items-center gap-2 w-full border border-[#E2E4E9] rounded-l-[12px] overflow-hidden h-[40px]'>
                                                    <div className='relative'>
                                                        <span className='text-[13px] absolute top-2 left-1'>$</span>
                                                        <input
                                                            id="price"
                                                            type='number'
                                                            value={formData?.pricingRange?.minAmount ?? ''}
                                                            onChange={(e) =>
                                                                updatePricingRange('minAmount', e?.target?.value)
                                                            }
                                                            className='w-full border-0 p-2 focus:outline-none ps-4'
                                                            onBlur={validatePriceRange}
                                                        />
                                                    </div>
                                                    <span>-</span>
                                                    <div className='relative'>
                                                        <span className='text-[13px] absolute top-2 left-1'>$</span>
                                                        <input
                                                            id="price"
                                                            type='number'
                                                            value={formData?.pricingRange?.maxAmount ?? ''}
                                                            onChange={(e) =>
                                                                updatePricingRange('maxAmount', e?.target?.value)
                                                            }
                                                            className='w-full border-0 p-2 focus:outline-none ps-4'
                                                            onBlur={validatePriceRange}
                                                        />
                                                    </div>
                                                </div>
                                                <CurrencySelectInput
                                                    value={formData?.pricing?.currency ?? ''}
                                                    onChange={(value) => updatePricing('currency', value ?? '')}
                                                />
                                            </div>
                                            {(errors?.minAmount || errors?.maxAmount) && <span className="text-[#FF3D3D] text-[12px]">{errors.minAmount || errors.maxAmount}</span>}
                                        </div>
                                    </>
                                    }
                                    {formData?.priceType === 'UNIT_PRICE' && (
                                        <div className="mt-4 flex flex-col gap-1">
                                            <Label className="text-[13px]">Price Charge</Label>
                                            <SearchableSelect
                                                options={priceChargeTypeOptions}
                                                value={formData?.priceChargeType ?? ''}
                                                onValueChange={(value) => updateForm('priceChargeType', value)}
                                                placeholder="Select Price Charge"
                                                selectClassName={`w-full`}
                                                showAsDropdown={true}
                                            />
                                        </div>
                                    )}
                                    <div className="mt-4 flex flex-col gap-1">
                                        <Label className="text-[13px]">Tax rate</Label>
                                        <SearchableSelect
                                            options={taxRateOptions}
                                            value={formData?.taxRate ?? ''}
                                            onValueChange={(value) => updateForm('taxRate', value)}
                                            placeholder="Select Tax rate"
                                            selectClassName={`w-full`}
                                            showAsDropdown={true}
                                        />
                                    </div>
                                    {formData?.taxRate && formData?.taxRate == 'custom' && (
                                        <div className="mt-4 flex flex-col gap-1">
                                            <LabelInput
                                                type='number'
                                                inputLabel="Custom Tax Rate"
                                                value={formData?.taxCustomRate ?? ''}
                                                onChange={(e) => updateForm('taxCustomRate', e.target.value)}
                                            />
                                            {errors?.taxCustomRate && <span className="text-[#FF3D3D] text-[12px]">{errors.taxCustomRate}</span>}
                                        </div>
                                    )}
                                    <div className="mt-4 flex flex-col gap-1">
                                        <Label className="text-[13px]">Billing Type</Label>
                                        <SearchableSelect
                                            options={billingTypeOptions}
                                            value={formData?.billingType ?? ''}
                                            onValueChange={(value) => updateForm('billingType', value)}
                                            placeholder="Select Billing Type"
                                            selectClassName={`w-full`}
                                            showAsDropdown={true}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div >
            {formData?.id && (
                <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
                    <DialogContent isClosable={false} className="w-[380px] rounded-[16px] py-6">
                        <DialogHeader>
                            <DialogTitle className="font-semibold text-center text-[16px]">
                                <div className="flex flex-col items-center  pb-4">
                                    <MessageCircleQuestionMark fill="#F17B2C" className="w-12 h-12 p-2 bg-[#FEF3EB] rounded-[10px] text-white" />
                                </div>
                                Update this service?
                            </DialogTitle>
                        </DialogHeader>

                        <p className="text-[14px] text-[#525866] text-center ">
                            You are about to apply changes to this service. These updates will replace the current details and may affect how this service appears in new proposals.
                        </p>

                        <Separator className="my-2" />


                        <DialogFooter>
                            <Button
                                variant="secondaryoutline"
                                className="w-full"
                                onClick={() => setOpenEditDialog(false)}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="primary"
                                className="w-full"
                                onClick={() => {
                                    setOpenEditDialog(false);
                                    handleSave();
                                }}
                            >
                                Update Service
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )
            }

        </>
    );
};