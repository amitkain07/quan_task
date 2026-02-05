"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Cookies from 'js-cookie';
import { ChevronLeft, ChevronRight, CircleX, Download, Info, Loader2, Mail, MessageCircleQuestionMark, Phone, RefreshCcw, X } from "lucide-react";
import { apiGet, apiPost, apiPut } from "@/app/helper/api";
import { SplashScreenStep } from "./ProposalSteps/SplashScreenStep";
import { formatUSD, getFirstNameInitials, lightenHex } from "@/lib/utils";
import { IntroStep } from "./ProposalSteps/IntroStep";
import { format } from "date-fns";
import { BrochureStep } from "./ProposalSteps/Brochure";
import { ServicesStep } from "./ProposalSteps/ServicesStep";
import { PricingStep } from "./ProposalSteps/PricingStep";
import { TermsStep } from "./ProposalSteps/TermsStep";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { saveAs } from "file-saver";
import { Button, Checkbox, Dialog, DialogContent, DialogFooter, DialogTitle, Input, Label, useToast } from "@spmfrontend/ui-components";
import { NextStep } from "./ProposalSteps/NextStep";
import { PackageCards } from "./ProposalSteps/PackageCards";
import { groupBy } from 'lodash';
import { isEmpty } from "lodash";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { AddOnsStep } from "./ProposalSteps/AddOnsStep";
import { PaymentStep } from "./ProposalSteps/PaymentStep";

const ALL_STEPS = [
    'Introduction',
    'Brochure',
    'Packages',
    'Services',
    'Add-ons',
    'Pricing',
    'Payments',
    'Review agreement',
    'Next Step'
]

const durationTypes = [
    { label: 'Days', value: 'DAYS' },
    { label: 'Weeks', value: 'WEEKS' },
    { label: 'Months', value: 'MONTHS' },
    { label: 'Years', value: 'YEARS' }
]

const price_charge_types = [
    { value: 'PER_DAY', label: 'Per Day' },
    { value: 'PER_WEEK', label: 'Per Week' },
    { value: 'PER_MONTH', label: 'Per Month' },
    { value: 'PER_YEAR', label: 'Per Year' }
]

type Field = {
    id: string;
    type: "signature" | "name" | "email" | "date";
    label: string;
    pageIndex: number;
    x: number;
    y: number;
    width: number;
    height: number;
};

type FieldValue = {
    value: string;
};

export default function ClientPortalContent() {
    const toast = useToast();
    const pdfRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const { setActive } = useClerk();
    const { isLoaded } = useUser();
    const searchParams = useSearchParams();
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [previewMode, setPreviewMode] = useState(false);
    const [currentUserEmail, setCurrentUserEmail] = useState('');
    const [proposalSteps, setProposalSteps] = useState(ALL_STEPS);
    const [currentProposalStep, setCurrentProposalStep] = useState('Splash Screen');
    const [proposalDetails, setProposalDetails] = useState<any>(null);
    const [packageCardList, setPackageCardList] = useState<any>(null);
    const [thumbnailType, setThumbnailType] = useState('image');
    const [showEngagementLetter, setShowEngagementLetter] = useState(false);
    const [showSignatureModal, setShowSignatureModal] = useState(false);
    const [showExitModal, setShowExitModal] = useState(false);
    const [showDeclineModal, setShowDeclineModal] = useState(false);
    const [finishLoading, setFinishLoading] = useState(false);
    const [declineLoading, setDeclineLoading] = useState(false);
    const [signature, setSignature] = useState('');
    const [isAgree, setIsAgree] = useState(false);
    const [addonSaveLoading, setAddonSaveLoading] = useState(false);
    const [packageSaveLoading, setPackageSaveLoading] = useState(false);
    const [signatureError, setSignatureError] = useState({ showError: false, message: '' });
    const [finalSignData, setFinalSignData] = useState<any>({
        signature: '',
        signed_at: null,
        ip_data: {
            latitude: '',
            longitude: '',
            ip_address: '',
        }
    });
    const [expendTerms, setExpendTerms] = useState(true);
    const [expendAddDocs, setExpendAddDocs] = useState(false);
    const [finishSignInLoading, setFinishSignInLoading] = useState(false);
    const [addDocSignedValue, setAddDocSignedValue] = useState<Record<string, FieldValue>>({});
    const [selectedDoc, setSelectedDoc] = useState<any>(null);
    const [selectedDocIndex, setSelectedDocIndex] = useState(0);
    const [showAddDocView, setShowAddDocView] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState<any>(null);
    const [selectedAddon, setSelectedAddon] = useState<any>([]);

    const handleCurrentThemeStep = (step: any) => {
        if (step == 'Next Step') {
            let currentUserSignData = proposalDetails?.engagement_data?.find((item: any) => item?.email == currentUserEmail);
            if (currentUserSignData?.signed_at || previewMode) {
                setCurrentProposalStep('Next Step');
            }
        } if ((step == 'Review agreement' || step == 'Next Step') && proposalDetails?.payment_required && proposalDetails?.payment_status != 'paid') {
            toast.push({
                message: 'Please complete the payment first',
                type: 'error'
            })
            return;
        }
        else {
            setCurrentProposalStep(step);
        }
    }

    const applyBgStyle = () => {
        let appliedColor = proposalDetails?.proposal_theme_data?.theme_color || '#375dfb';
        switch (proposalDetails?.proposal_theme_data?.theme_template_type) {
            case "dotted_template":
                return {
                    backgroundImage: "url('/assets/components/dotted-template.svg')",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "cover",
                };

            case "dashed_template":
                return {
                    backgroundImage: "url('/assets/components/dashed-template.svg')",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "cover",
                };

            case "gradient_template":
                return {
                    background: `linear-gradient(200deg, ${appliedColor}20 0%, #ffffff 40%, ${lightenHex(appliedColor, 0.1)} 100%)`,
                }

            default:
                return {};
        }
    };

    const handleRefreshPage = () => {
        setIsPageLoading(true);
        window.location.reload();
    }

    const handleViewEngagementPdf = () => {
        window.open(proposalDetails?.engagement_data?.find((item: any) => item?.email == currentUserEmail)?.pdf_url, '_blank');
    }

    const getServicePriceValue = (services: any) => {
        let total = 0;
        let deposit = 0;
        if (services?.filter((item: any) => item.price_type != 'INCLUDED')?.every((item: any) => item.price_type == 'FIXED')) {
            services?.map((item: any) => {
                total += item.price * item.quantity;
                if (item?.discount) {
                    if (item?.discount_type == 'PERCENTAGE') {
                        total -= (total * item.discount) / 100;
                    } else {
                        total -= item.discount;
                    }
                }
                if (item?.deposit_amount) {
                    deposit += item.deposit_amount
                }
            })
            if (deposit && deposit != 0) {
                let remaning = total - deposit;
                return `$${remaning.toFixed(2)} + $${deposit.toFixed(2)} (deposit)`
            }
            return `${formatUSD(total)}`;
        } else {
            return 'Prices to be confirmed';
        }
    }

    const getMinimumPrice = (services: any) => {
        let total = 0;
        services?.map((item: any) => {
            switch (item?.price_type) {
                case 'FIXED':
                    let currentTotal = item.price * item.quantity;
                    if (item.service_billing_type === 'RECURRING') {
                        currentTotal = currentTotal * item.service_duration;
                        total += currentTotal;
                    } else {
                        total += item.price * item.quantity;
                    }
                    break;
                case 'MINIMUM_PRICE':
                    let minPrice = item.price ? parseFloat(item.price) : 0;
                    if (item.service_billing_type === 'RECURRING') {
                        minPrice = minPrice * item.service_duration;
                        total += minPrice;
                    } else {
                        total += item.price ? parseFloat(item.price) : 0;
                    }
                    break;
                case 'PRICE_RANGE':
                    let minRangePrice = item.price_range_start ? parseFloat(item.price_range_start) : 0;
                    if (item.service_billing_type === 'RECURRING') {
                        minRangePrice = minRangePrice * item.service_duration;
                        total += minRangePrice;
                    } else {
                        total += item.price_range_start ? parseFloat(item.price_range_start) : 0;
                    }
                    break;
                default:
                    break;
            }
        })
        return total?.toFixed(2);
    }

    const getOffedMinimumPrice = (services: any) => {
        let total = 0;
        let minPrice = getMinimumPrice(services) || 0;
        let discountedPrice = getTotalDiscount(services) || 0;
        total = Number(minPrice) - Number(discountedPrice);
        return total?.toFixed(2);
    }

    const getDepositAmount = (services: any) => {
        let totalDiposit = 0;
        let total = 0;
        let discountedPrice = 0;
        services?.map((item: any) => {
            if (item?.deposit_amount) {
                if (item?.service_billing_type == 'RECURRING') {
                    totalDiposit += item.deposit_amount * item.service_duration
                } else {
                    totalDiposit += item.deposit_amount
                }
            }
            if (item?.service_billing_type == 'DEPOSIT') {
                switch (item?.price_type) {
                    case 'FIXED':
                        total += item.price * item.quantity;
                        if (item?.discount) {
                            if (item?.discount_type == 'PERCENTAGE') {
                                discountedPrice = (total * item.discount) / 100
                            } else {
                                discountedPrice = total - item.discount
                            }
                            total = total - discountedPrice
                        }
                        totalDiposit += total;
                        break;
                    case 'UNIT_PRICE':
                    case 'MINIMUM_PRICE':
                        total = item.price ? parseFloat(item.price) : 0;
                        if (item?.discount) {
                            if (item?.discount_type == 'PERCENTAGE') {
                                discountedPrice = (total * item.discount) / 100
                            } else {
                                discountedPrice = total - item.discount
                            }
                            total = total - discountedPrice
                        }
                        totalDiposit += total;
                        break;
                    case 'PRICE_RANGE':
                        total = item.price_range_start ? parseFloat(item.price_range_start) : 0;
                        if (item?.discount) {
                            if (item?.discount_type == 'PERCENTAGE') {
                                discountedPrice = (total * item.discount) / 100
                            } else {
                                discountedPrice = total - item.discount
                            }
                            total = total - discountedPrice
                        }
                        totalDiposit += total;
                        break;
                    default:
                        break;
                }
            }
        })
        return totalDiposit?.toFixed(2);
    }

    const getPriceChargeTypeLabel = (type: any) => {
        let currentType = price_charge_types.find((item: any) => item.value == type);
        return currentType?.label
    }

    const getIndivisualServicePriceValue = (service: any) => {
        let total = 0;
        let discountedPrice = 0;
        switch (service?.price_type) {
            case 'FIXED':
                total = service.price * service.quantity;
                if (service?.discount) {
                    if (service?.discount_type == 'PERCENTAGE') {
                        discountedPrice = (total * service.discount) / 100
                    } else {
                        discountedPrice = total - service.discount
                    }
                    total = total - discountedPrice
                }
                return `${formatUSD(total)}`;
            case 'UNIT_PRICE':
                if (service?.discount) {
                    if (service?.discount_type == 'PERCENTAGE') {
                        discountedPrice = (service.price * service.discount) / 100
                    } else {
                        discountedPrice = service.price - service.discount
                    }
                    total = service.price - discountedPrice
                    return `${formatUSD(total)} ${getPriceChargeTypeLabel(service?.price_charge_type)}`
                }
                return `${formatUSD(service.price)} ${getPriceChargeTypeLabel(service?.price_charge_type)}`;
            case 'MINIMUM_PRICE':
                if (service?.discount) {
                    if (service?.discount_type == 'PERCENTAGE') {
                        discountedPrice = (service.price * service.discount) / 100
                    } else {
                        discountedPrice = service.price - service.discount
                    }
                    total = service.price - discountedPrice
                    return `From ${formatUSD(total)}`
                }
                return `From ${formatUSD(service.price)}`;
            case 'PRICE_RANGE':
                if (service?.discount) {
                    if (service?.discount_type == 'PERCENTAGE') {
                        discountedPrice = (service.price_range_start * service.discount) / 100
                    } else {
                        discountedPrice = service.price_range_start - service.discount
                    }
                    let updatedStart = service.price_range_start - discountedPrice
                    let updatedEnd = service.price_range_end - discountedPrice
                    return `From ${formatUSD(updatedStart)} to ${formatUSD(updatedEnd)}`
                }
                return `From ${formatUSD(service.price_range_start)} to ${formatUSD(service.price_range_end)}`;
            case 'INCLUDED':
                return 'Included';
            default:
                return '';
        }
    }

    const getServiceDiscount = (service: any) => {
        if (service?.discount_type === "PERCENTAGE") {
            return `${service?.discount}% off`;
        } else {
            return `$${service?.discount} off`;
        }
    }

    const getTotalDiscount = (services: any) => {
        let totalDiscount = 0;
        services?.forEach((service: any) => {
            switch (service?.price_type) {
                case 'FIXED':
                    if (service?.discount) {
                        let total = service.price * service.quantity;
                        if (service?.discount_type == 'PERCENTAGE') {
                            totalDiscount += (total * service.discount) / 100;
                        } else {
                            totalDiscount += service.discount;
                        }
                        if (service.service_billing_type == 'RECURRING') {
                            totalDiscount = totalDiscount * parseInt(service?.service_duration);
                        }
                    }
                    break;
                case 'UNIT_PRICE':
                case 'MINIMUM_PRICE':
                    if (service?.discount) {
                        if (service?.discount_type == 'PERCENTAGE') {
                            totalDiscount += (service.price * service.discount) / 100;
                        } else {
                            totalDiscount += service.discount;
                        }
                        if (service.service_billing_type == 'RECURRING') {
                            totalDiscount = totalDiscount * parseInt(service?.service_duration);
                        }
                    }
                    break;
                case 'PRICE_RANGE':
                    if (service?.discount) {
                        if (service?.discount_type == 'PERCENTAGE') {
                            totalDiscount += (service.price_range_start * service.discount) / 100;
                        } else {
                            totalDiscount += service.discount;
                        }
                        if (service.service_billing_type == 'RECURRING') {
                            totalDiscount = totalDiscount * parseInt(service?.service_duration);
                        }
                    }
                    break;
                default:
                    break;
            }
        })
        return totalDiscount.toFixed(2);
    }

    const handleSelectAddon = async (service: any, isAdding: boolean) => {
        let currentAddedAddons = [...selectedAddon]
        if (isAdding) {
            currentAddedAddons.push(service?.id)
        } else {
            currentAddedAddons = currentAddedAddons?.filter((item: any) => item != service?.id);
        }
        setSelectedAddon(currentAddedAddons);
    }

    const handlePackageSelect = (service: any) => {
        if (proposalDetails?.engagement_data?.find((item: any) => item?.email == currentUserEmail)?.signed_at) return;
        setSelectedPackage(service);
        const hasAddOns = service?.services?.some((item: any) => item.is_optional);
        const visibleSteps = ALL_STEPS.filter((step) => {
            if (step === "Add-ons") return hasAddOns;
            return true;
        });
        if (visibleSteps?.length > 0) {
            setProposalSteps(visibleSteps);
        }
        setSelectedAddon([]);
    }

    const getDurationTypeLabel = (type: any) => {
        let currentType = durationTypes.find((item: any) => item.value == type);
        return currentType?.label
    }

    const getServicePriceLabel = (service: any) => {
        switch (service?.service_billing_type) {
            case 'RECURRING':
                return `Billed ${`every ${getDurationTypeLabel(service?.service_duration_type)}`}`
            case 'ONE_OFF':
            case 'DEPOSIT':
                return `Billed on ${service?.service_billing_on == 'ACCEPTANCE' ? 'acceptance' : service?.service_billing_on == 'SPECIFIC_DATE' ? (service?.service_billing_start_date ? format(service?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'completion'}`
            default:
                return '';
        }
    }

    const getServiceEndDate = (startDate: any, duration: any, type: any) => {
        switch (type) {
            case 'DAYS':
                return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth(), new Date(startDate).getDate() + duration);
            case 'WEEKS':
                return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth(), new Date(startDate).getDate() + (duration * 7));
            case 'MONTHS':
                return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth() + parseFloat(duration || 0), new Date(startDate).getDate());
            case 'YEARS':
                return new Date(new Date(startDate).getFullYear() + duration, new Date(startDate).getMonth(), new Date(startDate).getDate());
            default:
                return '';
        }
    }

    const getEmbedUrl = (videoUrl: any) => {
        if (!videoUrl) return null;

        // YouTube
        if (videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be")) {
            let videoId = "";
            if (videoUrl.includes("v=")) {
                videoId = videoUrl.split("v=")[1]?.split("&")[0];
            } else if (videoUrl.includes("youtu.be/")) {
                videoId = videoUrl.split("youtu.be/")[1]?.split("?")[0];
            } else if (videoUrl.includes("/shorts/")) {
                videoId = videoUrl.split("/shorts/")[1]?.split("?")[0];
            }
            return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
        }

        // Vimeo
        if (videoUrl.includes("vimeo.com")) {
            const id = videoUrl.split("vimeo.com/")[1];
            return id ? `https://player.vimeo.com/video/${id}` : null;
        }

        // Loom
        if (videoUrl.includes("loom.com")) {
            const id = videoUrl.split("/share/")[1];
            return id ? `https://www.loom.com/embed/${id}` : null;
        }

        return null;
    };

    const getProposalData = async (proposalId: any, showLoading: boolean = true) => {
        try {
            setIsPageLoading(showLoading);
            await apiGet<any>(`/proposal/details?proposal_id=${proposalId}`).then(async (res) => {
                if (res.data.success) {
                    let newData = res.data.data;
                    if(newData?.status == 'AWAITING_ACCEPTANCE') {
                        await updateProposalStatus(proposalId);
                    }
                    setProposalDetails(newData);
                    setIsPageLoading(false);
                    let addedAddOns = newData?.proposal_services?.filter((item: any) => item.is_optional && item.add_on_included);
                    let currentAddedAddons = [...selectedAddon];
                    addedAddOns.forEach((item: any) => {
                        if (!currentAddedAddons.includes(item.id)) {
                            currentAddedAddons.push(item.id);
                        }
                    })
                    setSelectedAddon(currentAddedAddons);
                    let addedPackageServices = newData?.proposal_services?.filter((item: any) => item.package_name && item.package_name == newData?.selected_package_name);
                    if (addedPackageServices?.length > 0) {   
                        setSelectedPackage({
                            package_name: newData?.selected_package_name,
                            services: addedPackageServices
                        })
                    }
                    const hasBrochure = Boolean(newData?.content_pdf_data?.url);

                    const hasPackages = newData?.proposal_services?.some(
                        (item: any) => item.package_name
                    );

                    const hasAddOns = newData?.proposal_services?.some(
                        (item: any) => item.is_optional
                    );

                    const hasPayment = newData?.payment_required;

                    const visibleSteps = ALL_STEPS.filter((step) => {
                        if (step === "Brochure") return hasBrochure;
                        if (step === "Packages") return hasPackages;
                        if (step === "Add-ons") return hasAddOns;
                        if (step === "Payments") return hasPayment;
                        return true;
                    });

                    setProposalSteps(visibleSteps);
                }
            }).catch((err) => {
                setIsPageLoading(false);
                console.log('error in getting proposal data', err);
            })
        } catch (error) {
            setIsPageLoading(false);
            console.log('error in getting proposal data', error);
        }
    }

    const updateProposalStatus = async (proposalId: any) => {
        try {
            setIsPageLoading(true);
            await apiPost(`/proposal/update/status`, { proposal_ids: [proposalId], status: 'VIEWED' })
            .then((res) => {
                setIsPageLoading(false);
            })
            .catch((err) => {
                setIsPageLoading(false);
                console.log('error in updating proposal status', err);
            })
        } catch (error) {
            setIsPageLoading(false);
            console.log('error in updating proposal status', error);
        }
    }

    const handleThumbnailType = (type: string) => {
        setThumbnailType(type);
    }

    const handlePrevStep = () => {
        const prevStep = proposalSteps[proposalSteps.indexOf(currentProposalStep) - 1];
        setCurrentProposalStep(prevStep);
    }

    const handleNextStep = async () => {
        try {
            if (currentProposalStep === 'Review agreement' && !isCurrentUserSigned() && !previewMode) {
                setShowEngagementLetter(!showEngagementLetter);
                const params = new URLSearchParams(searchParams.toString());
                params.set('step', 'Engagement Letter');
                router.replace(`?${params.toString()}`, { scroll: false });
            } else {
                if (currentProposalStep == 'Add-ons' && !isCurrentUserSigned() && !previewMode) {
                    setAddonSaveLoading(true);
                    let allServices = proposalDetails?.proposal_services?.map((item: any) => {
                        if (selectedAddon.includes(item.id)) {
                            return {
                                ...item,
                                add_on_included: true,
                            }
                        } else {
                            return {
                                ...item,
                                add_on_included: false,
                            }
                        }                
                    });
                    let payload = {
                        proposal_id: proposalDetails?.id,
                        current_step: 'Services',
                        service_grand_total: proposalDetails?.service_total_amount,
                        service: allServices,
                    }
                    await apiPut<any>('/proposal', payload).then((res) => {
                        if (res.data.success) {
                            setAddonSaveLoading(false);
                            const params = new URLSearchParams(searchParams.toString());
                            const nextStep = proposalSteps[proposalSteps.indexOf(currentProposalStep) + 1];
                            setCurrentProposalStep(nextStep);
                            params.set('step', nextStep);
                            router.replace(`?${params.toString()}`, { scroll: false });
                        }
                    }).catch((err) => {
                        setAddonSaveLoading(false);
                        console.log('error in next step', err);
                    })
                } else if (currentProposalStep === 'Packages' && !isCurrentUserSigned() && !previewMode) {
                    setPackageSaveLoading(true);
                    let payload = {
                        proposal_id: proposalDetails?.id,
                        current_step: 'Services',
                        service_grand_total: proposalDetails?.service_total_amount,
                        service: proposalDetails?.proposal_services,
                        selected_package_name: selectedPackage?.package_name,
                    }
                    await apiPut<any>('/proposal', payload).then((res) => {
                        if (res.data.success) {
                            setPackageSaveLoading(false);
                            const params = new URLSearchParams(searchParams.toString());
                            const nextStep = proposalSteps[proposalSteps.indexOf(currentProposalStep) + 1];
                            setCurrentProposalStep(nextStep);
                            params.set('step', nextStep);
                            router.replace(`?${params.toString()}`, { scroll: false });
                        }
                    }).catch((err) => {
                        setPackageSaveLoading(false);
                        console.log('error in next step', err);
                    })
                } else {
                    const params = new URLSearchParams(searchParams.toString());
                    const nextStep = proposalSteps[proposalSteps.indexOf(currentProposalStep) + 1];
                    setCurrentProposalStep(nextStep);
                    params.set('step', nextStep);
                    router.replace(`?${params.toString()}`, { scroll: false });
                }
            }
        } catch (error) {
            setAddonSaveLoading(false);
            console.log('error in next step', error);
        }
    }

    const handleSignatureModal = () => {
        setSignature(finalSignData?.signature);
        setIsAgree(finalSignData?.signature !== '');
        setShowSignatureModal(!showSignatureModal);
    }

    const handleExitModal = () => {
        setShowExitModal(false);
        setShowEngagementLetter(false);
        const params = new URLSearchParams(searchParams.toString());
        params.delete('step');
        router.replace(`?${params.toString()}`, { scroll: false });
        setCurrentProposalStep('Review agreement');
    }

    const handleStayAndContinue = () => {
        setShowExitModal(false);
    }

    const handleCancelDecline = () => {
        setShowDeclineModal(false);
    }

    const handleDeclineSigning = async () => {
        try {
            handleFinishSigning(false, false);
        } catch (error) {
            console.log('error in declining signing', error);
        }
    }

    const checkValidSign = (value: any) => {
        const nameRegex = /^[A-Za-z\s]+$/;
        if (!value.trim() || value.trim() === '') {
            setSignatureError({ showError: true, message: 'Please enter your name' });
        }
        if (!nameRegex.test(value)) {
            setSignatureError({ showError: true, message: 'Please enter a valid name' });
        }
        if (nameRegex.test(value)) {
            setSignatureError({ showError: false, message: '' });
        }
    }

    const getClientIP = async () => {
        const res = await fetch("https://api.ipify.org?format=json");
        const data = await res.json();
        return data.ip;
    };

    const getFinalSignData = async (signature: any) => {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            const ip = await getClientIP();

            setFinalSignData({
                signature,
                signed_at: new Date(),
                ip_data: {
                    latitude,
                    longitude,
                    ip_address: ip
                }
            });
        });
    };


    const handleApplySignature = () => {
        getFinalSignData(signature);
        setShowSignatureModal(false);
        setSignatureError({ showError: false, message: '' });
    }

    const handleAgrementCheck = (value: any) => {
        setIsAgree(value);
    }

    const handleFinishSigning = async (is_download: boolean = false, is_acepted: boolean = true) => {
        try {
            if (finalSignData?.signature === '' && !is_download) return;
            if (!pdfRef.current) return;

            if (!is_download) {
                if (!is_acepted) {
                setDeclineLoading(true);
                } else {
                    setFinishLoading(true);
                }
            }
            const canvas = await html2canvas(pdfRef.current, {
                scale: 2,
                useCORS: true,
            });

            const pdf = new jsPDF("p", "mm", "a4");
            const pageWidth = 210;
            const pageHeight = 297;
            const topPadding = 10;
            const bottomPadding = 22;

            const usableHeightMm = pageHeight - topPadding - bottomPadding;

            const pxPerMm = canvas.width / pageWidth;
            const usableHeightPx = usableHeightMm * pxPerMm;

            let offsetY = 0;
            let page = 0;
            while (offsetY < canvas.height) {
                const pageCanvas = document.createElement("canvas");
                const pageCtx = pageCanvas.getContext("2d")!;

                pageCanvas.width = canvas.width;
                pageCanvas.height = Math.min(usableHeightPx, canvas.height - offsetY);

                pageCtx.drawImage(
                    canvas,
                    0,
                    offsetY,
                    canvas.width,
                    pageCanvas.height,
                    0,
                    0,
                    canvas.width,
                    pageCanvas.height
                );

                const imgData = pageCanvas.toDataURL("image/png");

                if (page > 0) pdf.addPage();

                const imgHeightMm = pageCanvas.height / pxPerMm;

                pdf.addImage(imgData, "PNG", 0, topPadding, pageWidth, imgHeightMm);

                offsetY += usableHeightPx;
                page++;
            }

            const pdfBlob = pdf.output("blob");
            if (is_download) {
                saveAs(pdfBlob, "engagement-letter.pdf");
            } else {
                await uploadPdf(pdfBlob, is_acepted);
            }
        } catch (error) {
            setFinishLoading(false);
            setDeclineLoading(false);
            console.log("error in signing", error);
        }
    };

    const uploadPdf = async (blob: Blob, is_acepted: boolean = true) => {
        try {
            const formData = new FormData();
            formData.append("file", blob, "engagement-letter.pdf");

            await apiPost<any>("/common/upload/files", formData).then((res) => {
                if (res.data.success) {
                    handleSaveEngagementLetter(res.data.files?.[0], is_acepted);
                }
            }).catch((err) => {
                setFinishLoading(false);
                setDeclineLoading(false);
                console.log('error in uploading pdf', err);
            });
        } catch (error) {
            setFinishLoading(false);
            setDeclineLoading(false);
            console.log('error in uploading pdf', error);
        }
    };

    const handleSaveEngagementLetter = async (pdfData: any, is_acepted: boolean = true) => {
        try {
            const params = new URLSearchParams(searchParams.toString());
            const proposal_id = params.get("proposal_id");
            let payload = {
                proposal_id: proposal_id,
                engagement_pdf_url: pdfData?.url,
                signature: finalSignData?.signature,
                ip_data: finalSignData?.ip_data,
                sign_status: is_acepted ? 'accepted' : 'declined',
                signed_user_email: currentUserEmail
            }
            await apiPost<any>("/proposal/sign", payload).then((res) => {
                if (res.data.success) {
                    toast.push({ message: "Engagement letter saved successfully", type: "success" });
                    setShowEngagementLetter(false);
                    const params = new URLSearchParams(searchParams.toString());
                    params.delete("step");
                    router.replace(`?${params.toString()}`, { scroll: false });
                    setCurrentProposalStep("Review agreement");
                    getProposalData(proposal_id, false);
                    setFinishLoading(false);
                    setDeclineLoading(false);
                }
            }).catch((err) => {
                setFinishLoading(false);
                setDeclineLoading(false);
                console.log('error in saving engagement letter', err);
            })
        } catch (error) {
            console.log('error in saving engagement letter', error);
            setFinishLoading(false);
            setDeclineLoading(false);
        }
    }

    const getPackageCardList = () => {
        if (proposalDetails?.proposal_services?.every((service: any) => service?.package_name)) {
            let groupByPackageName = groupBy(proposalDetails?.proposal_services, 'package_name');
            let packageCardList = [];
            for (const key in groupByPackageName) {
                packageCardList.push({
                    package_name: key,
                    services: groupByPackageName[key]
                });
            }
            if (!proposalDetails?.selected_package_name) {
                setSelectedPackage(packageCardList[0]);
            }
            return packageCardList;
        } else {
            return [];
        }
    }

    const getOptionalServices = (serviceList: any) => {
        let optionalServices = serviceList?.filter((service: any) => service.is_optional);
        return optionalServices;
    }

    const handleViewAddDoc = (doc: any, index: number) => {
        setSelectedDoc(doc);
        setSelectedDocIndex(index);
        setShowAddDocView(true);
    }

    const getSelectedServices = () => {
        let selectedServices: any = [];
        if (selectedPackage && selectedPackage?.services?.length > 0) {
            selectedServices = selectedPackage?.services?.filter((service: any) => !service?.is_optional);
            if (selectedAddon?.length > 0) {
                let addonServices = selectedPackage?.services?.filter((service: any) => selectedAddon?.includes(service?.id));
                selectedServices = [...selectedServices, ...addonServices];
            }
        } else {
            selectedServices = proposalDetails?.proposal_services?.filter((service: any) => !service?.is_optional);
        }
        return selectedServices;
    }

    const handleFinishSignAddDoc = async () => {
        try {
            const doc = selectedDoc;
            const fields: Field[] = doc?.fields;
            if (!addDocSignedValue || isEmpty(addDocSignedValue)) {
                toast.push({
                    message: "Please fill in all fields",
                    type: "error",
                })
                return;
            }
            if (addDocSignedValue && (Object.keys(addDocSignedValue)?.length !== fields?.length || Object.values(addDocSignedValue).some((val: any) => !val.value))) {
                toast.push({
                    message: "Please fill in all fields",
                    type: "error",
                })
                return;
            }
            setFinishSignInLoading(true);
            const bytes = await fetch(doc?.original_pdf_url).then(r => r.arrayBuffer());
            const pdfDoc = await PDFDocument.load(bytes);

            pdfDoc.registerFontkit(fontkit);

            const fontBytes = await fetch("/fonts/MoonDance-Regular.ttf").then(r =>
                r.arrayBuffer()
            );
            const signatureFont = await pdfDoc.embedFont(fontBytes);
            const helvetica = await pdfDoc.embedFont("Helvetica");

            fields?.forEach((field: any) => {
                const page = pdfDoc.getPage(field?.pageIndex);
                const value = addDocSignedValue[field?.id]?.value;
                if (!value) return;

                const y = page.getHeight() - field.y - field.height;

                if (field.type === "signature") {
                    page.drawText(value, {
                        x: field.x,
                        y: y + field.height / 3,
                        size: 28,
                        font: signatureFont,
                        color: rgb(0, 0, 0),
                    });
                } else {
                    page.drawText(value, {
                        x: field.x + 4,
                        y: y + field.height / 2,
                        size: 12,
                        font: helvetica,
                    });
                }
            });

            const finalBytes = await pdfDoc.save();
            const signedPdfFile = new File(
                [new Uint8Array(finalBytes)],
                `${selectedDoc?.originalName.split(".")[0]}_signed.pdf`,
                { type: "application/pdf" }
            );
            const formData = new FormData();
            formData.append("files", signedPdfFile);
            await apiPost<any>("/common/upload/files", formData)
                .then(async (res) => {
                    if (res.data.success) {
                        const proposal_id = searchParams.get("proposal_id");
                        const additionDocsPayload = [...proposalDetails?.addition_doc_urls]
                        additionDocsPayload[selectedDocIndex] = { ...selectedDoc, signed_pdf_url: res.data.files[0].url }
                        const payload = {
                            proposal_id,
                            addition_doc_urls: additionDocsPayload ?? [],
                            current_step: "Add. Docs."
                        }
                        await apiPut<any>("/proposal", payload).then(async (res) => {
                            if (res.data.success) {
                                toast.push({
                                    message: "Document signed successfully",
                                    type: "success",
                                })
                                setFinishSignInLoading(false);
                                await getProposalData(proposal_id, false);
                                setShowAddDocView(false)
                                setExpendAddDocs(true);
                                setExpendTerms(false);
                            } else {
                                setFinishSignInLoading(false);
                                toast.push({
                                    message: "Failed to sign document",
                                    type: "error",
                                })
                            }
                        }).catch((error: any) => {
                            setFinishSignInLoading(false);
                            console.log(error);
                            toast.push({
                                message: "Failed to sign document",
                                type: "error",
                            })
                        })
                    } else {
                        setFinishSignInLoading(false);
                        toast.push({
                            message: "Failed to sign document",
                            type: "error",
                        })
                    }
                }).catch(error => {
                    setFinishSignInLoading(false);
                    console.log(error);
                    toast.push({
                        message: "Failed to sign document",
                        type: "error",
                    })
                })
        } catch (error) {
            setFinishSignInLoading(false);
            console.log(error);
            toast.push({
                message: "Failed to sign document",
                type: "error",
            })
        }
    }

    const isAgrementSigned = () => {
        let isSigned = false;
        if (proposalDetails?.engagement_data?.every((item: any) => item?.signed_at)) {
            isSigned = true;
        }
        return isSigned;
    }

    const isAgrementDeclined = () => {
        let isDeclined = false;
        if (proposalDetails?.engagement_data?.some((item: any) => item?.sign_status == 'declined')) {
            isDeclined = true;
        }
        return isDeclined;
    }

    const isCurrentUserSigned = () => {
        let currentUserSigned = false;
        let currentUserSignData = proposalDetails?.engagement_data?.find((item: any) => item?.email == currentUserEmail);
        if (currentUserSignData?.signed_at) {
            currentUserSigned = true;
        }
        return currentUserSigned;
    }

    const getCurrentUserSignData = () => {
        let currentUserSignData = proposalDetails?.engagement_data?.find((item: any) => item?.email == currentUserEmail);
        return currentUserSignData;
    }

    const getOneOffAcceptanceBills = (validServices: any) => {
        let acceptanceServiceList: any = [];
        let totalBill = 0;
        validServices?.map((item: any) => {
            if ((item.service_billing_on == 'ACCEPTANCE' || item.service_billing_on == 'PROPOSAL_START') && item.service_billing_type == 'ONE_OFF') {
                acceptanceServiceList.push(item);
            }
        })
        acceptanceServiceList?.map((item: any) => {
            switch (item?.price_type) {
                case 'FIXED':
                    totalBill += item.price * item.quantity;
                    if (item?.discount) {
                        if (item?.discount_type == 'PERCENTAGE') {
                            totalBill -= (totalBill * item.discount) / 100;
                        } else {
                            totalBill -= item.discount;
                        }
                    }
                    break;
                case 'MINIMUM_PRICE':
                    totalBill += item.price;
                    if (item?.discount) {
                        if (item?.discount_type == 'PERCENTAGE') {
                            totalBill -= (totalBill * item.discount) / 100;
                        } else {
                            totalBill -= item.discount;
                        }
                    }
                    break;
                case 'PRICE_RANGE':
                    totalBill += item.price_range_start;
                    if (item?.discount) {
                        if (item?.discount_type == 'PERCENTAGE') {
                            totalBill -= (totalBill * item.discount) / 100;
                        } else {
                            totalBill -= item.discount;
                        }
                    }
                    break;
                default:
                    break;
            }
        })
        return totalBill;
    }

    const getDepositAcceptanceBills = (validServices: any) => {
        // let acceptanceServiceList: any = [];
        // let totalBill = 0;
        // let depositInServices = 0;
        // validServices?.map((item: any) => {
        //     if (item.service_billing_on == 'ACCEPTANCE') {
        //         acceptanceServiceList.push(item);
        //     }
        // })
        // acceptanceServiceList?.map((item: any) => {
        //     switch (item?.price_type) {
        //         case 'FIXED':
        //             totalBill += item.price * item.quantity;
        //             if (item?.discount) {
        //                 if (item?.discount_type == 'PERCENTAGE') {
        //                     totalBill -= (totalBill * item.discount) / 100;
        //                 } else {
        //                     totalBill -= item.discount;
        //                 }
        //             }
        //             break;
        //         case 'MINIMUM_PRICE':
        //             totalBill += item.price;
        //             if (item?.discount) {
        //                 if (item?.discount_type == 'PERCENTAGE') {
        //                     totalBill -= (totalBill * item.discount) / 100;
        //                 } else {
        //                     totalBill -= item.discount;
        //                 }
        //             }
        //             break;
        //         case 'PRICE_RANGE':
        //             totalBill += item.price_range_start;
        //             if (item?.discount) {
        //                 if (item?.discount_type == 'PERCENTAGE') {
        //                     totalBill -= (totalBill * item.discount) / 100;
        //                 } else {
        //                     totalBill -= item.discount;
        //                 }
        //             }
        //             break;
        //         default:
        //             break;
        //     }
        // })
        // acceptanceServiceList?.forEach((item: any) => {
        //     item?.services?.forEach((service: any) => {
        //         depositInServices += Number(service?.deposit_amount) || 0;
        //     })
        // })
        // return Number(totalBill) + Number(depositInServices);
        let depositInServices = 0;
        validServices?.forEach((item: any) => {
            if (item?.service_billing_type !== 'ONE_OFF') {
                depositInServices += Number(item?.deposit_amount) || 0;
            }
        })
        return Number(depositInServices);
    }

    const getReccAcceptanceBills = (validServices: any) => {
        let acceptanceServiceList: any = [];
        let totalBill = 0;
        validServices?.map((item: any) => {
            if (item.service_billing_on == 'ACCEPTANCE' && item.service_billing_type == 'RECURRING') {
                acceptanceServiceList.push(item);
            }
        })
        acceptanceServiceList?.map((item: any) => {
            switch (item?.price_type) {
                case 'FIXED':
                    totalBill += item.price * item.quantity;
                    if (item?.discount) {
                        if (item?.discount_type == 'PERCENTAGE') {
                            totalBill -= (totalBill * item.discount) / 100;
                        } else {
                            totalBill -= item.discount;
                        }
                    }
                    break;
                case 'MINIMUM_PRICE':
                    totalBill += item.price;
                    if (item?.discount) {
                        if (item?.discount_type == 'PERCENTAGE') {
                            totalBill -= (totalBill * item.discount) / 100;
                        } else {
                            totalBill -= item.discount;
                        }
                    }
                    break;
                case 'PRICE_RANGE':
                    totalBill += item.price_range_start;
                    if (item?.discount) {
                        if (item?.discount_type == 'PERCENTAGE') {
                            totalBill -= (totalBill * item.discount) / 100;
                        } else {
                            totalBill -= item.discount;
                        }
                    }
                    break;
                default:
                    break;
            }
        })
        return totalBill;
    }

    const handlePayment = () => {
        if (proposalDetails?.stripe_checkout_url) {
            window.location.href = proposalDetails?.stripe_checkout_url;
        }
    }
    useEffect(() => {
        if (!isLoaded) return;
        const params = new URLSearchParams(searchParams.toString());
        const clientToken = params.get("token");
        const client_id = params.get("client_id");
        const proposal_id = params.get("proposal_id");
        const emailId: any = params.get("email");
        setCurrentUserEmail(emailId);
        const isPreview = params.get("is_preview");
        setPreviewMode(isPreview == "true");
        let storedToken = Cookies.get("__client_session");
        if (storedToken) {
            setIsPageLoading(true);
            setActive({ session: storedToken })
                .then(() => {
                    if (proposal_id) {
                        getProposalData(proposal_id);
                    }
                    params.delete("token");
                    router.replace(`?${params.toString()}`, { scroll: false });
                }).catch((err) => {
                    console.log('error in setting active', err);
                });
        } else if (params && clientToken) {
            setIsPageLoading(true);
            try {
                setActive({ session: clientToken })
                    .then(() => {
                        Cookies.set("__client_session", clientToken);
                        Cookies.set("__client_id", client_id);
                        params.delete("token");
                        router.replace(`?${params.toString()}`, { scroll: false });
                        if (proposal_id) {
                            getProposalData(proposal_id);
                        }
                    }).catch((err) => {
                        setIsPageLoading(false);
                        console.log('error in setting active', err);
                    });
            } catch (error) {
                setIsPageLoading(false);
                console.log('error in setting active', error);
            }
        }
    }, [isLoaded]);

    useEffect(() => {
        const params = new URLSearchParams(searchParams.toString());
        const step = params.get("step");
        if (step && step == 'Engagement Letter') {
            setShowEngagementLetter(true);
        }
    }, [router])

    useEffect(() => {
        setPackageCardList(getPackageCardList());
    }, [proposalDetails])

    return (
        isPageLoading ?
            <Loader2 className="animate-spin absolute top-[50%] left-[50%]" />
            :
            !showEngagementLetter
                ?
                <>
                    {currentProposalStep === 'Splash Screen' ?
                        <div
                            style={applyBgStyle()}
                        >
                            <SplashScreenStep
                                proposalData={proposalDetails}
                                appliedColor={proposalDetails?.proposal_theme_data?.theme_color || '#375dfb'}
                                handleCurrentThemeStep={handleCurrentThemeStep}
                            />
                        </div>
                        :
                        <div className="bg-white h-full overflow-hidden">
                            <div className="flex justify-between items-center border-b border-[#E2E4E9] p-5 shadow-lg">
                                <div>
                                    {proposalDetails?.organization?.logo_url &&
                                        <img
                                            src={proposalDetails?.organization?.logo_url}
                                            alt="logo"
                                            width={100}
                                            height={100}
                                            className="w-9 h-9 rounded-full"
                                        />
                                    }
                                </div>
                                <div className="flex items-center">
                                    {proposalSteps?.map((step: any, stepIndex: any) => {

                                        if (step === "Brochure" && !proposalDetails?.content_pdf_data?.url) {
                                            return null;
                                        }

                                        if (step === 'Packages' && !proposalDetails?.proposal_services?.some((item: any) => item.package_name)) {
                                            return null;
                                        }

                                        if (step === 'Add-ons' && !proposalDetails?.proposal_services?.some((item: any) => item.is_optional)) {
                                            return null;
                                        }

                                        return (
                                            <div
                                                key={stepIndex}
                                                className="cursor-pointer text-[13px] h-full"
                                                onClick={() => handleCurrentThemeStep(step)}
                                            >
                                                <div
                                                    className={`flex items-center gap-2 text-[13px] ${currentProposalStep === step ? "text-[#1E1E1E]" : "text-[#868C98]"
                                                        }`}
                                                >
                                                    <div
                                                        className={`rounded-full w-5 h-5 p-[4px] text-[10px] flex items-center justify-center border ${currentProposalStep === step ? "text-white" : ""
                                                            }`}
                                                        style={{
                                                            backgroundColor:
                                                                currentProposalStep === step
                                                                    ? proposalDetails?.proposal_theme_data?.theme_color || '#375dfb'
                                                                    : "#fff",
                                                            borderColor:
                                                                currentProposalStep === step
                                                                    ? proposalDetails?.proposal_theme_data?.theme_color || '#375dfb'
                                                                    : "#E2E4E9",
                                                        }}
                                                    >
                                                        {stepIndex + 1}
                                                    </div>

                                                    {step}

                                                    {stepIndex !== proposalSteps.length - 1 && (
                                                        <ChevronRight size={14} className="text-[#868C98] mx-4" />
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div></div>
                            </div>
                            {isAgrementSigned() && !previewMode &&
                                <div className="p-3 bg-[#E8FDF6] border-b border-[#08A674] flex items-center gap-2">
                                    <span>This proposal has been accepted!</span>
                                    <span onClick={() => handleViewEngagementPdf()} className="text-[#5A51E7] cursor-pointer hover:text-[#423CAA]">View engagement letter.</span>
                                </div>
                            }
                            {previewMode &&
                                <div 
                                    className="p-3 flex items-center gap-2 border-b"
                                    style={{
                                        backgroundColor: lightenHex(proposalDetails?.proposal_theme_data?.theme_color || '#375dfb', 0.1),
                                        borderBottomColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb'
                                    }}
                                >
                                    <span className="font-[450] text-[13px]">Proposal Preview</span>
                                    <span className="text-[13px]">You are previewing what your client will see once this proposal has been sent.</span>
                                </div>
                            }
                            <div
                                style={applyBgStyle()}
                                className="h-[92vh] relative"
                            >
                                {previewMode && 
                                    <div className="absolute right-[20px] top-[10px]">
                                        <Button
                                            variant="default"
                                            size='sm'
                                            className="bg-[#E4E7F5] hover:bg-[#CED2E0] flex items-center gap-2 text-black group"
                                            onClick={() => handleRefreshPage()}
                                        >
                                            <RefreshCcw size={16} className="transform duration-500 ease-in-out group-hover:rotate-180" />
                                            <span className="text-[13px]">Refresh to see changes</span>
                                        </Button>
                                    </div>
                                }
                                <div className="py-10 px-[10rem] flex gap-6">
                                    <div className={`${currentProposalStep === 'Packages' ? 'w-[100%]' : 'w-[70%]'}`}>
                                        {currentProposalStep === 'Packages' ? 
                                            <div className="h-[75vh] overflow-auto pt-10">
                                                <PackageCards
                                                    proposalDetails={proposalDetails}
                                                    packageCardList={packageCardList}
                                                    getServicePriceLabel={getServicePriceLabel}
                                                    getServiceEndDate={getServiceEndDate}
                                                    getServicePriceValue={getServicePriceValue}
                                                    getIndivisualServicePriceValue={getIndivisualServicePriceValue}
                                                    handlePackageSelect={handlePackageSelect}
                                                    selectedPackage={selectedPackage}
                                                    getOptionalServices={getOptionalServices}
                                                />
                                            </div>
                                        :
                                            <div className="bg-white border border-[#E2E4E9] rounded-[10px] border-t-[10px] shadow-[0px_16px_32px_-12px_#585C5F1A]" style={{ borderTopColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}>
                                                <div className="flex items-center justify-between px-4 py-6 border-b border-[#E2E4E9]">
                                                    <span className="text-[13px] font-[450]">{proposalDetails?.message_from?.name}</span>
                                                    <span className="text-[#525866] text-[11px]">Starting on {proposalDetails?.contract_start_type == "ON_SPECIFIC_DATE" ? proposalDetails?.contract_start_date ? format(proposalDetails?.contract_start_date, 'dd/MM/yyyy') : '--' : 'acceptance'}</span>
                                                </div>
                                                {currentProposalStep === 'Introduction' &&
                                                    <IntroStep
                                                        proposalDetails={proposalDetails}
                                                        appliedColor={proposalDetails?.proposal_theme_data?.theme_color || '#375dfb'}
                                                        getEmbedUrl={getEmbedUrl}
                                                        handleThumbnailType={handleThumbnailType}
                                                        thumbnailType={thumbnailType}
                                                    />
                                                }
                                                {currentProposalStep === 'Brochure' &&
                                                    <BrochureStep
                                                        proposalDetails={proposalDetails}
                                                    />
                                                }
                                                {currentProposalStep === 'Services' &&
                                                    <ServicesStep
                                                        proposalDetails={proposalDetails}
                                                        selectedPackage={selectedPackage}
                                                    />
                                                }
                                                {currentProposalStep === 'Add-ons' &&
                                                    <AddOnsStep
                                                        proposalDetails={proposalDetails}
                                                        selectedPackage={selectedPackage}
                                                        getIndivisualServicePriceValue={getIndivisualServicePriceValue}
                                                        handleSelectAddon={handleSelectAddon}
                                                        selectedAddon={selectedAddon}
                                                        previewMode={previewMode}
                                                    />
                                                }
                                                {currentProposalStep === 'Pricing' &&
                                                    <PricingStep
                                                        proposalDetails={proposalDetails}
                                                        getServicePriceValue={getServicePriceValue}
                                                        getIndivisualServicePriceValue={getIndivisualServicePriceValue}
                                                        getServiceDiscount={getServiceDiscount}
                                                        getServicePriceLabel={getServicePriceLabel}
                                                        appliedColor={proposalDetails?.proposal_theme_data?.theme_color || '#375dfb'}
                                                        getServiceEndDate={getServiceEndDate}
                                                        selectedPackage={selectedPackage}
                                                        selectedAddon={selectedAddon}
                                                        getMinimumPrice={getMinimumPrice}
                                                        getDepositAmount={getDepositAmount}
                                                        getTotalDiscount={getTotalDiscount}
                                                        getOffedMinimumPrice={getOffedMinimumPrice}
                                                        getOneOffAcceptanceBills={getOneOffAcceptanceBills}
                                                        getDepositAcceptanceBills={getDepositAcceptanceBills}
                                                        getReccAcceptanceBills={getReccAcceptanceBills}
                                                    />
                                                }
                                                {currentProposalStep === 'Payments' &&
                                                    <PaymentStep
                                                        proposalDetails={proposalDetails}
                                                        handlePayment={handlePayment}
                                                    />
                                                }
                                                {currentProposalStep === 'Review agreement' &&
                                                    <TermsStep
                                                        proposalDetails={proposalDetails}
                                                        handleViewAddDoc={handleViewAddDoc}
                                                        selectedDoc={selectedDoc}
                                                        showAddDocView={showAddDocView}
                                                        setAddDocSignedValue={setAddDocSignedValue}
                                                        setExpendTerms={setExpendTerms}
                                                        expendTerms={expendTerms}
                                                        setExpendAddDocs={setExpendAddDocs}
                                                        expendAddDocs={expendAddDocs}
                                                        isCurrentUserSigned={isCurrentUserSigned}
                                                        getCurrentUserSignData={getCurrentUserSignData}
                                                        previewMode={previewMode}
                                                    />
                                                }
                                                {currentProposalStep === 'Next Step' &&
                                                    <NextStep
                                                        proposalDetails={proposalDetails}
                                                        isAgrementSigned={isAgrementSigned}
                                                        isAgrementDeclined={isAgrementDeclined}
                                                        previewMode={previewMode}
                                                    />
                                                }
                                            </div>
                                        }
                                        {showAddDocView ? 
                                            <div className={`flex mt-3 mb-3 justify-between`}>
                                                <Button
                                                    disabled={finishSignInLoading}
                                                    style={{ borderColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}
                                                    variant="default"
                                                    className="flex items-center gap-2 bg-white text-black border hover:bg-white"
                                                    onClick={() => setShowAddDocView(false)}
                                                >
                                                    <ChevronLeft size={14} />
                                                    {selectedDoc?.signed_pdf_url ? 'Back' : 'Cancel'}
                                                </Button>
                                                {!selectedDoc?.signed_pdf_url &&
                                                    <Button
                                                        disabled={finishSignInLoading || previewMode}
                                                        style={{ backgroundColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}
                                                        variant="default"
                                                        className="flex items-center gap-2"
                                                        onClick={() => handleFinishSignAddDoc()}
                                                    >
                                                        {finishSignInLoading && <Loader2 size={14} className="animate-spin" />}
                                                        {'Finish Signing'}
                                                    </Button>
                                                }
                                            </div>
                                            :
                                            <div className={`flex mt-3 ${currentProposalStep === 'Introduction' ? 'justify-end' : 'justify-between'}`}>
                                                {currentProposalStep !== 'Introduction' &&
                                                    <Button
                                                        style={{ borderColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}
                                                        variant="default"
                                                        className="flex items-center gap-2 bg-white text-black border hover:bg-white"
                                                        onClick={() => handlePrevStep()}
                                                    >
                                                        <ChevronLeft size={14} />
                                                        Back
                                                    </Button>}
                                                {currentProposalStep !== 'Next Step' &&
                                                    <Button
                                                        disabled={addonSaveLoading || packageSaveLoading}
                                                        style={{ backgroundColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}
                                                        variant="default"
                                                        className="flex items-center gap-2"
                                                        onClick={() => handleNextStep()}
                                                    >
                                                        {(addonSaveLoading || packageSaveLoading) && <Loader2 className="animate-spin" />}
                                                        {(currentProposalStep === 'Review agreement' && !isCurrentUserSigned() && !previewMode) ? 'Review Agreement' : 'Next'}
                                                        <ChevronRight size={14} />
                                                    </Button>
                                                }
                                            </div>
                                        }
                                    </div>
                                    {currentProposalStep !== 'Packages' &&
                                        <div className="w-[30%]">
                                        <div className="flex items-center gap-2">
                                            {proposalDetails?.organization?.logo_url &&
                                                <img
                                                    src={proposalDetails?.organization?.logo_url}
                                                    alt="Organization Logo"
                                                    className="w-12 h-12"
                                                />
                                            }
                                            <span className="text-[#101520] font-[450]">{proposalDetails?.organization?.organization_name}</span>
                                        </div>
                                        <div className="mt-5">
                                            <span className="text-[10px] text-[#868C98] font-[500]">LIST OF SIGNATORIES</span>
                                            {proposalDetails?.client?.client_contacts?.length > 0 &&
                                                <div className="border border-[#E2E4E9] rounded-[10px] p-4 bg-white mt-2 flex flex-col gap-2">
                                                    {proposalDetails?.client?.client_contacts?.map((contact: any, index: number) => (
                                                        <div key={index} className="flex items-center gap-2">
                                                            <span className="bg-[#EFEFEF] text-[#525866] text-[11px] rounded-full h-[24px] w-[24px] flex items-center justify-center">{getFirstNameInitials(contact?.contact_name)}</span>
                                                            <span className="text-[11px] font-[500]">{contact?.contact_name}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            }
                                        </div>
                                        <div className="mt-5">
                                            <span className="text-[10px] text-[#868C98] font-[500]">SENDER</span>
                                            <div className="border border-[#E2E4E9] rounded-[10px] p-4 bg-white mt-2 flex flex-col gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="bg-[#EFEFEF] text-[#525866] text-[11px] rounded-full h-[24px] w-[24px] flex items-center justify-center">{getFirstNameInitials(proposalDetails?.sent_by_user ? `${proposalDetails?.sent_by_user?.first_name} ${proposalDetails?.sent_by_user?.last_name}` : `${proposalDetails?.updated_by_user?.first_name} ${proposalDetails?.updated_by_user?.last_name}`)}</span>
                                                    <span className="text-[11px] font-[450]">{proposalDetails?.sent_by_user ? `${proposalDetails?.sent_by_user?.first_name} ${proposalDetails?.sent_by_user?.last_name}` : `${proposalDetails?.updated_by_user?.first_name} ${proposalDetails?.updated_by_user?.last_name}`}</span>
                                                </div>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <Mail size={14} className="text-[#868C98]" />
                                                    <span className="text-[11px] text-[#525866] font-[350]">{proposalDetails?.sent_by_user ? proposalDetails?.sent_by_user?.email : proposalDetails?.updated_by_user?.email}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Phone size={14} className="text-[#868C98]" />
                                                    <span className="text-[11px] text-[#525866] font-[350]">{proposalDetails?.sent_by_user ? proposalDetails?.sent_by_user?.phone || '--' : proposalDetails?.updated_by_user?.phone || '--'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>}
                                </div>
                                <div className="absolute bottom-6 left-[44%] flex items-center gap-1 mt-3 ms-12">
                                    <span className="text-[#525866] text-[13px]">Powered by</span>
                                    <img
                                        src="/assets/login/sole-practice-logo.svg"
                                        alt="Logo"
                                        className="h-8"
                                    />
                                </div>
                            </div>
                        </div>
                    }
                </>
                :
                <>
                    <Dialog open={showSignatureModal} onOpenChange={handleSignatureModal}>
                        <DialogTitle></DialogTitle>
                        <DialogContent isClosable={false} className="w-[350px] p-0">
                            <div className="flex flex-col items-start gap-1 p-4">
                                <Label className="text-[14px] font-[500]">Add Your Signature</Label>
                                <span className="text-[#525866] text-[12px] text-center">Type your full legal name below.</span>
                            </div>
                            <div className="px-4">
                                <Input
                                    type="text"
                                    placeholder="Type you name here..."
                                    className="w-full proposal-signature-input"
                                    value={signature}
                                    onBlur={(e) => checkValidSign(e.target.value)}
                                    onChange={(e) => setSignature(e.target.value)}
                                />
                                {signatureError?.showError &&
                                    <span className="text-[#FF0000] text-[12px]">{signatureError?.message}</span>
                                }
                            </div>
                            <div className="p-4 flex items-start gap-2">
                                <Checkbox
                                    id="is_agree"
                                    checked={isAgree}
                                    onCheckedChange={(value) => handleAgrementCheck(value)}
                                    className="mt-1"
                                />
                                <Label htmlFor="is_agree" className="text-[13px] text-[#525866]">I agree to sign this  electronically and understand that this signature is legally binding.</Label>
                            </div>
                            <DialogFooter className="border-t border-[#E2E4E9] py-4 px-5 flex justify-between">
                                <Button
                                    onClick={handleSignatureModal}
                                    variant="secondaryoutline"
                                    className="w-full"
                                    size='sm'
                                >
                                    Cancel
                                </Button>
                                <Button
                                    disabled={!isAgree || !signature || signatureError?.showError}
                                    style={{
                                        backgroundColor: (!isAgree || !signature || signatureError?.showError) ? '#E2E4E9' : proposalDetails?.proposal_theme_data?.theme_color || '#375dfb',
                                        borderColor: (!isAgree || !signature || signatureError?.showError) ? '#E2E4E9' : proposalDetails?.proposal_theme_data?.theme_color || '#375dfb'
                                    }}
                                    onClick={handleApplySignature}
                                    variant="default"
                                    className={`w-full border ${(!isAgree || !signature) ? 'text-[##CDD0D5] border-[#E2E4E9]' : 'text-white'}`}
                                    size='sm'
                                >
                                    {'Apply Signature'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Dialog open={showExitModal} onOpenChange={handleStayAndContinue}>
                        <DialogTitle></DialogTitle>
                        <DialogContent isClosable={false} className="w-[350px] p-0">
                            <div className="flex flex-col items-center gap-2 p-4">
                                <div className="bg-[#FDEDF0] p-2 rounded-[10px]">
                                    <MessageCircleQuestionMark color="#F44336" size={16} />
                                </div>
                                <Label className="text-[14px] font-[500]">Leave signing?</Label>
                                <span className="text-[#525866] text-[12px] text-center">{`You haven’t signed any documents yet. Your changes will not be saved.`}</span>
                            </div>
                            <DialogFooter className="border-t border-[#E2E4E9] py-4 px-5 flex justify-between">
                                <Button
                                    onClick={handleExitModal}
                                    variant="secondaryoutline"
                                    className="w-full"
                                >
                                    Exit Signing
                                </Button>
                                <Button
                                    style={{ backgroundColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}
                                    onClick={handleStayAndContinue}
                                    variant="default"
                                    className={`w-full`}
                                >
                                    {'Stay & Continue'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Dialog open={showDeclineModal} onOpenChange={handleCancelDecline}>
                        <DialogTitle></DialogTitle>
                        <DialogContent isClosable={false} className="w-[350px] p-0">
                            <div className="flex flex-col items-center gap-2 p-4">
                                <div className="bg-[#FDEDF0] p-2 rounded-[10px]">
                                    <X color="#F44336" size={16} />
                                </div>
                                <Label className="text-[14px] font-[500]">Decline signing?</Label>
                                <span className="text-[#525866] text-[12px] text-center">{`You are declining to sign these documents.  This action cannot be undone.`}</span>
                            </div>
                            <DialogFooter className="border-t border-[#E2E4E9] py-4 px-5 flex justify-between">
                                <Button
                                    onClick={handleCancelDecline}
                                    variant="secondaryoutline"
                                    className="w-full"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleDeclineSigning}
                                    variant="danger"
                                    className={`w-full`}
                                >
                                    {'Decline & Exit'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <div className="bg-white h-full overflow-hidden relative">
                        <div className="flex justify-between items-center border-b border-[#E2E4E9] p-5 shadow-lg">
                            <div className="flex items-center gap-2 w-full">
                                {proposalDetails?.organization?.logo_url &&
                                    <img
                                        src={proposalDetails?.organization?.logo_url}
                                        alt="logo"
                                        width={100}
                                        height={100}
                                        className="w-9 h-9 rounded-full"
                                    />
                                }
                                <div className="font-[450]">{proposalDetails?.organization?.organization_name}</div>
                            </div>
                            <div className="font-[500] text-[14px] w-full ms-8">Proposal Acceptance</div>
                            <div className="flex items-center gap-2 w-50">
                                <Button
                                    disabled={finishLoading || declineLoading}
                                    onClick={() => handleFinishSigning(true)}
                                    variant="default"
                                    className="flex items-center gap-2 bg-[#F6F8FA] text-black border border-transparent hover:bg-[#F6F8FA] hover:border-[#E2E4E9]"
                                >
                                    <Download size={14} />
                                    Download PDF
                                </Button>
                                <Button
                                    disabled={finishLoading || declineLoading}
                                    onClick={() => setShowExitModal(true)}
                                    variant="default"
                                    className="flex items-center gap-2 bg-[#F6F8FA] text-black border border-transparent hover:bg-[#F6F8FA] hover:border-[#E2E4E9]"
                                >
                                    <X size={14} />
                                    Exit Signing
                                </Button>
                            </div>
                        </div>
                        <div className="bg-[#F6F8FA] h-[90vh] overflow-auto p-5">
                            <div className="w-[60vw] mx-auto bg-white shadow-md mb-[6rem]">
                                <div className="px-4 py-5 border-b border-[#E2E4E9]">
                                    <span>EngagementLetter.pdf</span>
                                </div>
                                <div className="px-[8rem] py-[5rem]">
                                    <div className="w-full flex justify-center items-center">
                                        <span className="font-[650] text-[15px]">ENGAGEMENT LETTER</span>
                                    </div>
                                    <p className="text-[13px] my-5">{'This Engegement Letter ("Agreement") is made between:'}</p>
                                    <div className="flex items-center gap-[8rem]">
                                        <div>
                                            <div className="font-[550]">Service Provider:</div>
                                            <div>{proposalDetails?.organization?.organization_name}</div>
                                            <div>{proposalDetails?.organization?.email}</div>
                                        </div>
                                        <div>
                                            <div className="font-[550]">Client:</div>
                                            <div>{proposalDetails?.client?.client_name}</div>
                                            <div>{proposalDetails?.client?.client_contacts?.[0]?.contact_email}</div>
                                        </div>
                                    </div>
                                    <hr className="border border-[#E2E4E9] my-5" />
                                    <div>
                                        <div className="font-[550] mt-4 mb-3"><span className="me-2">1.</span> Purpose of Engagement</div>
                                        <div className="">{`${proposalDetails?.organization?.organization_name} ("we", "us", "our") is engaged by ${proposalDetails?.client?.client_name} ("you", "your", "client") to provide professional advisory and consulting services as outlined in the accepted proposal titled ${proposalDetails?.proposal_name}.`}</div>
                                    </div>
                                    <div className="mt-3">
                                        <div className="font-[550] mt-4 mb-3"><span className="me-2">2.</span> Scope of Services</div>
                                        <div className="">{`The services to be provided include, but are not limited to:`}</div>
                                        <ul className="list-disc ms-4 my-2 leading-[2]">
                                            {getSelectedServices()?.map((service: any, idx: number) => ( 
                                                <li key={idx}>{service?.service_name}</li>
                                            ))}
                                        </ul>
                                        <div>{`The detailed scope, deliverables, and timelines are described in the Proposal Summary, which forms part of this Agreement.`}</div>
                                    </div>
                                    <div className="mt-3">
                                        <div className="font-[550] mt-4 mb-3"><span className="me-2">3.</span> Commencement and Term</div>
                                        <div>{`This engagement commences on date acceptance of this Engagement Letter`}</div>
                                        <ul className="list-disc ms-4 mt-2">
                                            <li>{`Remains valid until ${proposalDetails?.contract_end_date ? format(proposalDetails?.contract_end_date, 'dd MMMM yyyy') : ''}, unless terminated earlier.`}</li>
                                        </ul>
                                        <div className="mt-2">{`We will not act on any matters prior to acceptance unless agreed in writing.`}</div>
                                    </div>
                                    <div className="mt-3">
                                        <div className="font-[550] mt-4 mb-3"><span className="me-2">4.</span> Fees and Payment</div>
                                        <div>{`Fees will be charged in accordance with the pricing outlined in the accepted proposal.`}</div>
                                        <div>{`Invoices will be issued as agreed and are payable within the stayed payment terms.`}</div>
                                    </div>
                                    <div className="flex justify-end mt-3">
                                        <div
                                            className="flex flex-col gap-2 bg-[#FEF7EC] border border-[#F2AE40] p-4 rounded-[10px] w-[280px] cursor-pointer"
                                            onClick={() => handleSignatureModal()}
                                        >
                                            <span className="text-[10px] text-[#525866]">Signature</span>
                                            {finalSignData?.signature && finalSignData?.signature !== '' ?
                                                <span className="proposal-signature-input">{finalSignData?.signature}</span>
                                                :
                                                <span className="italic text-[13px]">Sign Here</span>
                                            }
                                        </div>
                                    </div>
                                </div>
                                {/* PDF Data */}
                                <div
                                    style={{
                                        position: "fixed",
                                        top: "-10000px",
                                        left: "-10000px",
                                        width: "210mm",
                                    }}
                                >
                                    <div ref={pdfRef} className="px-[8rem] py-[5rem]">
                                        <div className="w-full flex justify-center items-center">
                                            <span className="font-[650] text-[15px]">ENGAGEMENT LETTER</span>
                                        </div>
                                        <p className="text-[13px] my-5">{'This Engegement Letter ("Agreement") is made between:'}</p>
                                        <div className="flex items-center gap-[8rem]">
                                            <div>
                                                <div className="font-[550]">Service Provider:</div>
                                                <div>{proposalDetails?.organization?.organization_name}</div>
                                                <div>{proposalDetails?.organization?.email}</div>
                                            </div>
                                            <div>
                                                <div className="font-[550]">Client:</div>
                                                <div>{proposalDetails?.client?.client_name}</div>
                                                <div>{proposalDetails?.client?.client_contacts?.[0]?.contact_email}</div>
                                            </div>
                                        </div>
                                        <hr className="border border-[#E2E4E9] my-5" />
                                        <div>
                                            <div className="font-[550] mt-4 mb-3"><span className="me-2">1.</span> Purpose of Engagement</div>
                                            <div className="">{`${proposalDetails?.organization?.organization_name} ("we", "us", "our") is engaged by ${proposalDetails?.client?.client_name} ("you", "your", "client") to provide professional advisory and consulting services as outlined in the accepted proposal titled ${proposalDetails?.proposal_name}.`}</div>
                                        </div>
                                        <div className="mt-3">
                                            <div className="font-[550] mt-4 mb-3"><span className="me-2">2.</span> Scope of Services</div>
                                            <div className="">{`The services to be provided include, but are not limited to:`}</div>
                                            <ul className="list-disc ms-4 my-2 leading-[2]">
                                                {getSelectedServices()?.map((service: any, idx: number) => ( 
                                                    <li key={idx}>{service?.service_name}</li>
                                                ))}
                                            </ul>
                                            <div>{`The detailed scope, deliverables, and timelines are described in the Proposal Summary, which forms part of this Agreement.`}</div>
                                        </div>
                                        <div className="mt-3">
                                            <div className="font-[550] mt-4 mb-3"><span className="me-2">3.</span> Commencement and Term</div>
                                            <div>{`This engagement commences on date acceptance of this Engagement Letter`}</div>
                                            <ul className="list-disc ms-4 mt-2">
                                                <li>{`Remains valid until ${proposalDetails?.contract_end_date ? format(proposalDetails?.contract_end_date, 'dd MMMM yyyy') : ''}, unless terminated earlier.`}</li>
                                            </ul>
                                            <div className="mt-2">{`We will not act on any matters prior to acceptance unless agreed in writing.`}</div>
                                        </div>
                                        <div className="mt-3">
                                            <div className="font-[550] mt-4 mb-3"><span className="me-2">4.</span> Fees and Payment</div>
                                            <div>{`Fees will be charged in accordance with the pricing outlined in the accepted proposal.`}</div>
                                            <div>{`Invoices will be issued as agreed and are payable within the stayed payment terms.`}</div>
                                        </div>
                                        <div className="mt-3">
                                            <div className="font-[550] mt-4 mb-3"><span className="me-2">5.</span> Client Responsibilities</div>
                                            <div>{`Both parties agree to keep confidential all information outlined during course of this engagement, except where disclosure is required by law or professional obligations`}</div>
                                        </div>
                                        <div className="flex flex-col gap-2 mt-[20rem]">
                                            {proposalDetails?.engagement_data?.map((item: any, idx: number) => (
                                                <div key={idx} className="border border-l-[4px] border-[#E2E4E9] p-4 flex flex-col gap-3" style={{ borderLeftColor: item?.email == currentUserEmail && finalSignData?.signed_at ? proposalDetails?.proposal_theme_data?.theme_color : item?.signed_at ? '#2D9F75' : proposalDetails?.proposal_theme_data?.theme_color }}>
                                                    <div className="flex items-center gap-2 w-[65%]">
                                                        <div className="me-2 text-[#9CA3AF] text-[13px] w-[30%] text-end">Signatory</div>
                                                        <div className="border border-[#E2E4E9] w-full p-2 text-[13px]">{item?.signatory_name}</div>
                                                    </div>
                                                    {(item?.email == currentUserEmail && finalSignData?.signed_at) ?
                                                        <>
                                                            <div className="flex items-center gap-2 w-[65%]">
                                                                <div className="me-2 text-[#9CA3AF] text-[13px] w-[30%] text-end">Signed</div>
                                                                <div className="border border-[#E2E4E9] w-full px-2 text-[13px] relative h-[50px]">
                                                                    <span className="proposal-signature-input-pdf absolute bottom-[13px]">{finalSignData?.signature}</span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 w-[65%]">
                                                                <span className="me-2 text-[#9CA3AF] text-[13px] w-[30%] text-end">Time</span>
                                                                <div className="border border-[#E2E4E9] w-full p-2 text-[13px]">
                                                                    {finalSignData?.signed_at ? format(finalSignData?.signed_at, 'eeee, MMMM dd, yyyy hh:mm a') : ''}
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 w-[65%]">
                                                                <span className="me-2 text-[#9CA3AF] text-[13px] w-[30%] text-end">IP Address</span>
                                                                <div className="border border-[#E2E4E9] w-full p-2 text-[13px]">
                                                                    {finalSignData?.ip_data?.ip_address}
                                                                </div>
                                                            </div>
                                                        </>
                                                    :
                                                    item?.signed_at ?
                                                        <>
                                                            <div className="flex items-center gap-2 w-[65%]">
                                                                <div className="me-2 text-[#9CA3AF] text-[13px] w-[30%] text-end">Signed</div>
                                                                <div className="border border-[#E2E4E9] w-full px-2 text-[13px] relative h-[50px]">
                                                                    <span className="proposal-signature-input-pdf absolute bottom-[13px]">{item?.signature}</span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 w-[65%]">
                                                                <span className="me-2 text-[#9CA3AF] text-[13px] w-[30%] text-end">Time</span>
                                                                <div className="border border-[#E2E4E9] w-full p-2 text-[13px]">
                                                                    {item?.signed_at ? format(item?.signed_at, 'eeee, MMMM dd, yyyy hh:mm a') : ''}
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 w-[65%]">
                                                                <span className="me-2 text-[#9CA3AF] text-[13px] w-[30%] text-end">IP Address</span>
                                                                <div className="border border-[#E2E4E9] w-full p-2 text-[13px]">
                                                                    {item?.ip_data?.ip_address}
                                                                </div>
                                                            </div>
                                                        </>
                                                    :
                                                        <>
                                                            <div className="flex items-center gap-2 w-[65%]">
                                                                <span className="me-2 text-[#9CA3AF] text-[13px] w-[30%] text-end">Status</span>
                                                                <div className={`border border-[#E2E4E9] w-full p-2`}>
                                                                    <div className={`p-2 text-[13px] flex items-center gap-1 ${item?.sign_status == 'pending' ? 'bg-[#E6F0FE]' : 'bg-[#FDEDF0]'}`}>
                                                                        {item?.sign_status == 'pending' ? <Info size={14} className="text-[#6366F3]" /> : <CircleX size={14} className="text-[#F87171]" />}
                                                                        {item?.sign_status == 'pending' ? `Proposal still requires signature from ${item?.signatory_name}` : `Proposal declined by ${item?.signatory_name}`}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </>
                                                    }
                                                    <div>{item?.description}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="absolute bottom-0 bg-white flex gap-2 w-full justify-end items-center border-t border-[#E2E4E9] p-5">
                            <Button
                                onClick={() => setShowDeclineModal(true)}
                                disabled={finishLoading || declineLoading}
                                variant="default"
                                className="flex items-center border border-transparent gap-2 bg-[#F6F8FA] text-black hover:bg-[#F6F8FA] hover:border-[#E2E4E9]"
                            >
                                {declineLoading ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
                                Decline & Exit
                            </Button>
                            <Button
                                disabled={finishLoading || declineLoading}
                                style={{ backgroundColor: finalSignData?.signature ? (proposalDetails?.proposal_theme_data?.theme_color || '#375dfb') : '#F6F8FA' }}
                                variant="default"
                                className={`flex items-center gap-2 bg-[#F6F8FA] hover:bg-[#F6F8FA] ${finalSignData?.signature ? 'text-white' : 'text-[#CDD0D5] cursor-not-allowed border border-[#E2E4E9]'}`}
                                onClick={() => handleFinishSigning()}
                            >
                                {finishLoading && <Loader2 size={14} className="animate-spin" />}
                                Finish Signing
                            </Button>
                        </div>
                    </div>
                </>

    );
}