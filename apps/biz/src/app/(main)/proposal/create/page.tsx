"use client";

import { Button, Checkbox, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Drawer, DrawerContent, DrawerHeader, DrawerTitle, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, getFullName, Input, Label, LabelInput, useToast } from "@spmfrontend/ui-components";
import { ChevronLeft, ChevronRight, Dot, Eye, FileText, Loader2, PenLine, Plus, Save, Search, Trash2 } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import countryList from 'country-list';
import GeneralStep from "../GeneralStep";
import AddClientDrawer from "../../common/CommonDrawer/AddClientDrawer";
import IntroductionStep from "../IntroductionStep";
import ImageUploadModal from "../../common/CommonDrawer/ImageUploadModal";
import BrochureUploadModal from "../../common/CommonDrawer/BrochureUploadModal";
import VideoLinkModal from "../../common/CommonDrawer/VideoLinkModal";
import ServicesStep from "../ServicesStep";
import { DragEndEvent } from "@dnd-kit/core";
import { format } from "date-fns";
import TermsAndSign from "../TermsAndSign";
import NextStep from "../NextStep";
import SaveTemplateDrawer from "../../common/CommonDrawer/SaveTemplateDrawer";
import NotificationStep from "../NotificationStep";
import { getLexicalTextLength, isLexicalEmpty, isValidMail, lightenHex } from "@/lib/utils";
import ThemeStep from "../ThemeStep";
import { apiDelete, apiGet, apiPost, apiPut } from "@/app/helper/api";
import { useDataStore } from "@/app/store/data.store";
import { useAuthStore } from "@/app/store";
import Cookies from 'js-cookie';
import { useRouter, useSearchParams } from "next/navigation";
import { v4 as uuidv4 } from 'uuid';
import AdditionalDocStep, { AdditionalDocStepRef } from "../AdditionDocStpe";
import { groupBy } from 'lodash';
import { initialIntroEditorValue, initialMailNotifiEditorValue, initialNextStepsEditorValue, initialTermsEditorValue } from "../../common/DefaultEditorValues";
import * as yup from 'yup';
import { PaymentStep } from "../PaymentStep";
import AddService from "../AddService";
import { initialFormData } from "../services/ServiceFormData";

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

type Step = "General" | "Introduction" | "Services" | "Add. Docs." | "Payments" | "Terms & Sign" | "Next Step" | "Theme" | "Notification";

const defaultThemeSteps = [
    'Splash Screen',
    'Introduction',
    'Services',
    'Pricing',
    'Terms',
    'Next Step'
]

const stepOrder: Step[] = [
    "General",
    "Introduction",
    "Services",
    "Add. Docs.",
    "Payments",
    "Terms & Sign",
    "Next Step",
    "Theme",
    'Notification'
];

const defaultColors = [
    '#EB1E3D',
    '#F47322',
    '#F8D640',
    '#19BC5A',
    '#0EB5B8',
    '#17ACE2',
    '#8E25F7',
    '#F725C9'
]

const durationTypes = [
    { label: 'Days', value: 'DAYS' },
    { label: 'Weeks', value: 'WEEKS' },
    { label: 'Months', value: 'MONTHS' },
    { label: 'Years', value: 'YEARS' }
]

const contractLengthOptions = [
    { label: '1 Month', value: '1' },
    { label: '3 Month', value: '3' },
    { label: '6 Month', value: '6' },
    { label: '12 Month', value: '12' },
    { label: '24 Month', value: '24' },
    { label: '36 Month', value: '36' },
    { label: 'Custom', value: 'custom' }
]

const contactSchema = [
    {
        salutation: '',
        contact_name: '',
        contact_email: '',
        phone: '',
        phone_code: '+61',
        addressee: '',
        is_expended: false,
        is_primary: true,
        order: 1
    }
]

const ClientDataSchema = {
    client_name: '',
    partner_id: null,
    manager_id: null,
    fy_end_day: '',
    fy_end_month: '',
    groups: '',
    tags: [],
    notes: '',
    company_info: {
        business_structure: '',
        gst_registered: '',
        tax_number: '',
        company_number: '',
        phone_code: '+61',
        phone: '',
        fax: '',
        website: '',
        is_postal_address: false,
        same_as_client: false,
        primary_address: {
            country: '',
            city: '',
            state: '',
            zip: '',
            address: '',
        },
        secondary_address: {
            country: '',
            city: '',
            state: '',
            zip: '',
            address: '',
        },
    },
}

const initialServiceSettingData = {
    type: 'RECURRING',
    duration_type: 'MONTHS',
    duration: 1,
    billing_on: 'ACCEPTANCE',
    billing_start_date: Date.now(),
}

const billing_modes = [
    { value: 'AUTOMATIC', label: 'Automatic' },
    { value: 'MANUAL', label: 'Manual' },
    { value: 'NOT_BILLED', label: 'Not Billed' }
]

const price_types = [
    { value: 'FIXED', label: 'Fixed' },
    { value: 'UNIT_PRICE', label: 'Unit Price' },
    { value: 'MINIMUM_PRICE', label: 'Minimum Price' },
    { value: 'PRICE_RANGE', label: 'Price Range' },
    { value: 'INCLUDED', label: 'Included' }
]

const discount_types = [
    { value: 'PERCENTAGE', label: '%' },
    { value: 'FIXED', label: '$' }
]

const price_charge_types = [
    { value: 'PER_DAY', label: 'Per Day' },
    { value: 'PER_WEEK', label: 'Per Week' },
    { value: 'PER_MONTH', label: 'Per Month' },
    { value: 'PER_YEAR', label: 'Per Year' }
]

const initialIntroTempData = {
    template_type: 'INTRODUCTION',
    template_name: '',
    description: null,
    lexical_content: '',
    html_content: '',
    image_data: null,
    video_data: null,
    pdf_data: null,
}

const initialTermsTempData = {
    template_type: 'TERMS',
    template_name: '',
    description: null,
    lexical_content: '',
    html_content: ''
}

const initialNxtStpTempData = {
    template_type: 'NEXT',
    template_name: '',
    description: null,
    lexical_content: '',
    html_content: ''
}

const initialEmailTempData = {
    template_type: 'EMAIL',
    template_name: '',
    description: null,
    lexical_content: '',
    html_content: ''
}

export default function ProposalCreatePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const customfetch = useDataStore((s: any) => s.fetch);
    const cache = useDataStore((s: any) => s.cache);
    const storedOrgId = useAuthStore((s: any) => s.orgId);
    const credEntry = cache["credentials"];
    const orgClientList = cache["clientList"];
    const bussinessUserList = cache["userList"];
    const serviceList = cache["serviceList"];
    const proposalList = cache["proposalList"];
    let toast = useToast();
    const [proposalId, setProposalId] = useState('');
    const [proposalData, setProposalData] = useState<any>();
    const [proposalDetails, setProposalDetails] = useState<any>();
    const [externalClientList, setExternalClientList] = useState([]);
    const [internalClientOptions, setInternalClientOptions] = useState([]);
    const [xeroClientOptions, setXeroClientOptions] = useState([]);
    const [hubspotClientOptions, setHubspotClientOptions] = useState([]);
    const [businessUserOptions, setBusinessUserOptions] = useState([]);
    const [clientUserOptions, setClientUserOptions] = useState([]);
    const [disconnectLoading, setDisconnectLoading] = useState(false);
    const [discardLoading, setDiscardLoading] = useState(false);
    const [countryOptions, setCountryOptions] = useState<{ value: string; label: string, flagCode: string }[]>([]);
    const [proposalStatus, setProposalStatus] = useState("Not Saved");
    const [currentStep, setCurrentStep] = useState<Step>("General");
    const [proposalTriggerType, setProposalTriggerType] = useState("ON_ACCEPTANCE");
    const [proposalStartDate, setProposalStartDate] = useState<Date | undefined>(new Date());
    const [serviceBillingDate, setServiceBillingDate] = useState<Date | undefined>(new Date());
    const [proposalCreateLoading, setProposalCreateLoading] = useState(false);
    const [introSaveLoading, setIntroSaveLoading] = useState(false);
    const [serviceDataLoading, setServiceDataLoading] = useState(false);
    const [additionalDocLoading, setAdditionalDocLoading] = useState(false);
    const [termsDataLoading, setTermsDataLoading] = useState(false);
    const [nextStepLoading, setNextStepLoading] = useState(false);
    const [themeLoading, setThemeLoading] = useState(false);
    const [notificationLoading, setNotificationLoading] = useState(false);
    const [sendProposalLoading, setSendProposalLoading] = useState(false);
    const [saveDraftLoading, setSaveDraftLoading] = useState(false);
    const [proposalDataLoading, setProposalDataLoading] = useState(false);
    const [calendarOpen, setCalendarOpen] = useState(false)
    const [billingCalendarOpen, setBillingCalendarOpen] = useState(false)
    const [showAddClientDrawer, setShowAddClientDrawer] = useState(false);
    const [showAddServiceDrawer, setShowAddServiceDrawer] = useState(false);
    const [showAddIntroTempDrawer, setShowAddIntroTempDrawer] = useState(false);
    const [showAddTermsTempDrawer, setShowAddTermsTempDrawer] = useState(false);
    const [showAddNxtStpTempDrawer, setShowAddNxtStpTempDrawer] = useState(false);
    const [showEmailNotifiDrawer, setShowEmailNotifiDrawer] = useState(false);
    const [clientCurrentTab, setClientCurrentTab] = useState<'details' | 'company'>('details');
    const [showClientMoreDetails, setShowClientMoreDetails] = useState(false);
    const [generalData, setGeneralData] = useState<Record<string, any>>({
        proposal_name: 'Untitled Proposal',
        client_id: null,
        is_auto_expire: false,
        expire_in_days: 1,
        contract_start_type: 'ON_SPECIFIC_DATE',
        contract_start_date: new Date(),
        contract_length: '1',
        contract_custom_length: 1,
        contract_end_date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate())
    })
    const [generalDataError, setGeneralDataError] = useState<Record<string, any>>({
        proposal_name: { error: false, message: '' },
        client_id: { error: false, message: '' },
        expire_in_days: { error: false, message: '' },
    })
    const [introData, setIntroData] = useState<any>({
        message_from: '',
        template_id: null,
        content_image_data: { name: '', type: 'image', url: null },
        content_video_data: { name: '', type: 'video', url: null },
        content_pdf_data: { name: '', type: 'pdf', url: null },
    });
    const [introDataError, setIntroDataError] = useState<any>({
        message_from: { error: false, message: '' }
    })
    const [termsData, setTermsData] = useState<any>({
        template_id: null,
    })
    const [nxtStpData, setNxtStpData] = useState<any>({
        template_id: null,
    })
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
    const [openDialog, setOpenDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [clientData, setClientData] = useState<any>(ClientDataSchema);
    const [clientContactList, setClientContactList] = useState<any>(contactSchema);
    const [showDisconnectModal, setShowDisconnectModal] = useState({ show: false, id: null, name: '' });
    const [showDiscardDraft, setShowDiscardDraft] = useState(false);
    const [showPlatformModal, setShowPlatformModal] = useState(false);
    const [introEditorValue, setIntroEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [introTempEditorValue, setIntroTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [termsEditorValue, setTermsEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [termsTempEditorValue, setTermsTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [nxtStpEditorValue, setNxtStpEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [nxtStpTempEditorValue, setNxtStpTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [emailEditorValue, setEmailEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [emailTempEditorValue, setEmailTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [wtsappContentValue, setWtsappContentValue] = useState('');
    const [smsContentValue, setSmsContentValue] = useState('')
    const [currentNotificationTab, setCurrentNotificationTab] = useState('EMAIL');
    const [sendNotification, setSendNotification] = useState<any>({
        email: false,
        wtsapp: false,
        sms: false
    });
    const [recipientData, setRecipientData] = useState<any>({
        email: '',
        wtsapp: {
            countryCode: '+61',
            phoneNumber: '',
        },
        sms: {
            countryCode: '+61',
            phoneNumber: '',
        }
    });
    const [notificationError, setNotificationError] = useState<any>({
        emailEditor: { showError: false, message: '' },
        wtsappEditor: { showError: false, message: '' },
        smsEditor: { showError: false, message: '' },
    });
    const [recipientError, setRecipientError] = useState<any>({
        email: { showError: false, message: '' },
        wtsapp: { showError: false, message: '' },
        sms: { showError: false, message: '' },
    })
    const [addedRecipientList, setAddedRecipientList] = useState<any>({
        EMAIL: [],
        WHATSAPP: [],
        SMS: []
    });
    const [currentContentType, setCurrentContentType] = useState({
        image: { showModal: false },
        video: { showModal: false },
        brochure: { showModal: false }
    });
    const [uploadLoading, setUploadLoading] = useState({
        image: false,
        video: false,
        brochure: false
    })
    const [proposalTemplateList, setProposalTemplateList] = useState<any>([]);
    const [imageContentData, setImageContentData] = useState<{ file?: File;[key: string]: any } | null>(null);
    const [videoContentData, setVideoContentData] = useState('');
    const [brochureContentData, setBrochureContentData] = useState<{ file?: File;[key: string]: any } | null>(null);
    const [addServiceIndex, setAddServiceIndex] = useState(null);
    const [showServiceListModal, setShowServiceListModal] = useState(false);
    const [showPackageListModal, setShowPackageListModal] = useState(false);
    const [showPackageCreateModal, setShowPackageCreateModal] = useState(false);
    const [showServiceTypeModal, setShowServiceTypeModal] = useState(false);
    const [showAddPackageMenu, setShowAddPackageMenu] = useState(false);
    const [packCurrentTab, setPackCurrentTab] = useState<any>(null);
    const [addedPackageList, setAddedPackageList] = useState<any>([]);
    const [currentPackageName, setCurrentPackageName] = useState('');
    const [packageError, setPackageError] = useState<any>({
        showError: false, message: ''
    })
    const [oldPackageName, setOldPackageName] = useState('');
    const [isPackageEdit, setIsPackageEdit] = useState(false);
    const [selectedPacks, setSelectedPacks] = useState<any>([]);
    const [selectedServiceData, setSelectedServiceData] = useState<any>([]);
    const [currentSelectedService, setCurrentSelectedService] = useState<any>([]);
    const [servicesList, setServicesList] = useState<any>([]);
    const [packagesList, setPackagesList] = useState<any>([]);
    const [serviceSettingData, setServiceSettingData] = useState<any>(initialServiceSettingData);
    const [showClientCreateError, setShowClientCreateError] = useState<any>(false);
    const [clientCreateLoading, setClientCreateLoading] = useState<any>(false);
    const [stripeConnectLoading, setStripeConnectLoading] = useState<any>(false);
    const [stripeData, setStripeData] = useState<any>({});
    const additionalDocRef = useRef<AdditionalDocStepRef>(null);
    const [themeSteps, setThemeSteps] = useState<any>(defaultThemeSteps);
    const [addedColors, setAddedColors] = useState<string[]>([]);
    const [selectedColor, setSelectedColor] = useState<string>('#375dfb');
    const [appliedColor, setAppliedColor] = useState<string>('#375dfb');
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [colorMode, setColorMode] = useState('hex');
    const [currentThemeStep, setCurrentThemeStep] = useState('Splash Screen');
    const [selectedTemplateType, setSelectedTemplateType] = useState('dotted_template');
    const [thumbnailType, setThumbnailType] = useState('image');
    const [summaryExpend, setSummaryExpend] = useState({
        recurring: false,
        upcoming: false,
        variable: false,
        payable: false
    });
    const [saveTempLoading, setSaveTempLoading] = useState(false);
    const [introTempData, setIntroTempData] = useState<any>(initialIntroTempData);
    const [termsTempData, setTermsTempData] = useState<any>(initialTermsTempData);
    const [nxtStpTempData, setNxtStpTempData] = useState<any>(initialNxtStpTempData);
    const [emailTempData, setEmailTempData] = useState<any>(initialEmailTempData);

    const [introTempListOptions, setIntroTempListOptions] = useState<any>([]);
    const [termsTempListOptions, setTermsTempListOptions] = useState<any>([]);
    const [nxtStpTempListOptions, setNxtStpTempListOptions] = useState<any>([]);
    const [emailTempListOptions, setEmailTempListOptions] = useState<any>([]);
    const introEditorLoadedRef = useRef(false);
    console.log('introEditorLoadedRef', introEditorLoadedRef.current)
    const termsLoadedRef = useRef(false);
    const nxtStpLoadedRef = useRef(false);
    const emailLoadedRef = useRef(false);
    const [payData, setPayData] = useState({
        payment_required: false,
        pay_method: '',
    });

    const getStatusClass = () => {
        switch (proposalStatus) {
            case 'Not Saved':
                return 'text-[#F17B2C]';
            default:
                return '';
        }
    }

    const startOfFinancialYear = (date: Date) => {
        const year = date.getMonth() >= 6
            ? date.getFullYear()
            : date.getFullYear() - 1;

        return new Date(year, 6, 1);
    };

    const startOfNextFinancialYear = (date: Date) => {
        const thisFYStart = startOfFinancialYear(date);
        return new Date(thisFYStart.getFullYear() + 1, 6, 1);
    };

    const handleStartDateChange = (date: Date) => {
        setProposalStartDate(date);
    }

    const handleBillingDateChange = (date: Date) => {
        setServiceBillingDate(date);
    }

    const handleApplySelectedDate = () => {
        setGeneralData((prevData) => ({
            ...prevData,
            contract_start_date: proposalStartDate,
            contract_end_date: getContractEndDate(proposalStartDate, prevData.contract_length === 'custom' ? prevData.contract_custom_length : prevData.contract_length)
        }));
        setCalendarOpen(false);
    }

    const handleSelectBiingDate = () => {
        setServiceSettingData((prevData: any) => ({
            ...prevData,
            billing_start_date: serviceBillingDate
        }))
        setBillingCalendarOpen(false);
    }

    const handleCancelSelectedDate = () => {
        setProposalStartDate(generalData?.contract_start_date);
        setCalendarOpen(false);
    }

    const handleCancelBillingDate = () => {
        setServiceBillingDate(serviceSettingData?.billing_start_date);
        setBillingCalendarOpen(false);
    }

    const getContractEndDate = (startDate: any, value: any) => {
        return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth() + parseInt(value || 0), new Date(startDate).getDate())
    }

    const handleGeneralDataChange = (value: any, name: any) => {
        setGeneralDataError((prevData) => ({
            ...prevData,
            [name]: { showError: false, message: '' }
        }))
        setGeneralData((prevData) => ({
            ...prevData,
            [name]: value
        }));
        if (name == 'contract_length' && value !== 'custom') {
            setGeneralData((prevData) => ({
                ...prevData,
                contract_end_date: getContractEndDate(generalData.contract_start_date, value)
            }));
        }
    }

    const handleSelectProposalTemplate = (templateId: any) => {
        setGeneralData((prevData) => ({
            ...prevData,
            template_id: templateId
        }))
        getTemplateDetails(templateId);
    }

    const getTemplateDetails = async (templateId: any) => {
        setProposalDataLoading(true);
        await apiGet<any>(`template/proposal/details?template_id=${templateId}`).then((res) => {
            if (res.data.success) {
                mapTemplateData(res.data.data);
        }
        }).catch((err) => {
            setProposalDataLoading(false);
            console.log('===Error in getting template list===', err);
        })
    }

    const mapTemplateData = (data: any) => {
        let proposalData = data;
        setStripeData(proposalData?.stripeData);
        setPayData((prevData: any) => ({
            ...prevData,
            payment_required: proposalData?.payment_required,
            pay_method: proposalData?.payment_provider
        }))
        setProposalData(proposalData);
        setProposalTriggerType(proposalData?.contract_start_type);
        setProposalStartDate(proposalData?.contract_start_date ? new Date(proposalData?.contract_start_date) : new Date());
        let defaultClientData: any = internalClientOptions?.find((item: any) => item?.label === 'Demo Client');
        setGeneralData((prevData) => ({
            ...prevData,
            proposal_name: proposalData?.proposal_name,
            client_id: proposalData?.client_id ? proposalData?.client_id : defaultClientData?.value || null,
            is_auto_expire: proposalData?.is_auto_expire,
            expire_in_days: proposalData?.auto_expire_days,
            contract_start_type: proposalData?.contract_start_type,
            contract_start_date: proposalData?.contract_start_date ? new Date(proposalData?.contract_start_date) : new Date(),
            contract_length: proposalData?.contract_length ? proposalData?.contract_length : '1',
            contract_custom_length: proposalData?.contract_custom_length || 1,
            contract_end_date: getContractEndDate(proposalData?.contract_start_date || new Date(), proposalData.contract_length === 'custom' ? proposalData.contract_custom_length : proposalData.contract_length || 1),
        }));
        setIntroData((prevData: any) => ({
            ...prevData,
            message_from: proposalData?.message_from?.email ? proposalData?.message_from?.email : prevData.message_from,
            template_id: proposalData?.introduction_template_id ? proposalData?.introduction_template_id : null,
            content_image_data: proposalData?.content_image_data,
            content_video_data: proposalData?.content_video_data,
            content_pdf_data: proposalData?.content_pdf_data,
        }));
        if (proposalData?.content_pdf_data?.url) {
            setThemeSteps(['Splash Screen', 'Introduction', 'Brochure', 'Services', 'Pricing', 'Terms', 'Next Step'])
        }
        setIntroEditorValue((prevData: any) => ({
            ...prevData,
            json: !isLexicalEmpty(proposalData?.introduction_lexical_content) ? proposalData?.introduction_lexical_content : initialIntroEditorValue.json
        }));
        if (proposalData?.proposal_template_services?.length > 0) {
            modifyServiceData(proposalData?.proposal_template_services);
        }
        setTermsData((prevData: any) => ({
            ...prevData,
            template_id: proposalData?.terms_template_id ? proposalData?.terms_template_id : null,
        }))
        setTermsEditorValue((prevData: any) => ({
            ...prevData,
            json: !isLexicalEmpty(proposalData?.terms_lexical_content) ? proposalData?.terms_lexical_content : initialTermsEditorValue.json
        }));
        setNxtStpData((prevData: any) => ({
            ...prevData,
            template_id: proposalData?.next_template_id ? proposalData?.next_template_id : null,
        }));
        setNxtStpEditorValue((prevData: any) => ({
            ...prevData,
            json: !isLexicalEmpty(proposalData?.next_lexical_content) ? proposalData?.next_lexical_content : initialNextStepsEditorValue.json
        }));
        setAppliedColor(proposalData?.proposal_theme_data ? proposalData?.proposal_theme_data?.theme_color : '#375dfb');
        setSelectedTemplateType(proposalData?.proposal_theme_data ? proposalData?.proposal_theme_data?.theme_template_type : 'dotted_template');
        let notifiMailData = proposalData?.notification_data?.find((item: any) => item?.type === 'email');
        let notifiWtsappData = proposalData?.notification_data?.find((item: any) => item?.type === 'whatsapp');
        let notifiSmsData = proposalData?.notification_data?.find((item: any) => item?.type === 'sms');
        setEmailEditorValue((prevData: any) => ({
            ...prevData,
            json: !isLexicalEmpty(notifiMailData?.content) ? notifiMailData?.content : initialMailNotifiEditorValue.json
        }))
        setSendNotification({
            email: notifiMailData?.send_notification,
            wtsapp: notifiWtsappData?.send_notification,
            sms: notifiSmsData?.send_notification
        })
        setAddedRecipientList((prevData: any) => ({
            ...prevData,
            EMAIL: notifiMailData?.recipients?.map((item: any) => item?.email) || [],
            WHATSAPP: notifiWtsappData?.recipients?.map((item: any) => {
                return {
                    countryCode: item?.code,
                    phoneNumber: item?.phone
                }
            }) || [],
            SMS: notifiSmsData?.recipients?.map((item: any) => {
                return {
                    countryCode: item?.code,
                    phoneNumber: item?.phone
                }
            }) || [],
        }))
        setProposalDataLoading(false);
    }

    const handleCustomLength = (value: any) => {
        if (value && value !== '') {
            setGeneralData((prevData) => ({
                ...prevData,
                contract_end_date: getContractEndDate(generalData.contract_start_date, parseInt(value))
            }));
        }
    }

    const isCompletedStep = (step: Step) => {
        return stepOrder.indexOf(step) < stepOrder.indexOf(currentStep);
    }

    const handleTabClick = (step: Step) => {
        handleNextStep(false, step);
        introEditorLoadedRef.current = false;
        nxtStpLoadedRef.current = false;
        emailLoadedRef.current = false;
    }

    const proposalTrigger = (type: any) => {
        setProposalTriggerType(type);
        setGeneralData((prevData) => ({
            ...prevData,
            contract_start_type: type,
            contract_start_date: new Date(),
            contract_end_date: getContractEndDate(new Date(), prevData.contract_length === 'custom' ? prevData.contract_custom_length : prevData.contract_length)
        }))
    }

    const validateProposalData = () => {
        let isValid = true;
        let errors = { ...generalDataError };
        if (generalData?.proposal_name === '') {
            errors.proposal_name = { error: true, message: 'Proposal name is required' };
            isValid = false;
        }
        if (!proposalId && proposalList?.data?.data?.length > 0 && proposalList?.data?.data?.some((item: any) => item?.proposal_name?.toLowerCase() === generalData?.proposal_name?.toLowerCase())) {
            errors.proposal_name = { error: true, message: 'Proposal name already exists' };
            isValid = false;
        }
        if (generalData?.is_auto_expire && parseInt(generalData?.expire_in_days || 0) > 91) {
            errors.expire_in_days = { error: true, message: 'Days until expiration must be no more than 91' };
        }
        if (!generalData?.client_id) {
            errors.client_id = { error: true, message: 'Please select a client' };
            isValid = false;
        }
        setGeneralDataError(errors);
        return isValid;
    }
    const handleCreateProposal = async (saveDraft: boolean = false, givenNextStep: any = null) => {
        try {
            let isValidData = validateProposalData();
            if (!isValidData) return;
            if (saveDraft) {
                setSaveDraftLoading(true);
            } else {
                setProposalCreateLoading(true);
            }
            getTemplateList('INTRODUCTION');
            const params = new URLSearchParams(searchParams.toString());
            const currentProposalId: any = params.get("proposalId");
            if (currentProposalId) {
                let payload = {
                    proposal_id: currentProposalId,
                    current_step: currentStep,
                    general: {
                        ...generalData,
                        contract_length: generalData.contract_length != "custom" ? generalData.contract_length : generalData.contract_length,
                        expire_in_days: generalData?.expire_in_days ? parseInt(generalData?.expire_in_days) : 0,
                        contract_custom_length: generalData?.contract_custom_length ? parseInt(generalData?.contract_custom_length) : 0
                    }
                }
                let res = await apiPut<any>('/proposal', payload);
                if (res.data.success) {
                    setSaveDraftLoading(false);
                    setProposalCreateLoading(false);
                    toast.push({
                        message: 'Proposal updated successfully',
                        type: 'success'
                    })
                    if (saveDraft) router.push('/proposal/list');
                    else {
                        const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
                        params.set("step", nextStep);
                        router.replace(`?${params.toString()}`, { scroll: false });
                        setCurrentStep(nextStep);
                    }
                }
            } else {
                let payload: any = {
                    ...generalData,
                    contract_length: generalData.contract_length != "custom" ? generalData.contract_length : generalData.contract_length,
                    expire_in_days: generalData?.expire_in_days ? parseInt(generalData?.expire_in_days) : 0,
                    contract_custom_length: generalData?.contract_custom_length ? parseInt(generalData?.contract_custom_length) : 0
                }
                let res = await apiPost<any>('/proposal', payload);
                if (res.data.success) {
                    setSaveDraftLoading(false);
                    setProposalCreateLoading(false);
                    if (saveDraft) router.push('/proposal/list');
                    let proposalId = res.data.data;
                    setProposalId(proposalId);
                    getProposalData(proposalId);
                    getProposalDetails(proposalId);
                    const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("proposalId", proposalId);
                    params.set("step", nextStep);
                    router.replace(`?${params.toString()}`, { scroll: false });
                    setCurrentStep(nextStep);
                    setProposalStatus('Draft');
                }
            }
        } catch (error) {
            setSaveDraftLoading(false);
            setProposalCreateLoading(false);
            console.log('===Error in creating proposal===', error);
        }
    }

    const validateIntroData = () => {
        let isValid = true;
        let errors = { ...introDataError };
        if (!introData?.message_from) {
            errors.message_from = { error: true, message: 'Message from is required' };
            isValid = false;
        }
        setIntroDataError(errors);
        return isValid;
    }

    const handleSaveIntroData = async (saveDraft: boolean = false, givenNextStep: any = null) => {
        try {
            let isValidData = validateIntroData();
            if (!isValidData) return;
            if (saveDraft) {
                setSaveDraftLoading(true);
            } else {
                setIntroSaveLoading(true);
            }
            let messageFromName = bussinessUserList?.data?.data.find((user: any) => user.email === introData.message_from);
            let payload = {
                proposal_id: proposalId,
                current_step: currentStep,
                introduction: {
                    message_from: {
                        name: getFullName(messageFromName),
                        email: messageFromName?.email,
                    },
                    template_id: introData.template_id ? introData.template_id : null,
                    template_lexical_content: introEditorValue?.json,
                    content_image_data: introData?.content_image_data,
                    content_video_data: introData?.content_video_data,
                    content_pdf_data: introData?.content_pdf_data,
                }
            }
            let res = await apiPut<any>('/proposal', payload);
            if (res.data.success) {
                setSaveDraftLoading(false);
                setIntroSaveLoading(false);
                if (saveDraft) {
                    toast.push({
                        message: 'Proposal saved as draft.',
                        type: 'success'
                    })
                    router.push('/proposal/list');
                    return;
                }
                toast.push({
                    message: 'Introduction saved successfully',
                    type: 'success'
                })
                const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
                const params = new URLSearchParams(searchParams.toString());
                params.set("step", nextStep);
                router.replace(`?${params.toString()}`, { scroll: false });
                setCurrentStep(nextStep);
            }
        } catch (error) {
            setSaveDraftLoading(false);
            setIntroSaveLoading(false);
            console.log('===Error in saving intro data===', error);
        }
    }

    const handleSaveServies = async (saveDraft: boolean = false, givenNextStep: any = null) => {
        try {
            if (saveDraft) {
                setSaveDraftLoading(true);
            } else {
                setServiceDataLoading(true);
            }
            let allServices: any = []
            selectedServiceData.forEach((item: any) => {
                item.services.forEach((service: any) => {
                    allServices?.push({
                        service_id: service.id ? service.id : null,
                        service_card_id: item?.service_card_id ? item?.service_card_id : null,
                        cloned_service_id: service?.cloned_service_id ? service?.cloned_service_id : null,
                        is_optional: service.is_optional ? service.is_optional : false,
                        package_id: item?.package_id ? item?.package_id : null,
                        package_name: item?.package ? item?.package : null,
                        service_billing_type: item.type?.toUpperCase(),
                        tax_rate_enabled: item.tax_rate_enabled,
                        service_name: service.service_name,
                        billing_mode: service.billing_mode,
                        price_type: service.price_type,
                        price: parseFloat(service.price || 0),
                        price_charge_type: service.price_charge_type ? service.price_charge_type : null,
                        price_range_start: service.price_range_start ? parseFloat(service.price_range_start || 0) : null,
                        price_range_end: service.price_range_end ? parseFloat(service.price_range_end || 0) : null,
                        quantity: service.quantity,
                        deposit_amount: service.deposit_amount ? parseFloat(service.deposit_amount || 0) : null,
                        discount: service.discount ? parseFloat(service.discount || 0) : null,
                        discount_type: service.discount_type,
                        tax_rate: service.tax_rate == "custom" ? `${service.tax_custom_rate}%` : `${service.tax_rate}`,
                        total_amount: parseFloat(service.total || 0),
                        service_billing_on: item.service_billing_on ? item.service_billing_on : null,
                        service_billing_start_date: item.service_billing_start_date ? item.service_billing_start_date : null,
                        service_duration: item.service_duration ? parseFloat(item.service_duration || 0) : null,
                        service_duration_type: item.service_duration_type ? item.service_duration_type : null,
                        currency: 'AUD',
                    })
                })
            })
            let payload = {
                proposal_id: proposalId,
                current_step: currentStep,
                service_grand_total: getContractTotal(),
                on_acceptance_amount: Number(getOneOffAcceptanceBills()) + Number(getDepositAcceptanceBills()),
                service: allServices || []
            }
            let res = await apiPut<any>('/proposal', payload);
            if (res.data.success) {
                setSaveDraftLoading(false);
                setServiceDataLoading(false);
                if (saveDraft) {
                    toast.push({
                        message: 'Proposal saved as draft.',
                        type: 'success'
                    })
                    router.push('/proposal/list');
                    return;
                }
                toast.push({
                    message: 'Services saved successfully',
                    type: 'success'
                })
                const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
                const params = new URLSearchParams(searchParams.toString());
                params.set("step", nextStep);
                router.replace(`?${params.toString()}`, { scroll: false });
                setCurrentStep(nextStep);
            }
        } catch (error) {
            setServiceDataLoading(false);
            console.log('===Error in saving services data===', error);
        }
    }

    const handleSavePaymentData = async (saveDraft: boolean = false, givenNextStep: any = null) => {
        if (payData?.pay_method == '' && payData?.payment_required) {
            toast.push({
                message: 'Please select a payment method',
                type: 'error'
            })
            return;
        } else {
            const params = new URLSearchParams(searchParams.toString());
            const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
            params.set("step", nextStep);
            router.replace(`?${params.toString()}`, { scroll: false });
            setCurrentStep(nextStep);
        }
    }

    const handleSaveTermsAndSign = async (saveDraft: boolean = false, givenNextStep: any = null) => {
        try {
            if (saveDraft) {
                setSaveDraftLoading(true);
            } else {
                setTermsDataLoading(true);
            }
            let payload = {
                proposal_id: proposalId,
                current_step: currentStep,
                terms: {
                    template_lexical_content: termsEditorValue?.json,
                    template_id: termsData.template_id ? termsData.template_id : null,
                }
            }
            let res = await apiPut<any>('/proposal', payload);
            if (res.data.success) {
                setSaveDraftLoading(false);
                setTermsDataLoading(false);
                if (saveDraft) {
                    toast.push({
                        message: 'Proposal saved as draft.',
                        type: 'success'
                    })
                    router.push('/proposal/list');
                    return;
                }
                toast.push({
                    message: 'Terms & Sign saved successfully',
                    type: 'success'
                })
                const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
                const params = new URLSearchParams(searchParams.toString());
                params.set("step", nextStep);
                router.replace(`?${params.toString()}`, { scroll: false });
                setCurrentStep(nextStep);
            }
        } catch (error) {
            setTermsDataLoading(false);
            setSaveDraftLoading(false);
            console.log('===Error in saving terms and sign data===', error);
        }
    }

    const handleSaveNxtStepData = async (saveDraft: boolean = false, givenNextStep: any = null) => {
        try {
            if (saveDraft) {
                setSaveDraftLoading(true);
            } else {
                setNextStepLoading(true);
            }
            let payload = {
                proposal_id: proposalId,
                current_step: currentStep,
                next: {
                    template_lexical_content: nxtStpEditorValue?.json,
                    template_id: nxtStpData.template_id ? nxtStpData.template_id : null,
                }
            }
            let res = await apiPut<any>('/proposal', payload);
            if (res.data.success) {
                setSaveDraftLoading(false);
                setNextStepLoading(false);
                if (saveDraft) {
                    toast.push({
                        message: 'Proposal saved as draft.',
                        type: 'success'
                    })
                    router.push('/proposal/list');
                    return;
                }
                toast.push({
                    message: 'Next Step saved successfully',
                    type: 'success'
                })
                const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
                const params = new URLSearchParams(searchParams.toString());
                params.set("step", nextStep);
                router.replace(`?${params.toString()}`, { scroll: false });
                setCurrentStep(nextStep);
            }
        } catch (error) {
            setNextStepLoading(false);
            console.log('===Error in saving next step data===', error);
        }
    }

    const handleSaveThemeData = async (saveDraft: boolean = false, givenNextStep: any = null) => {
        try {
            if (saveDraft) {
                setSaveDraftLoading(true);
            } else {
                setThemeLoading(true);
            }
            const params = new URLSearchParams(searchParams.toString());
            const newProposalId: any = params.get("proposalId");
            let payload = {
                proposal_id: proposalId ? proposalId : newProposalId,
                current_step: currentStep,
                theme_data: {
                    theme_color: appliedColor,
                    theme_template_type: selectedTemplateType
                }
            }
            await apiPut<any>('/proposal', payload).then((res) => {
                if (res.data.success) {
                    setSaveDraftLoading(false);
                    setThemeLoading(false);
                    if (saveDraft) {
                        toast.push({
                            message: 'Proposal saved as draft.',
                            type: 'success'
                        })
                        router.push('/proposal/list');
                        return;
                    }
                    const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("step", nextStep);
                    router.replace(`?${params.toString()}`, { scroll: false });
                    setCurrentStep(nextStep);
                }
            }).catch((err) => {
                setSaveDraftLoading(false);
                setThemeLoading(false);
                console.log('===Error in saving theme data===', err);
            })
        } catch (error) {
            setThemeLoading(false);
            setSaveDraftLoading(false);
            console.log('===Error in saving theme data===', error);
        }
    }

    const handleSaveNotificationData = async (saveDraft: boolean = false, givenNextStep: any = null) => {
        try {
            if (selectedServiceData.length == 0 && givenNextStep == null && !saveDraft) {
                toast.push({
                    message: 'Please add at least one service.',
                    type: 'error'
                })
                return;
            }
            let errors = { ...notificationError };
            let recipientErrors = { ...recipientError };
            if (sendNotification?.email) {
                if (addedRecipientList['EMAIL'].length == 0) {
                    recipientErrors.email = { showError: true, message: 'Please add at least one recipient.' };
                    setRecipientError(recipientErrors);
                    setCurrentNotificationTab('EMAIL');
                    return;
                }
                if (isLexicalEmpty(emailEditorValue?.json) && currentNotificationTab == 'EMAIL') {
                    errors.emailEditor = { showError: true, message: 'Please enter content' };
                    setNotificationError(errors);
                    setCurrentNotificationTab('EMAIL');
                    return;
                }
            }
            if (sendNotification?.wtsapp) {
                if (addedRecipientList['WHATSAPP'].length == 0) {
                    recipientErrors.wtsapp = { showError: true, message: 'Please add at least one recipient.' };
                    setRecipientError(recipientErrors);
                    setCurrentNotificationTab('WHATSAPP');
                    return;
                }
                if (wtsappContentValue == '' && currentNotificationTab == 'WHATSAPP') {
                    errors.wtsappEditor = { showError: true, message: 'Please enter content' };
                    setNotificationError(errors);
                    setCurrentNotificationTab('WHATSAPP');
                    return;
                }
            }
            if (sendNotification?.sms) {
                if (addedRecipientList['SMS'].length == 0) {
                    recipientErrors.sms = { showError: true, message: 'Please add at least one recipient.' };
                    setRecipientError(recipientErrors);
                    setCurrentNotificationTab('SMS');
                    return;
                }
                if (smsContentValue == '' && currentNotificationTab == 'SMS') {
                    errors.smsEditor = { showError: true, message: 'Please enter content' };
                    setNotificationError(errors);
                    setCurrentNotificationTab('SMS');
                    return;
                }
            }
            if (saveDraft) {
                setSaveDraftLoading(true);
            } else {
                setNotificationLoading(true);
            }
            let messageFromName = bussinessUserList?.data?.data.find((user: any) => user.email === introData.message_from);
            let payload = {
                proposal_id: proposalId,
                current_step: currentStep,
                notification: {
                    notification_data: [
                        {
                            type: 'email',
                            send_notification: sendNotification.email,
                            content: emailEditorValue?.json,
                            recipients: addedRecipientList['EMAIL'].map((item: any) => {
                                return { email: item }
                            }),
                        },
                        {
                            type: 'whatsapp',
                            send_notification: sendNotification.wtsapp,
                            content: wtsappContentValue,
                            recipients: addedRecipientList['WHATSAPP'].map((item: any) => {
                                return { code: item.countryCode, phone: item.phoneNumber }
                            }),
                        },
                        {
                            type: 'sms',
                            send_notification: sendNotification.sms,
                            content: smsContentValue,
                            recipients: addedRecipientList['SMS'].map((item: any) => {
                                return { code: item.countryCode, phone: item.phoneNumber }
                            }),
                        },

                    ]
                },
                introduction: {
                    message_from: {
                        name: getFullName(messageFromName),
                        email: messageFromName?.email,
                    },
                    template_id: introData.template_id ? introData.template_id : null,
                    template_lexical_content: introEditorValue?.json,
                    content_image_data: introData?.content_image_data,
                    content_video_data: introData?.content_video_data,
                    content_pdf_data: introData?.content_pdf_data,
                },
                terms: {
                    template_lexical_content: termsEditorValue?.json,
                    template_id: termsData.template_id ? termsData.template_id : null,
                },
                next: {
                    template_lexical_content: nxtStpEditorValue?.json,
                    template_id: nxtStpData.template_id ? nxtStpData.template_id : null,
                }
            }
            let res = await apiPut<any>('/proposal', payload);
            if (res.data.success) {
                setSaveDraftLoading(false);
                setNotificationLoading(false);
                if (saveDraft) {
                    toast.push({
                        message: 'Proposal saved as draft.',
                        type: 'success'
                    })
                    router.push('/proposal/list');
                    return;
                }
                if (givenNextStep) {
                    const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("step", nextStep);
                    router.replace(`?${params.toString()}`, { scroll: false });
                    setCurrentStep(nextStep);
                } else {
                    sendProposal(proposalId);
                }
            }
        } catch (error) {
            setNotificationLoading(false);
            console.log('===Error in saving notification data===', error);
        }
    }

    const sendProposal = async (proposalId: any) => {
        try {
            let proposalIds = {
                proposal_ids: [proposalId]
            };
            setSendProposalLoading(true);
            await apiPost<any>(`/proposal/send`, proposalIds).then((res) => {
                if (res.data.success) {
                    setSendProposalLoading(false);
                    router.push('/proposal/list');
                    toast.push({
                        message: 'Proposal sent successfully',
                        type: 'success'
                    })
                }
            }).catch((err) => {
                setSendProposalLoading(false);
                console.log('===Error in sending proposal===', err);
            });
        } catch (error) {
            setSendProposalLoading(false);
            console.log('===Error in sending proposal===', error);
        }
    }

    const handlePreviewProposal = () => {
        if (!generalData?.client_id) {
           toast.push({
               message: 'Please select a client',
               type: 'info'
           }) 
        } else {
            let token = Cookies.get('__session') || Cookies.get('__org_session') || Cookies.get('clerk_session');
            window.open(`${process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL}/client-portal?client_id=${generalData?.client_id}&proposal_id=${proposalId}&token=${token}&is_preview=true`, '_blank');
        }
    }

    const handleNextStep = (saveDraft: boolean = false, givenNextStep: any = null) => {
        switch (currentStep) {
            case 'General':
                handleCreateProposal(saveDraft, givenNextStep);
                break;
            case 'Introduction':
                handleSaveIntroData(saveDraft, givenNextStep);
                break;
            case 'Services':
                handleSaveServies(saveDraft, givenNextStep);
                break;
            case 'Add. Docs.':
                additionalDocRef.current?.onNext(givenNextStep);
                if (saveDraft) router.push('/proposal/list');
                break;
            case 'Payments':
                handleSavePaymentData(saveDraft, givenNextStep);
                break;
            case 'Terms & Sign':
                handleSaveTermsAndSign(saveDraft, givenNextStep);
                break;
            case 'Next Step':
                handleSaveNxtStepData(saveDraft, givenNextStep);
                break;
            case 'Theme':
                handleSaveThemeData(saveDraft, givenNextStep);
                break;
            case 'Notification':
                handleSaveNotificationData(saveDraft, givenNextStep);
                break;
            default:
                if (saveDraft) {
                    router.push('/proposal/list');
                    return;
                }
                setCurrentNotificationTab('EMAIL');
                const nextStep = givenNextStep ? givenNextStep : stepOrder[stepOrder.indexOf(currentStep) + 1];
                const params = new URLSearchParams(searchParams.toString());
                params.set("step", nextStep);
                router.replace(`?${params.toString()}`, { scroll: false });
                setCurrentStep(nextStep);
                break;
        }
    }

    const handlePrevStep = () => {
        introEditorLoadedRef.current = false;
        termsLoadedRef.current = false;
        nxtStpLoadedRef.current = false;
        const prevStep = stepOrder[stepOrder.indexOf(currentStep) - 1];
        const params = new URLSearchParams(searchParams.toString());
        params.set("step", prevStep);
        router.replace(`?${params.toString()}`, { scroll: false });
        setCurrentStep(prevStep);
    }

    const handleAddClientDrawer = () => {
        setShowAddClientDrawer(true);
        setShowClientMoreDetails(false);
        setClientCurrentTab('details');
        setClientData(ClientDataSchema);
        setClientContactList(contactSchema);
    }

    const handlePlatformModal = () => {
        setShowPlatformModal(true);
    }

    const getCredList = async () => {
        customfetch("credentials", () => apiGet<any>("/credentials/list").then((r) => r.data));
    }

    const handleClientTabChange = (tab: 'details' | 'company') => {
        setClientCurrentTab(tab);
    }

    const handleClintDataChange = useCallback((name: any, value: any, type: any) => {
        switch(type) {
            case 'details':
                setClientData((prevData: any) => ({
                    ...prevData,
                    [name]: value
                }))
                break;
            case 'company': 
                if(name == 'same_as_client' && value == true) {
                    setClientData((prevData: any) => ({
                        ...prevData,
                        company_info: {
                            ...prevData.company_info,
                            same_as_client: true,
                            secondary_address: prevData.company_info.primary_address
                        }
                    }))
                    return
                }
                setClientData((prevData: any) => ({
                    ...prevData,
                    company_info: {
                        ...prevData.company_info,
                        [name]: value
                    }
                }))
                break;
            case 'primary_address':
                setClientData((prevData: any) => ({
                    ...prevData,
                    company_info: {
                        ...prevData.company_info,
                        primary_address: {
                            ...prevData.company_info.primary_address,
                            [name]: value
                        }
                    }
                }))
                break;
            case 'postal_address':
                setClientData((prevData: any) => ({
                    ...prevData,
                    company_info: {
                        ...prevData.company_info,
                        secondary_address: {
                            ...prevData.company_info.secondary_address,
                            [name]: value
                        }
                    }
                }))
                break;
        }
    } , [])

    const handleAddNewContact = () => {
        const newContact = { salutation: '', contact_name: '', contact_email: '', phone: '', phone_code: '+61', addressee: '', is_expended: false, is_primary: false, order: clientContactList.length + 1 };
        setClientContactList([...clientContactList, newContact]);
    }

    const handleConMoreDetToggle = (index: any) => {
        let contactList = [...clientContactList];
        contactList[index].is_expended = !contactList[index].is_expended;
        setClientContactList(contactList);
    }

    const removeContact = (index: any) => {
        let contactList = [...clientContactList];
        contactList.splice(index, 1);
        if (index == 0) {
            contactList[0].is_primary = true
        }
        setClientContactList(contactList);
    }

    const handlePostalAddress = () => {
        setClientData((prevData: any) => ({
            ...prevData,
            is_postal_address: !prevData.is_postal_address
        }))
    }

    const handleContactChange = (value: any, name: any, index: any) => {
        let contactList = [...clientContactList];
        contactList[index][name] = value;
        contactList = contactList?.map((item: any) => {
            return {
                ...item,
                contact_name_error: null,
                contact_email_error: null
            }
        })
        setClientContactList(contactList);
    }

    const handleRecipientPhoneChange = useCallback((value: string, key: any) => {
        setRecipientError((prevData: any) => ({
            ...prevData,
            [key]: { showError: false, message: '' },
        }))
        setRecipientData((prevData: any) => ({
            ...prevData,
            [key]: {
                ...prevData[key],
                phoneNumber: value
            }
        }))
    }, []);

    const handleCodeChange = useCallback((nextCode?: any, index?: any) => {
        if (nextCode && index != undefined) {
            let contactList = [...clientContactList];
            if(contactList[index].phone_code !== undefined) {
                contactList[index].phone_code = nextCode;
                setClientContactList(contactList);
            }
        }
    }, [clientContactList]);

    const handleRecipentCodeChange = useCallback((nextCode: any, key: any) => {
        if (nextCode) {
            setRecipientData((prevData: any) => ({
                ...prevData,
                [key]: {
                    ...prevData[key],
                    countryCode: nextCode?.code,
                }
            }))
        }
    }, [])

    const handleSendNotifiCheck = (key: any, value: any) => {
        setSendNotification((prevData: any) => ({
            ...prevData,
            [key]: value
        }))
    }

    const handleComCodeChange = useCallback((nextCode?: any) => {
        if (nextCode) {
            let clientContData = { ...clientData };
            clientContData.company_info.phone_code = nextCode;
            setClientData(clientContData);
        }
    }, []);

    const cancelAddClient = () => {
        setShowAddClientDrawer(false);
        setShowClientMoreDetails(false);
        setClientCurrentTab('details');
        setClientData(ClientDataSchema);
        setClientContactList(contactSchema);
        setShowClientCreateError(false);
    }

    const saveClient = () => {
        try {
            setShowClientCreateError(false);
        if(!clientData?.client_name || clientContactList.length == 0 || clientContactList.some((item: any) => (!item.contact_name || !item.contact_email))) {
            setShowClientCreateError(true);
            return
        }
        if (clientContactList?.length > 0) {
            let currentList = [...clientContactList];
            currentList = currentList?.map((item: any) => {
                return {
                    ...item,
                    contact_name_error: !item?.contact_name ? 'Contact name is required' : null,
                    contact_email_error: !item?.contact_email ? 'Contact email is required' : isValidMail(item?.contact_email) ? null : 'Contact email is invalid',
                }
            })
            setClientContactList(currentList);
            if (currentList.some((item: any) => item?.contact_name_error || item?.contact_email_error)) {
                setShowClientCreateError(true);
                return
            }
        }
        let payload: any = {
            ...clientData,
            client_contacts: clientContactList
        }
        setClientCreateLoading(true);
        apiPost<any>('/clients', payload).then(async (res) => {
            if(res.data.success) {
                setClientCreateLoading(false);
                toast.push({
                    message: 'Client saved successfully',
                    type: 'success'
                })
                setShowAddClientDrawer(false);
                setClientData(ClientDataSchema);
                getInternalClientList(true);
                setGeneralData((prevData) => ({
                    ...prevData,
                    client_id: res.data.data
                }))
            }
        }).catch((err) => {
            setClientCreateLoading(false);
            console.log('===Error in saving client===', err);
            toast.push({
                message: 'Failed to save client',
                type: 'error'
            })
        })
        } catch (error) {
            setClientCreateLoading(false);
            console.log('===Error in saving client===', error);
        }
    }

    const handlePaymentData = (value: any, key: any) => {
        if (payData?.pay_method === value) {
            setPayData((prevData: any) => ({
                ...prevData,
                [key]: ''
            }))
        } else {
            setPayData((prevData: any) => ({
                ...prevData,
                [key]: value
            }))
            if (key == 'pay_method' && value == 'stripe' && value) {
                connectStripe();
            }
        }
    }

    const connectStripe = async () => {
        try {
            setStripeConnectLoading(true);
            let payload = {
                proposal_id: proposalId,
                pay_method: 'stripe',
                payment_required: true
            }
            await apiPut<any>(`/proposal/stripe/connect`, payload)
            .then((res) => {
                if (res.data.success) {
                    if (res?.data?.action && res?.data?.action == 'STRIPE_CONNECTED') {
                        setStripeData(res?.data?.data);
                    } else if (res?.data?.action && res?.data?.action == 'STRIPE_ONBOARDING_REQUIRED') {
                        window.location.href = res?.data?.onboarding_url
                    }
                    setStripeConnectLoading(false);
                }
            })
        } catch (error) {
            setStripeConnectLoading(false);
            console.log('===Error in connecting stripe===', error);
        }
    }

    const handleTemplateDrawer = () => {
        setShowAddIntroTempDrawer(true);
        setIntroTempEditorValue(introEditorValue);
    }

    const handleTermsTemplateDrawer = () => {
        setShowAddTermsTempDrawer(true);
        setTermsTempEditorValue(termsEditorValue);
    }

    const handleNxtStpTemplateDrawer = () => {
        setShowAddNxtStpTempDrawer(true);
        setNxtStpTempEditorValue(nxtStpEditorValue);
    }

    const handleNotfiTemplateDrawer = () => {
        switch (currentNotificationTab) {
            case 'EMAIL':
                setShowEmailNotifiDrawer(true);
                setEmailTempEditorValue(emailEditorValue);
                break;
            case 'WHATSAPP':
                break;
            case 'SMS':
                break;
            default:
                break;
        }
    }

    const cancelIntroTemplate = () => {
        setShowAddIntroTempDrawer(false);
    }

    const cancelTermsTemplate = () => {
        setShowAddTermsTempDrawer(false);
    }

    const cancelNxtStpTemplate = () => {
        setShowAddNxtStpTempDrawer(false);
    }

    const cancelEmailNotifiTemplate = () => {
        setShowEmailNotifiDrawer(false);
    }

    const handleIntroTempData = (key: any, value: any) => {
        setIntroTempData((prevData: any) => ({
            ...prevData,
            [key]: value
        }))
    }

    const saveIntroTemplate = async () => {
        setSaveTempLoading(true);
        let payload = {
            template_type: 'INTRODUCTION',
            template_name: introTempData?.template_name,
            description: introTempData?.description ?? null,
            lexical_content: introTempEditorValue.json,
            html_content: introTempEditorValue.html,
            image_data: introData?.content_image_data,
            video_data: introData?.content_video_data,
            pdf_data: introData?.content_pdf_data
        }
        await apiPost<any>(`/template`, payload).then(res => {
            if (res.data.success) {
                setSaveTempLoading(false);
                setShowAddIntroTempDrawer(false);
                toast.push({
                    message: 'Template saved successfully',
                    type: 'success'
                })
                getTemplateList('INTRODUCTION');
            }
        }).catch((err) => {
            setSaveTempLoading(false);
            console.log('===Error in saving template===', err);
            toast.push({
                message: 'Failed to save template',
                type: 'error'
            })
        })
    }

    const handleTermsTempData = (key: any, value: any) => {
        setTermsTempData((prevData: any) => ({
            ...prevData,
            [key]: value
        }))
    }

    const saveTermsTemplate = async () => {
        setSaveTempLoading(true);
        let payload = {
            template_type: 'TERMS',
            template_name: termsTempData?.template_name,
            description: termsTempData?.description ?? null,
            lexical_content: termsTempEditorValue.json,
            html_content: termsTempEditorValue.html,
        }
        await apiPost<any>(`/template`, payload).then(res => {
            if (res.data.success) {
                setSaveTempLoading(false);
                setShowAddTermsTempDrawer(false);
                toast.push({
                    message: 'Template saved successfully',
                    type: 'success'
                })
                getTemplateList('TERMS');
            }
        }).catch((err) => {
            setSaveTempLoading(false);
            console.log('===Error in saving template===', err);
            toast.push({
                message: 'Failed to save template',
                type: 'error'
            })
        })
    }

    const handleNxtStpTempData = (key: any, value: any) => {
        setNxtStpTempData((prevData: any) => ({
            ...prevData,
            [key]: value
        }))
    }

    const saveNxtStpTemplate = async () => {
        setSaveTempLoading(true);
        let payload = {
            template_type: 'NEXT',
            template_name: nxtStpTempData?.template_name,
            description: nxtStpTempData?.description ?? null,
            lexical_content: nxtStpTempEditorValue.json,
            html_content: nxtStpTempEditorValue.html,
        }
        await apiPost<any>(`/template`, payload).then(res => {
            if (res.data.success) {
                setSaveTempLoading(false);
                setShowAddNxtStpTempDrawer(false);
                toast.push({
                    message: 'Template saved successfully',
                    type: 'success'
                })
                getTemplateList('NEXT');
            }
        }).catch((err) => {
            setSaveTempLoading(false);
            console.log('===Error in saving template===', err);
            toast.push({
                message: 'Failed to save template',
                type: 'error'
            })
        })
    }

    const handleEmailTempData = (key: any, value: any) => {
        setEmailTempData((prevData: any) => ({
            ...prevData,
            [key]: value
        }))
    }

    const saveEmailNotifiTemplate = async () => {
        setSaveTempLoading(true);
        let payload = {
            template_type: 'EMAIL',
            template_name: emailTempData?.template_name,
            description: emailTempData?.description ?? null,
            lexical_content: emailTempEditorValue.json,
            html_content: emailTempEditorValue.html,
        }
        await apiPost<any>(`/template`, payload).then(res => {
            if (res.data.success) {
                setSaveTempLoading(false);
                setShowEmailNotifiDrawer(false);
                toast.push({
                    message: 'Template saved successfully',
                    type: 'success'
                })
                getTemplateList('EMAIL');
            }
        }).catch((err) => {
            setSaveTempLoading(false);
            console.log('===Error in saving template===', err);
            toast.push({
                message: 'Failed to save template',
                type: 'error'
            })
        })
    }

    const handleIntroEditorChange = (value: any) => {
        setIntroEditorValue(value);
    }

    const handleIntroTemplateSelect = (value: any) => {
        setIntroData((prevData: any) => ({
            ...prevData,
            template_id: value
        }))
        getSelectedTemplateData(value, 'INTRODUCTION');
    }

    const getTemplateList = async (type: any) => {
        await apiGet<any>(`/template/list?template_type=${type}`).then((res) => {
            if (res.data.success) {
                saveTemplateList(res.data.data, type);
            }
        }).catch((err) => {
            console.log('===Error in getting template list===', err);
        })
    }

    const saveTemplateList = (data: any, type: any) => {
        switch (type) {
            case 'INTRODUCTION':
                if (data?.length) {
                    let options = data?.map((item: any) => {
                        return {
                            label: item.template_name,
                            value: item.id
                        }
                    })
                    setIntroTempListOptions(options);
                }
                break;
            case 'TERMS':
                if (data?.length) {
                    let options = data?.map((item: any) => {
                        return {
                            label: item.template_name,
                            value: item.id
                        }
                    })
                    setTermsTempListOptions(options);
                }
                break;
            case 'NEXT':
                if (data?.length) {
                    let options = data?.map((item: any) => {
                        return {
                            label: item.template_name,
                            value: item.id
                        }
                    })
                    setNxtStpTempListOptions(options);
                }
                break;
            case 'EMAIL':
                if (data?.length) {
                    let options = data?.map((item: any) => {
                        return {
                            label: item.template_name,
                            value: item.id
                        }
                    })
                    setEmailTempListOptions(options);
                }
                break;
            default:
                break;
        }
    }

    const handleIntroDataChange = (key: any, value: any) => {
        setIntroDataError((prevData: any) => ({
            ...prevData,
            [key]: { showError: false, message: '' }
        }))
        setIntroData((prevData: any) => ({
            ...prevData,
            [key]: value
        }))
    }

    const getSelectedTemplateData = async (id: any, type: any) => {
        await apiGet<any>(`/template?template_id=${id}`).then((res) => {
            if (res.data.success) {
                applyTemplateData(res.data.data, type);
            }
        }).catch((err) => {
            console.log('===Error in getting template list===', err);
        })
    }

    const applyTemplateData = (data: any, type: any) => {
        switch (type) {
            case 'INTRODUCTION':
                introEditorLoadedRef.current = false;
                setIntroEditorValue({
                    html: data?.html_content,
                    json: data?.lexical_content
                })
                setIntroData((prevData: any) => ({
                    ...prevData,
                    content_image_data: data?.image_data,
                    content_pdf_data: data?.pdf_data,
                    content_video_data: data?.video_data
                }))
                break;
            case 'TERMS':
                termsLoadedRef.current = false;
                setTermsEditorValue({
                    html: data?.html_content,
                    json: data?.lexical_content
                })
                break;
            case 'NEXT':
                nxtStpLoadedRef.current = false;
                setNxtStpEditorValue({
                    html: data?.html_content,
                    json: data?.lexical_content
                })
                break;
            case 'EMAIL':
                emailLoadedRef.current = false;
                setEmailEditorValue({
                    html: data?.html_content,
                    json: data?.lexical_content
                })
                break;
            default:
                break;
        }
    }

    const handleTermsChangeEditor = (value: any) => {
        setTermsEditorValue(value);
    }

    const handleTermsChange = (key: any, value: any) => {
        setTermsData((prevData: any) => ({
            ...prevData,
            [key]: value
        }))
        getSelectedTemplateData(value, 'TERMS');
    }

    const handleNxtStpChangeEditor = (value: any) => {
        setNxtStpEditorValue(value);
    }

    const handleNxtStpChange = (key: any, value: any) => {
        setNxtStpData((prevData: any) => ({
            ...prevData,
            [key]: value
        }))
        getSelectedTemplateData(value, 'NEXT');
    }

    const handleSelectThemeTemplate = (template_type: any) => {
        setSelectedTemplateType(template_type);
    }

    const applyBgStyle = () => {
        switch (selectedTemplateType) {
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
                    background: `linear-gradient(200deg, ${appliedColor}15 0%, #ffffff 40%, ${lightenHex(appliedColor, 0.12)} 100%)`,
                }

            default:
                return {};
        }
    };

    const openColorPicker = () => {
        setShowColorPicker(true);
    };

    const handleColorChange = (value: any) => {
        setSelectedColor(value);
    }

    const handleAddNewColor = () => {
        if (addedColors?.includes(selectedColor) || defaultColors?.includes(selectedColor)) {
            toast.push({ message: "Color already added", type: 'error' });
            return;
        }
        let colorList = [...addedColors];
        colorList.push(selectedColor);
        setAddedColors(colorList);
        setAppliedColor(selectedColor);
        setShowColorPicker(false);
    }

    const removeAddedColor = (event: any, color: any) => {
        event.stopPropagation();
        let colorList = [...addedColors];
        colorList = colorList.filter((item: any) => item !== color);
        setAddedColors(colorList);
        setAppliedColor('#375dfb');
        setSelectedColor('#375dfb');
    }

    const handleApplyColor = (color: any) => {
        setAppliedColor(color);
    }

    const handleCurrentThemeStep = (step: any) => {
        setCurrentThemeStep(step);
    }

    const handleNotificationChangeEditor = (value: any) => {
        switch (currentNotificationTab) {
            case 'EMAIL':
                setNotificationError((prevData: any) => ({
                    ...prevData,
                    emailEditor: { showError: false, message: '' }
                }))
                setEmailEditorValue(value);
                break;
            case 'WHATSAPP':
                setNotificationError((prevData: any) => ({
                    ...prevData,
                    wtsappEditor: { showError: false, message: '' }
                }))
                setWtsappContentValue(value);
                break;
            case 'SMS':
                setNotificationError((prevData: any) => ({
                    ...prevData,
                    smsEditor: { showError: false, message: '' }
                }))
                setSmsContentValue(value);
                break;
            default:
                break;
        }
    }

    const handleIntroTempEditorChange = (value: any) => {
        setIntroTempEditorValue(value);
    }

    const handleTermsTempEditorChange = (value: any) => {
        setTermsTempEditorValue(value);
    }

    const handleNxtStpTempEditorChange = (value: any) => {
        setNxtStpTempEditorValue(value);
    }

    const handleEmailNotifiEditorChange = (value: any) => {
        setEmailTempEditorValue(value);
    }

    const handleAddContent = (type: any) => {
        setCurrentContentType((prevData: any) => ({
            ...prevData,
            [type]: { showModal: true }
        }));
    }

    const handleReplaceContent = (type: any) => {
        setCurrentContentType((prevData: any) => ({
            ...prevData,
            [type]: { showModal: true }
        }));
    }

    const handleRemoveContent = (type: any) => {
        switch (type) {
            case 'image':
                setImageContentData(null);
                setIntroData((prevData: any) => ({
                    ...prevData,
                    content_image_data: { name: '', type: 'image', url: null },
                }))
                break;
            case 'video':
                setVideoContentData('');
                setIntroData((prevData: any) => ({
                    ...prevData,
                    content_video_data: { name: '', type: 'video', url: null },
                }))
                break;
            case 'brochure':
                setBrochureContentData(null);
                setIntroData((prevData: any) => ({
                    ...prevData,
                    content_pdf_data: { name: '', type: 'pdf', url: null },
                }))
                break;
            default:
                break;
        }
    }

    const handleContentModalClose = (type: any) => {
        setCurrentContentType((prevData: any) => ({
            ...prevData,
            [type]: { showModal: false }
        }));
    }

    const addImageContent = async () => {
        try {
            if (!imageContentData?.file) return;
            setUploadLoading((prevData: any) => ({
                ...prevData,
                image: true
            }))
            let formData = new FormData();
            formData.append('file', imageContentData.file);
            formData.append('proposal_id', proposalId);
            let res = await apiPost<any>('/proposal/content/upload', formData);
            if (res.data.success) {
                setVideoContentData('');
                setCurrentContentType((prevData: any) => ({
                    ...prevData,
                    image: { showModal: false }
                }));
                toast.push({
                    message: 'Image added successfully',
                    type: 'success'
                })
                setUploadLoading((prevData: any) => ({
                    ...prevData,
                    image: false
                }))
                setIntroData((prevData: any) => ({
                    ...prevData,
                    content_image_data: {
                        ...prevData.content_image_data,
                        name: imageContentData?.file?.name,
                        url: res.data.data
                    }
                }))
            }
        } catch (error) {
            console.log('===error in adding image content===', error);
            setUploadLoading((prevData: any) => ({
                ...prevData,
                image: false
            }))
        }
    }

    const handleAddVideoContent = async () => {
        setIntroData((prevData: any) => ({
            ...prevData,
            content_video_data: {
                ...prevData.content_video_data,
                name: videoContentData,
                url: videoContentData
            },
        }))
        setImageContentData(null);
        setCurrentContentType((prevData: any) => ({
            ...prevData,
            video: { showModal: false }
        }));
    }

    const addBrochureContent = async () => {
        try {
            if (!brochureContentData?.file) return;
            setUploadLoading((prevData: any) => ({
                ...prevData,
                brochure: true
            }))
            let formData = new FormData();
            formData.append('file', brochureContentData.file);
            formData.append('proposal_id', proposalId);
            let res = await apiPost<any>('/proposal/content/upload', formData);
            if (res.data.success) {
                setUploadLoading((prevData: any) => ({
                    ...prevData,
                    brochure: false
                }))
                toast.push({
                    message: 'Brochure added successfully',
                    type: 'success'
                })
                setIntroData((prevData: any) => ({
                    ...prevData,
                    content_pdf_data: {
                        ...prevData.content_pdf_data,
                        name: brochureContentData?.file?.name,
                        url: res.data.data
                    }
                }))
                setCurrentContentType((prevData: any) => ({
                    ...prevData,
                    brochure: { showModal: false }
                }));
            }
        } catch (error) {
            setUploadLoading((prevData: any) => ({
                ...prevData,
                brochure: false
            }))
        }
    }

    const handleServiceModal = () => {
        setShowServiceListModal(true);
    }

    const handlePackageModal = () => {
        setShowPackageListModal(true);
        setShowAddPackageMenu(false);
    }

    const handleAddPackage = () => {
        setShowPackageCreateModal(true);
        setShowAddPackageMenu(false);
    }

    const handleServiceClose = () => {
        setShowServiceListModal(false);
        setAddServiceIndex(null);
    }

    const handleAddServiceDrawer = () => {
        setShowAddServiceDrawer(true);
        setShowServiceListModal(false);
    }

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
    const handleSaveServiceLimit = async () => {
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
            const res: any = await apiPost('/services', payload);
            if (res?.data?.success) {
                toast.push({
                    message: "Service Created Successfully",
                    type: "success",
                });
                useDataStore.getState().invalidate("serviceList");
                await apiGet<any>("/services/list").then((listRes: any) => {
                    if (listRes?.data?.success) {
                        let services = listRes?.data?.data?.map((item: any) => {
                            if (item.price_type == "FIXED") {
                                item.billing_mode = "AUTOMATIC";
                            } else {
                                item.billing_mode = "MANUAL";
                            }
                            item.discount = 0;
                            item.discount_type = "PERCENTAGE";
                            item.tax = item.tax_rate == 'custom' ? `${item.tax_custom_rate}%` : `${item.tax_rate}%`;
                            item.total = calcIndividualServiceTotal(item);
                            return item;
                        })
                        setServicesList(services);
                        setLoading(false);
                        setShowAddServiceDrawer(false);
                        let currentService = services?.find((item: any) => item.id == res?.data?.data);
                        handleSelectService(currentService);
                    }
                }).catch((err: any) => {
                    toast.push({
                        message: err?.data?.message || "Something went wrong",
                        type: "error",
                    });
                });
            } else {
                setLoading(false);
                toast.push({
                    message: res?.data?.message || "Something went wrong",
                    type: "error",
                });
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

    const handleSelectService = (service: any) => {
        if (addServiceIndex !== null) {
            let currentServiceData = [...selectedServiceData];
            currentServiceData[addServiceIndex].services.push(service);
            currentServiceData[addServiceIndex].service_subtotal = calculateServiceSubtotal(currentServiceData[addServiceIndex].services);
            currentServiceData[addServiceIndex].service_card_id = uuidv4();
            setSelectedServiceData(currentServiceData);
            setAddServiceIndex(null);
            setShowServiceListModal(false);
        } else {
            setCurrentSelectedService(service);
            setShowServiceTypeModal(true);
            setShowServiceListModal(false);
        }
    }

    const selectSeriveType = (type: any) => {
        let currentServiceData = [...selectedServiceData];
        let newService = currentSelectedService;
        if (type === 'DEPOSIT') {
            newService.price_type = 'FIXED';
        }
        if (currentServiceData.length == 0) {
            currentServiceData[0] = {
                ...currentServiceData[0],
                type: type,
                service_subtotal: calculateServiceSubtotal([currentSelectedService]),
                service_duration_type: 'MONTHS',
                service_duration: generalData?.contract_length == 'custom' ? generalData?.contract_custom_length : generalData?.contract_length ? generalData?.contract_length : 1,
                service_billing_on: 'ACCEPTANCE',
                service_billing_start_date: Date.now(),
                service_card_id: uuidv4(),
                services: [newService],
                tax_rate_enabled: false
            };
        } else {
            let newData = {
                type: type,
                package: packCurrentTab ? packCurrentTab : '',
                service_subtotal: calculateServiceSubtotal([currentSelectedService]),
                service_duration_type: 'MONTHS',
                service_duration: generalData?.contract_length == 'custom' ? generalData?.contract_custom_length : generalData?.contract_length ? generalData?.contract_length : 1,
                service_billing_on: 'ACCEPTANCE',
                service_billing_start_date: Date.now(),
                service_card_id: uuidv4(),
                services: [newService],
                tax_rate_enabled: false
            }
            currentServiceData.push(newData);
        }
        setSelectedServiceData(currentServiceData);
        setCurrentSelectedService(null);
        setShowServiceTypeModal(false);
    }

    const handleServiceDataChange = (key: any, value: any, index: any, listIndex: any) => {
        setSelectedServiceData((prev: any) => {
            return prev.map((group: any, gIndex: any) => {
                if (gIndex !== listIndex) return group;

                const newServices = group.services.map((service: any, sIndex: any) => {
                    if (sIndex !== index) return service;

                    let updatedService = {
                        ...service,
                        [key]: value,
                    };

                    if (key === "price_type") {
                        if (value === "INCLUDED") {
                            updatedService.billing_mode = 'NOT_BILLED';
                            updatedService.price = 0;
                        } else if (value !== "FIXED") {
                            updatedService.billing_mode = "MANUAL";
                        } else {
                            updatedService.billing_mode = "AUTOMATIC";
                        }
                    }

                    return updatedService;
                });

                return {
                    ...group,
                    services: newServices,
                    service_subtotal: calculateServiceSubtotal(newServices),
                };
            });
        });

    }

    const addNewServiceCard = () => {
        setShowServiceListModal(true);
    }

    const addNewService = (index: any) => {
        setAddServiceIndex(index);
        setShowServiceListModal(true);
    }

    const getBillingModeLabel = (mode: any) => {
        let currentMode = billing_modes.find((item: any) => item.value == mode);
        return currentMode?.label
    }

    const getPriceTypeLabel = (type: any) => {
        let currentType = price_types.find((item: any) => item.value == type);
        return currentType?.label
    }

    const getDiscountTypeLabel = (type: any) => {
        let currentType = discount_types.find((item: any) => item.value == type);
        return currentType?.label
    }

    const getPriceChargeTypeLabel = (type: any) => {
        let currentType = price_charge_types.find((item: any) => item.value == type);
        return currentType?.label
    }

    const handleDuplicateService = (item: any, listIndex: any) => {
        let currentServiceData = [...selectedServiceData];
        let newItem = {
            ...item,
            id: `cloned`,
            cloned_service_id: item.id ? item.id : item.cloned_service_id
        }
        currentServiceData[listIndex].services.push(newItem);
        currentServiceData[listIndex].service_subtotal = calculateServiceSubtotal(currentServiceData[listIndex].services);
        setSelectedServiceData(currentServiceData);
    }

    const removeService = (index: any, listIndex: any) => {
        let currentServiceData = [...selectedServiceData];
        currentServiceData[listIndex].services.splice(index, 1);
        currentServiceData[listIndex].service_subtotal = calculateServiceSubtotal(currentServiceData[listIndex].services);
        setSelectedServiceData(currentServiceData);
    }

    const removeServiceCard = (servicesListIndex: any) => {
        let currentServiceData = [...selectedServiceData];
        currentServiceData.splice(servicesListIndex, 1);
        setSelectedServiceData(currentServiceData);
    }

    const handlePackageChange = (value: any) => {
        setCurrentPackageName(value);
    }

    const handleCancelPackageCreate = () => {
        setShowPackageCreateModal(false);
        setCurrentPackageName('');
        setPackageError(({ showError: false, message: '' }));
        setOldPackageName('');
        setIsPackageEdit(false);
    }

    const handleSavePackage = () => {
        if (currentPackageName.trim() == '') {
            setPackageError(({ showError: true, message: 'Please enter package name' }));
            return;
        }
        if (addedPackageList.includes(currentPackageName) && oldPackageName != currentPackageName) {
            setPackageError(({ showError: true, message: 'Package name already exists' }));
            return;
        }
        setShowPackageCreateModal(false);
        setCurrentPackageName('');
        setOldPackageName('');
        setIsPackageEdit(false);
        let currentServiceData = [...selectedServiceData];
        setPackCurrentTab(currentPackageName);
        if (isPackageEdit) {
            let currentPackList = [...addedPackageList];
            let currentIndex = addedPackageList.findIndex((item: any) => item == oldPackageName);
            currentPackList[currentIndex] = currentPackageName;
            setAddedPackageList(currentPackList);
            currentServiceData?.map((item: any) => {
                if (item.package == oldPackageName) {
                    item.package = currentPackageName;
                }
            });
        } else {
            setAddedPackageList([...addedPackageList, currentPackageName]);
            if (currentServiceData.length == 0) {
                currentServiceData[0] = {
                    package: currentPackageName,
                    package_id: null,
                    type: 'RECURRING',
                    service_subtotal: 0,
                    service_duration_type: 'MONTHS',
                    service_duration: generalData?.contract_length == 'custom' ? generalData?.contract_custom_length : generalData?.contract_length ? generalData?.contract_length : 1,
                    service_billing_on: 'ACCEPTANCE',
                    service_billing_start_date: Date.now(),
                    service_card_id: uuidv4(),
                    services: [],
                    tax_rate_enabled: false
                };
            } else {
                if (addedPackageList.length == 0) {
                    currentServiceData = currentServiceData?.map((item: any) => {
                        return {
                            ...item,
                            package: currentPackageName,
                            package_id: null,
                            service_card_id: item.service_card_id ? item.service_card_id : uuidv4(),
                        }
                    });
                } else {
                    let newData = {
                        package: currentPackageName,
                        package_id: null,
                        type: 'RECURRING',
                        service_subtotal: 0,
                        service_duration_type: 'MONTHS',
                        service_duration: generalData?.contract_length == 'custom' ? generalData?.contract_custom_length : generalData?.contract_length ? generalData?.contract_length : 1,
                        service_billing_on: 'ACCEPTANCE',
                        service_billing_start_date: Date.now(),
                        service_card_id: uuidv4(),
                        services: [],
                        tax_rate_enabled: false
                    }
                    currentServiceData.push(newData);
                }
            }
        }
        setSelectedServiceData(currentServiceData);
    }

    const handleSelectPack = (checked: any, pack: any) => {
        if (checked) {
            setSelectedPacks([...selectedPacks, pack]);
        } else {
            setSelectedPacks(selectedPacks.filter((item: any) => item?.name !== pack?.name));
        }
    }

    const cancelPackageSelection = () => {
        setSelectedPacks([]);
        setShowPackageListModal(false);
    }

    const handlePackageSelection = () => {
        setShowPackageListModal(false);
        let currentServiceData = [...selectedServiceData];
        let newPacks = [...selectedPacks];
        let currentAddedPacks = [...addedPackageList];
        if (currentAddedPacks.length == 0 && currentServiceData.length > 0) {
            currentAddedPacks?.push('Package 1');
            currentServiceData = currentServiceData?.map((item: any) => {
                return {
                    ...item,
                    package: 'Package 1',
                    package_id: null
                }
            })
        }
        newPacks?.map((pack: any) => {
            if (!currentAddedPacks.includes(pack?.name)) {
                currentAddedPacks.push(pack?.name);
            }
            let newData = {
                package: pack?.name,
                package_id: pack?.id,
                type: 'RECURRING',
                service_subtotal: calculateServiceSubtotal(pack?.services),
                service_duration_type: 'MONTHS',
                service_duration: generalData?.contract_length == 'custom' ? generalData?.contract_custom_length : generalData?.contract_length ? generalData?.contract_length : 1,
                service_billing_on: 'ACCEPTANCE',
                service_billing_start_date: Date.now(),
                service_card_id: uuidv4(),
                services: pack?.services,
                tax_rate_enabled: false
            }
            currentServiceData.push(newData);
        })
        setAddedPackageList(currentAddedPacks);
        setPackCurrentTab(currentAddedPacks?.[0])
        setSelectedServiceData(currentServiceData);
        setSelectedPacks([]);
    }

    const handleSelectPackTab = (tab: any) => {
        setPackCurrentTab(tab);
    }

    const handleEditPackName = (e: any, name: any) => {
        e.stopPropagation();
        setShowPackageCreateModal(true);
        setIsPackageEdit(true);
        setOldPackageName(name);
        setCurrentPackageName(name);
    }

    const removePackage = (e: any, pack: any) => {
        e.stopPropagation();
        let currentAddedPacks = [...addedPackageList];
        if (packCurrentTab == pack) {
            setPackCurrentTab(currentAddedPacks[0]);
        }
        currentAddedPacks = currentAddedPacks.filter((item: any) => item !== pack);
        if (currentAddedPacks.length == 0) {
            setPackCurrentTab(null);
        }
        setAddedPackageList(currentAddedPacks);
        let currentServiceData = [...selectedServiceData];
        currentServiceData = currentServiceData.filter((item: any) => item.package !== pack);
        setSelectedServiceData(currentServiceData);
    }

    const handleMoveService = (service: any, serviceIndex: any, packName: any, serviceListIndex: any) => {
        let currentServiceData = [...selectedServiceData];
        currentServiceData[serviceListIndex].services.splice(serviceIndex, 1);
        currentServiceData?.map((item: any) => {
            if (item.package == packName) {
                item.services.push(service);
                item.service_subtotal = calculateServiceSubtotal(item.services);
            }
        })
        currentServiceData[serviceListIndex].service_subtotal = calculateServiceSubtotal(currentServiceData[serviceListIndex].services);
        setSelectedServiceData(currentServiceData);
    }

    const calculateServiceSubtotal = (services: any) => {
        let total = 0;
        services?.filter((item: any) => !item?.is_optional)?.map((item: any) => {
            switch (item.price_type) {
                case 'FIXED':
                    total += item.price * item.quantity;
                    break;
                case 'MINIMUM_PRICE':
                    total += item.price ? parseFloat(item.price) : 0;
                    break;
                case 'PRICE_RANGE':
                    total += item.price_range_start ? parseFloat(item.price_range_start) : 0;
                    break;
                default:
                    break;
            }
        })
        return total;
    }

    const calcIndividualServiceTotal = (service: any) => {
        let total = 0;
        switch (service.price_type) {
            case 'FIXED':
                total = service.price * service.quantity;
                break;
            case 'MINIMUM_PRICE':
                total = service.price ? parseFloat(service.price) : 0;
                break;
            case 'PRICE_RANGE':
                total = service.price_range_start ? parseFloat(service.price_range_start) : 0;
                break;
            default:
                break;
        }
        return total;
    }

    const reCalculateServiceSubtotal = (serviceListIndex: any) => {
        let currentServiceData = [...selectedServiceData];
        currentServiceData[serviceListIndex].service_subtotal = calculateServiceSubtotal(currentServiceData[serviceListIndex].services);
        setSelectedServiceData(currentServiceData);
    }

    const handleDragEnd = (event: DragEndEvent, serviceListIndex: any, data: any) => {
        let currentServiceData = [...selectedServiceData];
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = data.findIndex((item: any) => item.id === active.id);
            const newIndex = data.findIndex((item: any) => item.id === over.id);
            let movedData = data[oldIndex];
            currentServiceData[serviceListIndex].services.splice(oldIndex, 1);
            currentServiceData[serviceListIndex].services.splice(newIndex, 0, movedData);
            setSelectedServiceData(currentServiceData);
        }
    };

    const getDurationTypeLabel = (type: any) => {
        let currentType = durationTypes.find((item: any) => item.value == type);
        return currentType?.label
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

    const getServiceBillingLabel = (service: any) => {
        switch (service?.type) {
            case 'RECURRING':
                return `Billed every ${getDurationTypeLabel(service?.service_duration_type)} from ${generalData?.contract_start_type == "ON_SPECIFIC_DATE" ? (generalData?.contract_start_date ? format(generalData?.contract_start_date, 'dd MMMM yyyy') : '') : 'Acceptance'} until ${generalData?.contract_start_type == "ON_SPECIFIC_DATE" ? (generalData?.contract_end_date ? format(getServiceEndDate(generalData?.contract_end_date, service?.service_duration, service?.service_duration_type), 'dd MMMM yyyy') : '') : 'changed'} (${service?.service_duration} ${getDurationTypeLabel(service?.service_duration_type)})`;
            case 'ONE_OFF':
                return `Billied on ${service?.service_billing_on == 'PROPOSAL_END' ? 'completion' : service?.service_billing_on == 'SPECIFIC_DATE' ? (service?.service_billing_start_date ? format(service?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'acceptance'}`;
            case 'DEPOSIT':
                return `Billed on ${service?.service_billing_on == 'SPECIFIC_DATE' ? (service?.service_billing_start_date ? format(service?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'acceptance'}`;
            default:
                return '';
        }
    }

    const handleServiceSetting = (show: any, serviceListIndex: any) => {
        let currentServiceData = [...selectedServiceData];
        if (show) {
            setServiceSettingData((prevData: any) => {
                return {
                    ...prevData,
                    type: currentServiceData[serviceListIndex].type,
                    duration_type: currentServiceData[serviceListIndex].service_duration_type,
                    duration: currentServiceData[serviceListIndex].service_duration ? currentServiceData[serviceListIndex].service_duration : generalData?.contract_length ? generalData?.contract_length : 1,
                    billing_on: currentServiceData[serviceListIndex].service_billing_on,
                    billing_start_date: currentServiceData[serviceListIndex].service_billing_start_date,
                }
            })
        } else {
            setServiceSettingData(initialServiceSettingData);
            setServiceBillingDate(new Date());
        }
        currentServiceData[serviceListIndex].showServiceSetting = show;
        setSelectedServiceData(currentServiceData);
    }

    const handleServiceSettingChange = (value: any, key: any) => {
        setServiceSettingData((prevData: any) => {
            return {
                ...prevData,
                [key]: value,
            }
        })
    }

    const handleSaveServiceSettings = (serviceListIndex: any) => {
        let currentServiceData = [...selectedServiceData];
        currentServiceData[serviceListIndex].type = serviceSettingData.type;
        currentServiceData[serviceListIndex].service_duration = serviceSettingData.duration;
        currentServiceData[serviceListIndex].service_duration_type = serviceSettingData.duration_type;
        currentServiceData[serviceListIndex].service_billing_on = serviceSettingData.billing_on;
        currentServiceData[serviceListIndex].service_billing_start_date = serviceSettingData.billing_start_date;
        currentServiceData[serviceListIndex].showServiceSetting = false;
        setSelectedServiceData(currentServiceData);
    }

    const handleToogleTaxRates = (value: any, serviceListIndex: any) => {
        let currentServiceData = [...selectedServiceData];
        currentServiceData[serviceListIndex].tax_rate_enabled = value;
        setSelectedServiceData(currentServiceData);
    }

    const getRecurringBills = () => {
        let acceptanceServiceList: any = [];
        let totalBill = 0;
        selectedServiceData?.map((item: any) => {
            if (item.type == 'RECURRING') {
                acceptanceServiceList.push(item);
            }
        })
        acceptanceServiceList?.map((item: any) => {
            totalBill += item.service_subtotal * item.service_duration;
        })
        return totalBill;
    }

    const getOneOffAcceptanceBills = () => {
        let acceptanceServiceList: any = [];
        let totalBill = 0;
        selectedServiceData?.map((item: any) => {
            if ((item.service_billing_on == 'ACCEPTANCE' || item.service_billing_on == 'PROPOSAL_START') && item.type == 'ONE_OFF') {
                acceptanceServiceList.push(item);
            }
        })
        acceptanceServiceList?.map((item: any) => {
            totalBill += item.service_subtotal;
        })
        return totalBill;
    }

    const getDepositAcceptanceBills = () => {
        let depositInServices = 0;
        selectedServiceData?.forEach((item: any) => {
            if (item?.type !== 'ONE_OFF') {
                item?.services?.forEach((service: any) => {
                    depositInServices += Number(service?.deposit_amount) || 0;
                })
            }
        })
        return Number(depositInServices);
    }

    const getReccAcceptanceBills = () => {
        let acceptanceServiceList: any = [];
        let totalBill = 0;
        selectedServiceData?.map((item: any) => {
            if (item.service_billing_on == 'ACCEPTANCE' && item.type == 'RECURRING') {
                acceptanceServiceList.push(item);
            }
        })
        acceptanceServiceList?.map((item: any) => {
            totalBill += item.service_subtotal;
        })
        return totalBill;
    }

    const handleSummaryToggle = (key: any) => {
        setSummaryExpend((prevData: any) => {
            return {
                ...prevData,
                [key]: !prevData[key]
            }
        })
    }

    const getOneOffBills = () => {
        let laterServiceList: any = [];
        let totalBill = 0;
        selectedServiceData?.map((item: any) => {
            if (item.type !== 'RECURRING') {
                laterServiceList.push(item);
            }
        })
        laterServiceList?.map((item: any) => {
            totalBill += item.service_subtotal;
        })
        return totalBill;
    }

    const isShowDiscountSection = () => {
        let showDiscount = false;
        selectedServiceData?.forEach((serviceGroup: any) => {
            showDiscount = serviceGroup?.services?.some((service: any) => service?.discount && parseFloat(service?.discount) > 0);
        })
        return showDiscount;
    }

    const getTotalDiscount = () => {
        let totalDiscount = 0;
        selectedServiceData?.forEach((serviceGroup: any) => {
            serviceGroup?.services?.forEach((service: any) => {
                if (service?.discount && parseFloat(service?.discount) > 0) {
                    let serviceTotal = calcIndividualServiceTotal(service);
                    if (service?.discount_type === 'FIXED') {
                        totalDiscount += parseFloat(service?.discount);
                    } else if (service?.discount_type === 'PERCENTAGE') {
                        totalDiscount += (serviceTotal * parseFloat(service?.discount)) / 100;
                    }
                }
                totalDiscount = totalDiscount ? totalDiscount * parseInt(serviceGroup?.service_duration) : 0;
            })
        })
        return totalDiscount;
    }

    const getContractTotal = () => {
        let totalBill = 0;
        totalBill = getRecurringBills() + getOneOffBills();
        if (isShowDiscountSection()) {
            totalBill = totalBill - getTotalDiscount();
        }
        return totalBill;
    }

    const handleDropdownTrigger = (e: React.MouseEvent) => {
        if (addedPackageList.length >= 3) {
            e.preventDefault();
            e.stopPropagation();
            toast.push({ message: 'You can add maximum 3 packages', type: 'error' });
            return;
        }

        setShowAddPackageMenu(!showAddPackageMenu);
    };

    const getRecurrServices = () => {
        let groupByCardId = groupBy(selectedServiceData, 'service_card_id');
        let reccServices = [];
        for (let key in groupByCardId) {
            let service = groupByCardId[key];
            if (service?.[0]?.type == 'RECURRING') {
                reccServices.push(service?.[0]);
            }
        }
        return reccServices;
    }

    const getRecurrServicesLabel = (serviceData: any) => {
        if (serviceData?.service_duration_type == 'MONTHS') {
            return `Monthly recurring. Starts on ${serviceData?.service_billing_on === 'ACCEPTANCE' ? 'acceptance' : serviceData?.service_billing_on === 'SPECIFIC_DATE' ? (serviceData?.service_billing_start_date ? format(serviceData?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'completion'}`
        } else if (serviceData?.service_duration_type == 'YEARS') {
            return `Yearly recurring. Starts on ${serviceData?.service_billing_on === 'ACCEPTANCE' ? 'acceptance' : serviceData?.service_billing_on === 'SPECIFIC_DATE' ? (serviceData?.service_billing_start_date ? format(serviceData?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'completion'}`
        } else if (serviceData?.service_duration_type == 'DAYS') {
            return `Daily recurring. Starts on ${serviceData?.service_billing_on === 'ACCEPTANCE' ? 'acceptance' : serviceData?.service_billing_on === 'SPECIFIC_DATE' ? (serviceData?.service_billing_start_date ? format(serviceData?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'completion'}`
        } else if (serviceData?.service_duration_type == 'WEEKS') {
            return `Weekly recurring. Starts on ${serviceData?.service_billing_on === 'ACCEPTANCE' ? 'acceptance' : serviceData?.service_billing_on === 'SPECIFIC_DATE' ? (serviceData?.service_billing_start_date ? format(serviceData?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'completion'}`
        } else return '';
    }

    const getRecurrServicesPrice = (serviceData: any) => {
        return serviceData?.service_subtotal
    }

    const getOneTimeServices = () => {
        let groupByCardId = groupBy(selectedServiceData, 'service_card_id');
        let oneTimeServices = [];
        for (let key in groupByCardId) {
            let service = groupByCardId[key];
            if (service?.[0]?.type == 'ONE_OFF' && (service?.[0]?.service_billing_on != "ACCEPTANCE" && service?.[0]?.service_billing_on != "PROPOSAL_START")) {
                oneTimeServices.push(service?.[0]);
            }
        }
        return oneTimeServices;
    }

    const getOneTimeServicesLabel = (serviceData: any) => {
        return `Due on ${serviceData?.service_billing_on === 'ACCEPTANCE' ? 'acceptance' : serviceData?.service_billing_on === 'SPECIFIC_DATE' ? (serviceData?.service_billing_start_date ? format(serviceData?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'completion'}`
    }

    const getOneTimeServicesPrice = (serviceData: any) => {
        return serviceData?.service_subtotal;
    }

    const getVariableServices = () => {
        let allVariableServices: any = [];
        selectedServiceData?.forEach((serviceGroup: any) => {
            serviceGroup?.services?.forEach((service: any) => {
                if (service?.price_type == 'PRICE_RANGE') {
                    allVariableServices.push(service);
                }
            })
        })
        return allVariableServices;
    }

    const handleChnageRecipData = (key: any, value: any) => {
        setRecipientError((prevData: any) => {
            return {
                ...prevData,
                [key]: { showError: false, message: '' },
            }
        })
        setRecipientData((prevData: any) => {
            return {
                ...prevData,
                [key]: value,
            }
        })
        if (key == 'template_id') {
            getSelectedTemplateData(value, 'EMAIL');
        }
    }

    const checkValidData = () => {
        let isValid = true;
        let currentReipientError = { ...recipientError };
        switch (currentNotificationTab) {
            case 'EMAIL':
                if (!recipientData.email) {
                    isValid = false;
                    currentReipientError.email = { showError: true, message: 'Please enter email address.' };
                }
                if (recipientData.email && !isValidMail(recipientData.email)) {
                    isValid = false;
                    currentReipientError.email = { showError: true, message: 'Invalid Email address.' };
                }
                if (recipientData?.email && addedRecipientList?.email?.includes(recipientData.email)) {
                    isValid = false;
                    currentReipientError.email = { showError: true, message: 'Email already exists.' };
                }
                break;
            case 'WHATSAPP':
                if (!recipientData.wtsapp.countryCode) {
                    isValid = false;
                    currentReipientError.wtsapp = { showError: true, message: 'Please select country code.' };
                }
                if (!recipientData.wtsapp.phoneNumber) {
                    isValid = false;
                    currentReipientError.wtsapp = { showError: true, message: 'Please enter phone number.' };
                }
                if (recipientData?.wtsapp?.phoneNumber && addedRecipientList?.wtsapp?.some((item: any) => `${item.countryCode} ${item.phoneNumber}` === `${recipientData.wtsapp.countryCode} ${recipientData.wtsapp.phoneNumber}`)) {
                    isValid = false;
                    currentReipientError.wtsapp = { showError: true, message: 'Phone number already exists.' };
                }
                break;
            case 'SMS':
                if (!recipientData.sms.countryCode) {
                    isValid = false;
                    currentReipientError.sms = { showError: true, message: 'Please select country code.' };
                }
                if (!recipientData.sms.phoneNumber) {
                    isValid = false;
                    currentReipientError.sms = { showError: true, message: 'Please enter phone number.' };
                }
                if (recipientData?.sms?.phoneNumber && addedRecipientList?.sms?.some((item: any) => `${item.countryCode} ${item.phoneNumber}` === `${recipientData.sms.countryCode} ${recipientData.sms.phoneNumber}`)) {
                    isValid = false;
                    currentReipientError.sms = { showError: true, message: 'Phone number already exists.' };
                }
                break;
            default:
                break;
        }
        setRecipientError(currentReipientError);
        return isValid
    }

    const handleAddNewRecipient = () => {
        let currentRecipList = { ...addedRecipientList };
        let isValidData = checkValidData()
        if (!isValidData) {
            return;
        }
        switch (currentNotificationTab) {
            case 'EMAIL':
                currentRecipList.EMAIL.push(recipientData.email);
                break;
            case 'WHATSAPP':
                currentRecipList.WHATSAPP.push({
                    countryCode: recipientData.wtsapp.countryCode,
                    phoneNumber: recipientData.wtsapp.phoneNumber,
                })
                break;
            case 'SMS':
                currentRecipList.SMS.push({
                    countryCode: recipientData.sms.countryCode,
                    phoneNumber: recipientData.sms.phoneNumber,
                })
                break;
            default:
                break;
        }
        setRecipientData({
            email: '',
            wtsapp: {
                countryCode: '+61',
                phoneNumber: '',
            },
            sms: {
                countryCode: '+61',
                phoneNumber: '',
            }
        });
        setAddedRecipientList(currentRecipList);
    }

    const removeRecipient = (index: any) => {
        let currentRecipList = { ...addedRecipientList };
        switch (currentNotificationTab) {
            case 'EMAIL':
                currentRecipList.EMAIL.splice(index, 1);
                break;
            case 'WHATSAPP':
                currentRecipList.WHATSAPP.splice(index, 1);
                break;
            case 'SMS':
                currentRecipList.SMS.splice(index, 1);
                break;
            default:
                break;
        }
        setAddedRecipientList(currentRecipList);
    }

    const getAddRecipDisabled = () => {
        switch (currentNotificationTab) {
            case 'EMAIL':
                return !recipientData?.email;
            case 'WHATSAPP':
                return !recipientData?.wtsapp?.countryCode || !recipientData?.wtsapp?.phoneNumber;
            case 'SMS':
                return !recipientData?.sms?.countryCode || !recipientData?.sms?.phoneNumber;
            default:
                return false
        }
    }

    const handleXeroConnection = () => {
        if (credEntry?.data?.data?.some((item: any) => item?.integration_type?.toLowerCase() === 'xero')) {
            const id = credEntry?.data?.data?.find((item: any) => item?.integration_type?.toLowerCase() === 'xero')?.id
            setShowDisconnectModal({ show: true, id: id, name: 'Xero' });
            return;
        }
        const orgId = storedOrgId || Cookies.get('orgId');

        const url = `${process.env.NEXT_PUBLIC_INTREGATION_BASE_URL}/integrations/xero/connect?orgId=${orgId}&fromProposal=true`;

        const width = 820;
        const height = 650;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;

        window.open(
            url,
            "xero-connect",
            `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=no`
        );
    }

    const handleHubspotConnection = () => {
        if (credEntry?.data?.data?.some((item: any) => item?.integration_type?.toLowerCase() === 'hubspot')) {
            const id = credEntry?.data?.data?.find((item: any) => item?.integration_type?.toLowerCase() === 'hubspot')?.id
            setShowDisconnectModal({ show: true, id: id, name: 'Hubspot' });
            return;
        }
        const orgId = storedOrgId || Cookies.get('orgId');

        const url = `${process.env.NEXT_PUBLIC_INTREGATION_BASE_URL}/integrations/hubspot/connect?orgId=${orgId}&fromProposal=true`;

        const width = 820;
        const height = 650;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;

        window.open(
            url,
            "hubspot-connect",
            `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=no`
        );
    }

    const getClientName = (item: any) => {
        if (item?.crm_type == 'XERO') return item?.contact_details?.Name
        if (item?.crm_type == 'HUBSPOT') return item?.contact_details?.properties?.firstname + ' ' + item?.contact_details?.properties?.lastname
    }

    const getPlatformClientList = async () => {
        const orgId = storedOrgId || Cookies.get('orgId');
        let res = await fetch(`${process.env.NEXT_PUBLIC_INTREGATION_BASE_URL}/integrations/contact/list?orgId=${orgId}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });
        let body = await res.json().catch(() => ({}));
        if (body.success) {
            setExternalClientList(body.data);
            let newXeroOptions = body.data?.filter((item: any) => item?.crm_type == 'XERO').map((item: any) => {
                return {
                    label: getClientName(item),
                    value: item.crm_id,
                }
            })
            let isXeroConnected = credEntry?.data?.data?.some((item: any) => item?.integration_type?.toLowerCase() === 'xero');
            setXeroClientOptions(isXeroConnected ? newXeroOptions : []);
            let newHubspotOptions = body.data?.filter((item: any) => item?.crm_type == 'HUBSPOT').map((item: any) => {
                return {
                    label: getClientName(item),
                    value: item.crm_id,
                }
            })
            let isHubspotConnected = credEntry?.data?.data?.some((item: any) => item?.integration_type?.toLowerCase() === 'hubspot');
            setHubspotClientOptions(isHubspotConnected ? newHubspotOptions : []);
        }
    }

    const handleDisconnectModalClose = () => {
        setShowDisconnectModal({ show: false, id: null, name: '' });
    }

    const handleDiscardDraftClose = () => {
        setShowDiscardDraft(false);
    }

    const handleDiscardProposal = async () => {
        try {
            if (proposalId) {
                setDiscardLoading(true);
                await apiDelete<any>(`/proposal?proposal_id=${proposalId}`).then((res) => {
                    if (res.data.success) {
                        toast.push({
                            message: "Proposal discarded successfully",
                            type: "success",
                        });
                        setDiscardLoading(false);
                        router.push('/proposal/list');
                    }
                }).catch((err) => {
                    console.log('error in deleting proposal', err);
                });
            } else {
                router.push('/proposal/list');
            }
        } catch (error) {
            setDiscardLoading(false);
            console.log('error in discarding proposal', error);
        }
    }

    const handleDisconnectProposal = async () => {
        setDisconnectLoading(true);
        await apiDelete<any>(`/credentials/business/delete?id=${showDisconnectModal?.id}`).then((res) => {
            if (res.data.success) {
                useDataStore.getState().invalidate("credentials");
                setDisconnectLoading(false);
                getCredList();
                getPlatformClientList();
                handleDisconnectModalClose();
                setShowPlatformModal(false);
                toast.push({
                    message: "App disconnected successfully",
                    type: "success",
                })
            } else {
                setDisconnectLoading(false);
            }
        }).catch((err) => {
            setDisconnectLoading(false);
            console.log('error in delete credential', err)
        });
    }

    const handleClientSelect = (value: any) => {
        setGeneralDataError((prevData) => ({
            ...prevData,
            client_id: { error: false, message: '' },
        }))
        setGeneralData((prevData) => ({
            ...prevData,
            client_id: value
        }))
    }

    const onXeroValueChange = (value: any) => {
        let selectedClient: any = externalClientList?.find((item: any) => item?.crm_id == value);
        setClientData((prev: any) => ({
            ...prev,
            client_name: getClientName(selectedClient),
        }))
        let currentContactList = [...clientContactList]
        currentContactList[0].contact_name = getClientName(selectedClient);
        currentContactList[0].contact_email = selectedClient?.contact_details?.EmailAddress;
        setClientContactList(currentContactList);
        setShowAddClientDrawer(true);
    }

    const onHubspotValueChange = (value: any) => {
        let selectedClient: any = externalClientList?.find((item: any) => item?.crm_id == value);
        setClientData((prev: any) => ({
            ...prev,
            client_name: getClientName(selectedClient),
        }))
        let currentContactList = [...clientContactList]
        currentContactList[0].contact_name = getClientName(selectedClient);
        currentContactList[0].contact_email = selectedClient?.contact_details?.properties?.email;
        setClientContactList(currentContactList);
        setShowAddClientDrawer(true);
    }

    const getInternalClientList = async (force: boolean = false) => {
        if (force) {
            useDataStore.getState().invalidate("clientList");
            customfetch("clientList", () => apiGet<any>("/clients/list").then((r) => r.data), { force });
        } else {
            customfetch("clientList", () => apiGet<any>("/clients/list").then((r) => r.data));
        }
    }

    const getBusinessUserList = async () => {
        let selected_keys = {
            id: true,
            email: true,
            first_name: true,
            last_name: true
        }
        customfetch("userList", () => apiGet<any>(`/users/list?selected_keys=${JSON.stringify(selected_keys)}`).then((r) => r.data).catch((err) => {
            console.log('error in getting user list', err);
        }));
    }

    const getServiceList = async () => {
        customfetch("serviceList", () => apiGet<any>("/services/list").then((r) => r.data));
    }

    const getProposalList = async () => {
        customfetch("proposalList", () => apiGet<any>(`/proposal/name/list`).then((r) => r.data));
    }

    const getProposalTemplateList = async () => {
        await apiGet<any>(`/template/proposal/name/list`).then((res) => {
          if (res.data.success) {
            let proposalTempList = res?.data?.data?.map((item: any) => {
              return {
                label: item.proposal_name,
                value: item.id,
              }
            })
            setProposalTemplateList(proposalTempList);
          }
        }).catch((err) => {
          console.log('===Error in getting template list===', err);
        })
    }

    const getPackagesList = async () => {
        await apiGet<any>(`/package/name/list`)
            .then((res) => {
                if (res.data.success) {
                    let packNameList = res.data.data?.map((item: any) => {
                        return {
                            name: item.package_name,
                            value: item.id,
                            services: item.package_services,
                        }
                    });
                    setPackagesList(packNameList);
                }
            })
            .catch((err) => {
                console.log("error in getting package name list", err);
            }); 
    }

    const modifyServiceData = (services: any) => {
        let modifiedServiceData: any = [];
        if (services?.some((item: any) => item.package_name || item.package_id)) {
            let groupByPackageName = groupBy(services, 'package_name');
            let packageCardList = [];
            for (const key in groupByPackageName) {
                packageCardList.push({
                    package_name: key,
                    services: groupByPackageName[key]
                });
            }
            // let packageNames: any = services?.map((item: any) => item.package_name);
            // packageNames = [...new Set(packageNames)];
            let packageNames: any = [];
            packageCardList?.forEach((item: any) => {
                packageNames.push(item.package_name);
                item?.services?.forEach((service: any) => {
                    if (modifiedServiceData?.some((data: any) => data?.package == service.package_name && data?.service_card_id == service.service_card_id)) {
                        modifiedServiceData = modifiedServiceData?.map((data: any) => {
                            if (data?.package == service.package_name && data?.service_card_id == service.service_card_id) {
                                return {
                                    ...data,
                                    services: [...data.services, service]
                                }
                            }
                            return data;
                        })
                    } else {
                        let newObj = {
                            type: service.service_billing_type,
                            package: service?.package_name ? service?.package_name : '',
                            package_id: service?.package_id ? service?.package_id : null,
                            service_subtotal: calculateServiceSubtotal([service]),
                            service_duration_type: service?.service_duration_type,
                            service_duration: service?.service_duration,
                            service_billing_on: service?.service_billing_on,
                            service_billing_start_date: service?.service_billing_start_date,
                            service_card_id: service?.service_card_id ? service?.service_card_id : uuidv4(),
                            services: [service],
                            tax_rate_enabled: service?.tax_rate_enabled
                        }
                        modifiedServiceData.push(newObj);
                    }
                })
            });
            setAddedPackageList(packageNames);
            setPackCurrentTab(packageNames[0]);
        } else {
            services?.forEach((item: any) => {
                if (modifiedServiceData?.some((data: any) => data.service_card_id == item.service_card_id)) {
                    modifiedServiceData = modifiedServiceData?.map((data: any) => {
                        if (data.service_card_id == item.service_card_id) {
                            return {
                                ...data,
                                services: [...data.services, item]
                            }
                        }
                        return data;
                    })
                } else {
                    let newObj = {
                        type: item.service_billing_type,
                        package: item?.package_name ? item?.package_name : '',
                        package_id: item?.package_id ? item?.package_id : null,
                        service_subtotal: calculateServiceSubtotal([item]),
                        service_duration_type: item?.service_duration_type,
                        service_duration: item?.service_duration,
                        service_billing_on: item?.service_billing_on,
                        service_billing_start_date: item?.service_billing_start_date,
                        service_card_id: item?.service_card_id ? item?.service_card_id : uuidv4(),
                        services: [item],
                        tax_rate_enabled: item?.tax_rate_enabled
                    }
                    modifiedServiceData.push(newObj);
                }
            })
        }
        setSelectedServiceData(modifiedServiceData);
    }

    const getProposalDetails = async (proposalId: any) => {
        try {
            if (!proposalId) return;
            await apiGet<any>(`/proposal/details?proposal_id=${proposalId}`).then((res) => {
                if (res.data.success) {
                    setProposalDetails(res.data.data);
                }
            }).catch((err) => {
                console.log('error in getting proposal details', err);
            });
        } catch (error) {
            console.log('error in getting proposal details', error);
        }

    }

    const getProposalData = async (proposalId: any, copy_proposal: boolean = false) => {
        if (!proposalId) {
            setIntroEditorValue((prevData: any) => ({
                ...prevData,
                json: initialIntroEditorValue.json
            }));
            setTermsEditorValue((prevData: any) => ({
                ...prevData,
                json: initialTermsEditorValue.json
            }));
            setNxtStpEditorValue((prevData: any) => ({
                ...prevData,
                json: initialNextStepsEditorValue.json
            }));
            setEmailEditorValue((prevData: any) => ({
                ...prevData,
                json: initialMailNotifiEditorValue.json
            }))
            return;
        };
        setProposalDataLoading(true);
        await apiGet<any>(`/proposal?proposal_id=${proposalId}`).then((res) => {
            if (res.data.success) {
                let proposalData = res.data.data;
                setStripeData(proposalData?.stripeData);
                setPayData((prevData: any) => ({
                    ...prevData,
                    payment_required: proposalData?.payment_required,
                    pay_method: proposalData?.payment_provider
                }))
                setProposalData(proposalData);
                setProposalTriggerType(proposalData?.contract_start_type);
                setProposalStartDate(proposalData?.contract_start_date ? new Date(proposalData?.contract_start_date) : new Date());
                setGeneralData((prevData) => ({
                    ...prevData,
                    proposal_name: copy_proposal ? `${proposalData?.proposal_name} (Copy)` : proposalData?.proposal_name,
                    client_id: proposalData?.client_id,
                    is_auto_expire: proposalData?.is_auto_expire,
                    expire_in_days: proposalData?.auto_expire_days,
                    contract_start_type: proposalData?.contract_start_type,
                    contract_start_date: proposalData?.contract_start_date ? new Date(proposalData?.contract_start_date) : null,
                    contract_length: proposalData?.contract_length ? proposalData?.contract_length : null,
                    contract_custom_length: proposalData?.contract_custom_length,
                    contract_end_date: getContractEndDate(proposalData?.contract_start_date, proposalData.contract_length === 'custom' ? proposalData.contract_custom_length : proposalData.contract_length),
                }));
                setIntroData((prevData: any) => ({
                    ...prevData,
                    message_from: proposalData?.message_from?.email ? proposalData?.message_from?.email : prevData.message_from,
                    template_id: proposalData?.introduction_template_id ? proposalData?.introduction_template_id : null,
                    content_image_data: proposalData?.content_image_data,
                    content_video_data: proposalData?.content_video_data,
                    content_pdf_data: proposalData?.content_pdf_data,
                }));
                if (proposalData?.content_pdf_data?.url) {
                    setThemeSteps(['Splash Screen', 'Introduction', 'Brochure', 'Services', 'Pricing', 'Terms', 'Next Step'])
                }
                setIntroEditorValue((prevData: any) => ({
                    ...prevData,
                    json: !isLexicalEmpty(proposalData?.introduction_lexical_content) ? proposalData?.introduction_lexical_content : initialIntroEditorValue.json
                }));
                if (proposalData?.proposal_services?.length > 0) {
                    modifyServiceData(proposalData?.proposal_services);
                }
                setTermsData((prevData: any) => ({
                    ...prevData,
                    template_id: proposalData?.terms_template_id ? proposalData?.terms_template_id : null,
                }))
                setTermsEditorValue((prevData: any) => ({
                    ...prevData,
                    json: !isLexicalEmpty(proposalData?.terms_lexical_content) ? proposalData?.terms_lexical_content : initialTermsEditorValue.json
                }));
                setNxtStpData((prevData: any) => ({
                    ...prevData,
                    template_id: proposalData?.next_template_id ? proposalData?.next_template_id : null,
                }));
                setNxtStpEditorValue((prevData: any) => ({
                    ...prevData,
                    json: !isLexicalEmpty(proposalData?.next_lexical_content) ? proposalData?.next_lexical_content : initialNextStepsEditorValue.json
                }));
                setAppliedColor(proposalData?.proposal_theme_data ? proposalData?.proposal_theme_data?.theme_color : '#375dfb');
                setSelectedTemplateType(proposalData?.proposal_theme_data ? proposalData?.proposal_theme_data?.theme_template_type : 'dotted_template');
                let notifiMailData = proposalData?.notification_data?.find((item: any) => item?.type === 'email');
                let notifiWtsappData = proposalData?.notification_data?.find((item: any) => item?.type === 'whatsapp');
                let notifiSmsData = proposalData?.notification_data?.find((item: any) => item?.type === 'sms');
                setEmailEditorValue((prevData: any) => ({
                    ...prevData,
                    json: !isLexicalEmpty(notifiMailData?.content) ? notifiMailData?.content : initialMailNotifiEditorValue.json
                }))
                setSendNotification({
                    email: notifiMailData?.send_notification,
                    wtsapp: notifiWtsappData?.send_notification,
                    sms: notifiSmsData?.send_notification
                })
                setAddedRecipientList((prevData: any) => ({
                    ...prevData,
                    EMAIL: notifiMailData?.recipients?.map((item: any) => item?.email) || [],
                    WHATSAPP: notifiWtsappData?.recipients?.map((item: any) => {
                        return {
                            countryCode: item?.code,
                            phoneNumber: item?.phone
                        }
                    }) || [],
                    SMS: notifiSmsData?.recipients?.map((item: any) => {
                        return {
                            countryCode: item?.code,
                            phoneNumber: item?.phone
                        }
                    }) || [],
                }))
                setProposalDataLoading(false);
            };
        }).catch((err) => {
            setProposalDataLoading(false);
            console.log('error in getting proposal data', err)
        });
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

    const handleThumbnailType = (type: string) => {
        setThumbnailType(type);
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

    const getServicePriceValue = (services: any) => {
        let total = 0;
        if (services?.filter((item: any) => item.price_type != 'INCLUDED')?.every((item: any) => item.price_type == 'FIXED')) {
            services?.map((item: any) => {
                total += item.price * item.quantity;
            })
            return `$${total.toFixed(2)}`;
        } else {
            return 'Prices to be confirmed';
        }
    }

    const getIndivisualServicePriceValue = (service: any) => {
        let total = 0;
        switch (service?.price_type) {
            case 'FIXED':
                total = service.price * service.quantity;
                return `$${total.toFixed(2)}`;
            case 'UNIT_PRICE':
                return `$${service.price} ${getPriceChargeTypeLabel(service?.price_charge_type)}`;
            case 'MINIMUM_PRICE':
                return `From $${service.price}`;
            case 'PRICE_RANGE':
                return `From $${service.price_range_start} to $${service.price_range_end}`;
            case 'INCLUDED':
                return 'Included';
            default:
                return '';
        }
    }

    const handleApplyCopyData = (copy_proposal_id: any) => {
        getProposalData(copy_proposal_id, true);
    }

    useEffect(() => {
        const params = new URLSearchParams(searchParams.toString());
        const newProposalId: any = params.get("proposalId");
        setProposalId(newProposalId);
        const step: any = params.get("step");
        const copy_proposal_id = params.get('copy_proposal_id');
        const create_type = params.get('create_type');
        if (copy_proposal_id && create_type == 'copy') {
            handleApplyCopyData(copy_proposal_id);
        }
        if (newProposalId && step) {
            setCurrentStep(step);
            setProposalStatus('Draft');
        }
        getProposalData(newProposalId);
        getProposalDetails(newProposalId);
    }, [router])

    useEffect(() => {
        switch (currentStep) {
            case 'Introduction':
                getTemplateList('INTRODUCTION');
                break;
            case 'Terms & Sign':
                getTemplateList('TERMS');
                break;
            case 'Next Step':
                getTemplateList('NEXT');
                break;
            case 'Notification':
                getTemplateList('EMAIL');
                break;
            default:
                break;
        }
    }, [currentStep]);

    useEffect(() => {
        const handler = (event: MessageEvent) => {

            if (event.data?.type === "XERO_CONNECTED") {
                setShowPlatformModal(false);
                toast.push({ message: "Xero connected successfully 🎉", type: 'success' });
                useDataStore.getState().invalidate("credentials");
                getCredList();
                getPlatformClientList();
            }
            if (event.data?.type === "HUBSPOT_CONNECTED") {
                setShowPlatformModal(false);
                toast.push({ message: "Hubspot connected successfully 🎉", type: 'success' });
                useDataStore.getState().invalidate("credentials");
                getCredList();
                getPlatformClientList();
            }
        };

        window.addEventListener("message", handler);
        return () => window.removeEventListener("message", handler);
    }, []);

    useEffect(() => {
        const countries = countryList.getData().map((country: any) => ({
            value: country.code,
            label: country.name,
            flagCode: country.code.toLowerCase(),
        }));
        setCountryOptions(countries);
        getCredList();
        getInternalClientList();
        getBusinessUserList();
        getServiceList();
        getPackagesList();
        getProposalList();
        getProposalTemplateList();
    }, []);

    useEffect(() => {
        getPlatformClientList();
    }, [credEntry?.data?.data]);

    useEffect(() => {
        if (orgClientList?.data?.data?.length > 0) {
            let clients = orgClientList?.data?.data?.map((item: any) => {
                return {
                    label: item?.client_name,
                    value: item?.id,
                }
            })
            setInternalClientOptions(clients);
            if (!proposalId) {
                setGeneralData((prevData) => ({
                    ...prevData,
                    client_id: prevData?.client_id ? prevData?.client_id : clients?.[0]?.value
                }))
            }
        }
    }, [orgClientList?.data?.data]);

    useEffect(() => {
        if (bussinessUserList?.data?.data?.length > 0) {
            let users = bussinessUserList?.data?.data?.map((item: any) => {
                return {
                    label: `${getFullName(item)} <${item?.email}>`,
                    value: item?.email,
                }
            })
            setBusinessUserOptions(users);
            setIntroData((prevData: any) => ({
                ...prevData,
                message_from: users?.[0]?.value
            }))
            let clientUsers = bussinessUserList?.data?.data?.map((item: any) => {
                return {
                    label: `${getFullName(item)} <${item?.email}>`,
                    value: item?.id,
                }
            })
            setClientUserOptions(clientUsers);
        }
    }, [bussinessUserList?.data?.data]);

    useEffect(() => {
        if (serviceList?.data?.data?.length > 0) {
            let services = serviceList?.data?.data?.map((item: any) => {
                if (item.price_type == "FIXED") {
                    item.billing_mode = "AUTOMATIC";
                } else {
                    item.billing_mode = "MANUAL";
                }
                item.discount = 0;
                item.discount_type = "PERCENTAGE";
                item.tax = item.tax_rate == 'custom' ? `${item.tax_custom_rate}%` : `${item.tax_rate}%`;
                item.total = calcIndividualServiceTotal(item);
                return item;
            })
            setServicesList(services);
        }
    }, [serviceList?.data?.data]);

    const calenderShortcuts = [
        { label: "Today", date: new Date() },
        {
            label: "This Month",
            date: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
        {
            label: "Next Month",
            date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1),
        },
        {
            label: "This Year",
            date: new Date(new Date().getFullYear(), 0, 1),
        },
        {
            label: "Next Year",
            date: new Date(new Date().getFullYear() + 1, 0, 1),
        },
        {
            label: "This FY",
            date: startOfFinancialYear(new Date()),
        },
        {
            label: "Next FY",
            date: startOfNextFinancialYear(new Date()),
        },
    ];

    return (
        <div className="">
            {(proposalDataLoading || additionalDocLoading || stripeConnectLoading) && (
                <div className="absolute left-[58%] top-[55%] flex items-center justify-center">
                    <Loader2 className="animate-spin mr-2" size={40} color="#4D4DFF" />
                </div>
            )}
            <div className={`${(proposalDataLoading || additionalDocLoading || stripeConnectLoading) ? 'opacity-50 pointer-events-none' : ''}`}>
                <AddClientDrawer
                    clientData={clientData}
                    clientCreateLoading={clientCreateLoading}
                    open={showAddClientDrawer}
                    setOpen={setShowAddClientDrawer}
                    clientCurrentTab={clientCurrentTab}
                    showClientMoreDetails={showClientMoreDetails}
                    setShowClientMoreDetails={setShowClientMoreDetails}
                    handleClientTabChange={handleClientTabChange}
                    handleClintDataChange={handleClintDataChange}
                    clientContactList={clientContactList}
                    handleCodeChange={handleCodeChange}
                    handleComCodeChange={handleComCodeChange}
                    handleContactChange={handleContactChange}
                    handleAddNewContact={handleAddNewContact}
                    handleConMoreDetToggle={handleConMoreDetToggle}
                    removeContact={removeContact}
                    countryOptions={countryOptions}
                    handlePostalAddress={handlePostalAddress}
                    cancelAddClient={cancelAddClient}
                    saveClient={saveClient}
                    clientUserOptions={clientUserOptions}
                    showClientCreateError={showClientCreateError}
                />
                <Drawer direction="right" open={showAddServiceDrawer} onOpenChange={setShowAddServiceDrawer}>
                    <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-[100%]">
                        <div className="relative bg-[#F6F8FA] h-full rounded-[10px]">
                            <DrawerHeader className="p-0 bg-white rounded-t-[10px]">
                                <DrawerTitle>
                                    <div className="px-4 py-3 flex justify-between items-center border-b border-[#E2E4E9]">
                                        <span>Add Service</span>
                                        <div className="flex gap-2 items-center">
                                            <Button
                                                disabled={loading}
                                                variant="secondaryoutline"
                                                onClick={() => setShowAddServiceDrawer(false)}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                disabled={loading}
                                                variant="primary"
                                                onClick={handleSave}
                                            >
                                                {loading && <Loader2 className="animate-spin" />}
                                                Save
                                            </Button>
                                        </div>
                                    </div>
                                </DrawerTitle>
                            </DrawerHeader>
                            <div className="bg-[#F6F8FA] h-[87vh]">
                                <AddService
                                    showInnerHeader={false}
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
                        </div>
                    </DrawerContent>
                </Drawer>
                <SaveTemplateDrawer
                    heading="Add Introduction Template"
                    tempData={introTempData}
                    handleTempData={handleIntroTempData}
                    open={showAddIntroTempDrawer}
                    setOpen={setShowAddIntroTempDrawer}
                    cancelTemplate={cancelIntroTemplate}
                    saveTemplate={saveIntroTemplate}
                    editorValue={introTempEditorValue?.json}
                    handleChnageTempEditor={handleIntroTempEditorChange}
                    saveTempLoading={saveTempLoading}
                />
                <SaveTemplateDrawer
                    heading="Add Terms Template"
                    tempData={termsTempData}
                    handleTempData={handleTermsTempData}
                    open={showAddTermsTempDrawer}
                    setOpen={setShowAddTermsTempDrawer}
                    cancelTemplate={cancelTermsTemplate}
                    saveTemplate={saveTermsTemplate}
                    editorValue={termsTempEditorValue?.json}
                    handleChnageTempEditor={handleTermsTempEditorChange}
                    saveTempLoading={saveTempLoading}
                />
                <SaveTemplateDrawer
                    heading="Add Next Step Template"
                    tempData={nxtStpTempData}
                    handleTempData={handleNxtStpTempData}
                    open={showAddNxtStpTempDrawer}
                    setOpen={setShowAddNxtStpTempDrawer}
                    cancelTemplate={cancelNxtStpTemplate}
                    saveTemplate={saveNxtStpTemplate}
                    editorValue={nxtStpTempEditorValue?.json}
                    handleChnageTempEditor={handleNxtStpTempEditorChange}
                    saveTempLoading={saveTempLoading}
                />
                <SaveTemplateDrawer
                    heading="Add Email Template"
                    tempData={emailTempData}
                    handleTempData={handleEmailTempData}
                    open={showEmailNotifiDrawer}
                    setOpen={setShowEmailNotifiDrawer}
                    cancelTemplate={cancelEmailNotifiTemplate}
                    saveTemplate={saveEmailNotifiTemplate}
                    editorValue={emailTempEditorValue?.json}
                    handleChnageTempEditor={handleEmailNotifiEditorChange}
                    saveTempLoading={saveTempLoading}
                />
                <ImageUploadModal
                    open={currentContentType?.image?.showModal}
                    onClose={() => handleContentModalClose('image')}
                    fileData={imageContentData}
                    uploadLoading={uploadLoading?.image}
                    setFileData={setImageContentData}
                    addImageContent={addImageContent}
                />
                <VideoLinkModal
                    open={currentContentType?.video?.showModal}
                    onClose={() => handleContentModalClose('video')}
                    videoUrl={videoContentData}
                    setVideoUrl={setVideoContentData}
                    handleAddVideoContent={handleAddVideoContent}
                />
                <BrochureUploadModal
                    open={currentContentType?.brochure?.showModal}
                    onClose={() => handleContentModalClose('brochure')}
                    fileData={brochureContentData}
                    uploadLoading={uploadLoading?.brochure}
                    setFileData={setBrochureContentData}
                    addBrochureContent={addBrochureContent}
                />

                <Dialog open={showDiscardDraft} onOpenChange={handleDiscardDraftClose}>
                    <DialogTitle></DialogTitle>
                    <DialogContent isClosable={false} className="w-[350px] p-0">
                        <div className="flex flex-col items-center gap-2 p-4">
                            <div className="bg-[#FDEDF0] p-2 rounded-[10px]">
                                <Trash2 color="#F44336" size={16} />
                            </div>
                            <Label className="text-[15px]">Discard Draft?</Label>
                            <span className="text-[#525866] text-[13px] text-center">Are you sure you want to discard this proposal draft? This action cannot be undone.</span>
                        </div>
                        <DialogFooter className="border-t border-[#E2E4E9] py-4 px-5 flex justify-between">
                            <Button
                                disabled={discardLoading}
                                onClick={handleDiscardDraftClose}
                                variant="secondaryoutline"
                                className="w-full"
                                size='sm'
                            >
                                Cancel
                            </Button>
                            <Button
                                disabled={discardLoading}
                                onClick={handleDiscardProposal}
                                variant="danger"
                                className="w-full"
                                size='sm'
                            >
                                {discardLoading ? 'Discarding...' : 'Discard Draft'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={showDisconnectModal?.show} onOpenChange={handleDisconnectModalClose}>
                    <DialogTitle></DialogTitle>
                    <DialogContent isClosable={false} className="w-[300px] p-0">
                        <div className="flex flex-col items-center gap-2 p-4">
                            <div className="bg-[#FDEDF0] p-2 rounded-[10px]">
                                <Trash2 color="#F44336" size={16} />
                            </div>
                            <Label className="text-[15px]">Disconnect App?</Label>
                            <span className="text-[#525866] text-[13px] text-center">{`Are you sure you want to disconnect ${showDisconnectModal?.name} app?`}</span>
                        </div>
                        <DialogFooter className="border-t border-[#E2E4E9] py-4 px-5 flex justify-end">
                            <Button
                                disabled={disconnectLoading}
                                onClick={handleDisconnectModalClose}
                                variant="secondaryoutline"
                                size='sm'
                            >
                                Cancel
                            </Button>
                            <Button
                                disabled={disconnectLoading}
                                onClick={handleDisconnectProposal}
                                variant="danger"
                                size='sm'
                            >
                                {disconnectLoading ? 'Disconnecting...' : 'Disconnect'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={showServiceListModal} onOpenChange={handleServiceClose}>
                    <DialogContent className="w-[500px] p-0">
                        <DialogHeader className="border-b border-[#E2E4E9] py-4 px-5 flex flex-col gap-4">
                            <DialogTitle className="text-[15px] font-[500]">Select Services</DialogTitle>
                            <div className="relative">
                                <Search color="#868C98" size={18} className="absolute left-2 top-1/2 -translate-y-1/2" />
                                <Input
                                    type="text"
                                    placeholder="Search services..."
                                    className="w-full ps-8"
                                />
                            </div>
                        </DialogHeader>
                        <div className="flex flex-col gap-3 px-3 max-h-[35vh] overflow-y-auto">
                            {servicesList.map((service: any, index: any) => (
                                <span
                                    key={`${index}_${service.service_name}`}
                                    className="px-4 py-2 cursor-pointer hover:bg-[#f1f5f9] rounded-md"
                                    onClick={() => handleSelectService(service)}
                                >
                                    {service.service_name}
                                </span>
                            ))}
                        </div>
                        <DialogFooter className="border-t border-[#E2E4E9] p-3">
                            <Button
                                variant="secondaryoutline"
                                className="w-full flex items-center justify-center gap-2"
                                onClick={() => handleAddServiceDrawer()}
                            >
                                <Plus size={14} />
                                Add Services
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={showPackageListModal} onOpenChange={setShowPackageListModal}>
                    <DialogContent className="w-[500px] p-0">
                        <DialogHeader className="border-b border-[#E2E4E9] py-4 px-5 flex flex-col gap-4">
                            <DialogTitle className="text-[15px] font-[500]">Select Packages</DialogTitle>
                            <div className="relative">
                                <Search color="#868C98" size={18} className="absolute left-2 top-1/2 -translate-y-1/2" />
                                <Input
                                    type="text"
                                    placeholder="Search packages..."
                                    className="w-full ps-8"
                                />
                            </div>
                        </DialogHeader>
                        <div className="flex flex-col gap-3 px-3 mb-4 max-h-[35vh] overflow-y-auto">
                            {packagesList?.length === 0 && 
                                <div className="flex justify-center items-center my-5">
                                    <span className="text-[#868C98] font-[350] text-[12px]">No packages found</span>
                                </div>
                            }
                            {packagesList.map((pack: any, index: any) => (
                                <span
                                    key={`${index}_${pack.name}`}
                                    className="px-4 py-2 cursor-pointer hover:bg-[#f1f5f9] rounded-md flex items-center gap-2"
                                >
                                    <Checkbox
                                        onCheckedChange={(checked) => handleSelectPack(checked, pack)}
                                        id={`${index}_${pack.name}`}
                                    />
                                    <Label className="cursor-pointer text-[13px] text-[#525866]" htmlFor={`${index}_${pack.name}`}>{pack.name}</Label>
                                    <span className="text-[#868C98] font-[350] text-[12px]">{pack.services?.length} Services</span>
                                </span>
                            ))}
                        </div>
                        <DialogFooter className="border-t border-[#E2E4E9] p-3">
                            <Button
                                variant="secondaryoutline"
                                className="flex items-center justify-center gap-2"
                                onClick={() => cancelPackageSelection()}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                className="flex items-center justify-center gap-2"
                                onClick={() => handlePackageSelection()}
                            >
                                Select
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={showPackageCreateModal} onOpenChange={setShowPackageCreateModal}>
                    <DialogContent isClosable={false} className="w-[400px] p-0">
                        <DialogHeader className="pt-5 px-5">
                            <DialogTitle className="text-[15px] font-[500]">{isPackageEdit ? 'Edit' : 'Add'} Package</DialogTitle>
                        </DialogHeader>
                        <div className="flex flex-col gap-3 px-6 pb-4">
                            <LabelInput
                                onChange={(e) => handlePackageChange(e.target.value)}
                                value={currentPackageName}
                                id="package_name"
                                placeholder="Enter package name"
                                inputLabel="Package Name"
                                inputClassName={`w-full ${packageError.showError ? 'border-[#DF1C41]' : ''}`}
                                fieldClassName=""
                                labelClassName="text-[13px]"
                            />
                            {packageError.showError && (
                                <span className="text-[#DF1C41] text-[12px]">{packageError.message}</span>
                            )}
                        </div>
                        <DialogFooter className="border-t border-[#E2E4E9] p-3">
                            <Button
                                variant="secondaryoutline"
                                className="w-full flex items-center justify-center gap-2"
                                onClick={() => handleCancelPackageCreate()}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                className="w-full flex items-center justify-center gap-2"
                                onClick={() => handleSavePackage()}
                            >
                                Add
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={showServiceTypeModal} onOpenChange={setShowServiceTypeModal}>
                    <DialogContent isClosable={false} className="w-[750px] p-0">
                        <DialogHeader className="py-4 px-5 flex items-center">
                            <DialogTitle className="text-[15px] font-[500]">What type of service?</DialogTitle>
                        </DialogHeader>
                        <div className="flex items-center justify-center gap-5 p-4 px-10">
                            <div onClick={() => selectSeriveType('RECURRING')} className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-full h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
                                <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                                    <img
                                        src="/assets/components/recurring.svg"
                                        alt="Recurring Logo"
                                        className="w-5"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="font-[450] text-[15px]">Recurring</span>
                                    <span className="text-[#525866]">Billed on a regular schedule</span>
                                </div>
                            </div>
                            <div onClick={() => selectSeriveType('ONE_OFF')} className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-full h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
                                <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                                    <img
                                        src="/assets/components/one-off.svg"
                                        alt="One Off Logo"
                                        className="w-5"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="font-[450] text-[15px]">One Off</span>
                                    <span className="text-[#525866]">A single service billed once only.</span>
                                </div>
                            </div>
                            {/* <div onClick={() => selectSeriveType('DEPOSIT')} className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
                                <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                                    <img
                                        src="/assets/components/deposit.svg"
                                        alt="Deposit Logo"
                                        className="w-5"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="font-[450] text-[15px]">Deposit</span>
                                    <span className="text-[#525866]">An upfront amount paid before the work begins.</span>
                                </div>
                            </div> */}
                        </div>
                        <DialogDescription>
                        </DialogDescription>
                    </DialogContent>
                </Dialog>

                <Dialog open={showPlatformModal} onOpenChange={setShowPlatformModal}>
                    <DialogContent className="w-[600px] p-0">
                        <DialogHeader className="border-b border-[#E2E4E9] py-4 px-5 flex flex-col gap-1">
                            <DialogTitle>Choose a platform to import your clients</DialogTitle>
                            <DialogDescription>Import clients from your connected apps to save time and reduce manual data entry. Client names, emails, and contacts will be synced to your proposals and client list.</DialogDescription>
                        </DialogHeader>
                        <div className="flex items-center justify-center gap-3 p-4">
                            <div
                                onClick={handleXeroConnection}
                                className="cursor-pointer flex flex-col justify-center items-center gap-2 border border-[#E2E4E9] p-4 rounded-[10px] w-[10rem] h-[10rem] duration-200 hover:scale-[1.02] hover:border-[#375DFB] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]"
                            >
                                <img
                                    src="/assets/login/xero.svg"
                                    alt="Xero Logo"
                                    className="w-10"
                                />
                                <span className="font-[500]">Xero</span>
                                {credEntry?.data?.data?.some((item: any) => item.integration_type?.toLowerCase() === 'xero') && <span className="bg-[#EFFEFA] border border-[#C6EDE5] rounded-[99px] text-[#287F6E] text-[12px] py-1 px-3">Connected</span>}
                            </div>
                            <div
                                onClick={handleHubspotConnection}
                                className="flex flex-col justify-center items-center gap-2 border border-[#E2E4E9] p-4 rounded-[10px] w-[10rem] h-[10rem] duration-200 hover:scale-[1.02] hover:border-[#375DFB] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]"
                            >
                                <img
                                    src="/assets/login/hubspot.png"
                                    alt="Hubspot Logo"
                                    className="w-10"
                                />
                                <span className="font-[500]">HubSpot</span>
                                {credEntry?.data?.data?.some((item: any) => item.integration_type?.toLowerCase() === 'hubspot') && <span className="bg-[#EFFEFA] border border-[#C6EDE5] rounded-[99px] text-[#287F6E] text-[12px] py-1 px-3">Connected</span>}
                            </div>
                        </div>
                        <DialogDescription>
                        </DialogDescription>
                    </DialogContent>
                </Dialog>
                <div className="py-4 px-6 flex justify-between items-center w-full border-b border-[#E2E4E9]">
                    <div className="flex gap-4 items-center">
                        <h1 className="font-[500] text-[15px]">{proposalId ? 'Edit' : 'New'} Proposal</h1>
                        <div className="relative">
                            <Input
                                type="text"
                                placeholder="Proposal Name"
                                value={generalData.proposal_name}
                                onChange={(e) => handleGeneralDataChange(e.target.value, 'proposal_name')}
                                className="pe-[2.6rem] rounded-[10px] w-[25rem] focus-visible:border-ring focus-visible:border-[#4D4DFF] focus-visible:shadow-[0px_0px_0px_4px_#4D4DFF33]"
                            />
                            <PenLine size={14} className="absolute top-4 right-3" />
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className={`${getStatusClass()} flex items-center`}><Dot size={30} /> {proposalStatus}</span>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <div className="w-[10rem] flex items-center gap-1 border border-[#E2E4E9] rounded-[8px] px-4 py-[8px] cursor-pointer hover:border-[#4D4DFF] hover:text-[#4D4DFF] hover:bg-[#F2F3F9]">
                                    <FileText size={18} className="" />
                                    <span className="text-[13px]">Use Template</span>
                                </div>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                sideOffset={8}
                                className="w-70 h-[30rem] rounded-xl p-2 shadow-lg border-[#E2E4E9]"
                            >
                                {proposalTemplateList.map((item: any, index: any) => (
                                    <React.Fragment key={index}>
                                        <DropdownMenuItem
                                            onClick={() => handleSelectProposalTemplate(item?.value)}
                                        >
                                            {item?.label}
                                        </DropdownMenuItem>
                                    </React.Fragment>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Button
                            variant='secondaryoutline'
                            className="flex gap-2 items-center"
                            onClick={() => handlePreviewProposal()}
                        >
                            <Eye size={14} />
                            Preview
                        </Button>
                        <Button
                            variant='secondaryoutline'
                            onClick={() => setShowDiscardDraft(true)}
                        >
                            <Trash2 size={14} />
                        </Button>
                        <Button
                            variant='outline'
                            disabled={saveDraftLoading}
                            className="flex gap-2 items-center"
                            onClick={() => handleNextStep(true)}
                        >
                            {saveDraftLoading ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />}
                            Save as Draft
                        </Button>
                    </div>
                </div>
                <div className="flex gap-3 justify-between py-4 px-6 shadow-[0px_16px_32px_-12px_#585C5F1A]">
                    <div className="flex items-center gap-2 sm:w-[50rem] xl:w-[68vw] lg:w-[64vw] md:w-[70rem] overflow-y-auto">
                        {stepOrder.map((step, idx) => (
                            <div
                                key={step}
                                className={`flex gap-2 items-center cursor-pointer ${currentStep === step
                                    ? "font-semibold text-black"
                                    : "text-gray-400"
                                    }`}
                                onClick={() => handleTabClick(step)}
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
                                    <span className="text-[12px] text-nowrap">{(step)}</span>
                                </div>
                                {idx < stepOrder.length - 1 && (
                                    <div className="ml-1">
                                        <ChevronRight size={18} className="text-gray-300" />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-2">
                        {currentStep != "General" &&
                            <Button
                                variant='secondary'
                                onClick={() => handlePrevStep()}
                                disabled={
                                    proposalCreateLoading ||
                                    introSaveLoading ||
                                    serviceDataLoading ||
                                    additionalDocLoading ||
                                    termsDataLoading ||
                                    nextStepLoading ||
                                    themeLoading ||
                                    notificationLoading ||
                                    sendProposalLoading ||
                                    saveDraftLoading
                                }
                            >
                                <ChevronLeft size={14} />
                            </Button>
                        }
                        <Button
                            disabled={
                                proposalCreateLoading ||
                                introSaveLoading ||
                                serviceDataLoading ||
                                additionalDocLoading ||
                                termsDataLoading ||
                                nextStepLoading ||
                                themeLoading ||
                                notificationLoading ||
                                sendProposalLoading ||
                                saveDraftLoading
                            }
                            variant="primary"
                            className="flex items-center gap-2"
                            onClick={() => handleNextStep()}
                        >
                            {(
                                proposalCreateLoading ||
                                introSaveLoading ||
                                serviceDataLoading ||
                                additionalDocLoading ||
                                termsDataLoading ||
                                nextStepLoading ||
                                themeLoading ||
                                notificationLoading ||
                                sendProposalLoading
                            ) && <Loader2 className="animate-spin" size={14} />}
                            {currentStep == 'Notification' ? 'Send Proposal' : 'Next'}
                            {currentStep != 'Notification' && <ChevronRight size={14} />}
                        </Button>
                    </div>
                </div>

                {currentStep == "General" &&
                    <GeneralStep
                        generalData={generalData}
                        generalDataError={generalDataError}
                        proposalTrigger={proposalTrigger}
                        proposalTriggerType={proposalTriggerType}
                        contractLengthOptions={contractLengthOptions}
                        shortcuts={calenderShortcuts}
                        proposalStartDate={proposalStartDate}
                        handleStartDateChange={handleStartDateChange}
                        handleApplySelectedDate={handleApplySelectedDate}
                        handleCancelSelectedDate={handleCancelSelectedDate}
                        handleGeneralDataChange={handleGeneralDataChange}
                        handleCustomLength={handleCustomLength}
                        calendarOpen={calendarOpen}
                        setCalendarOpen={setCalendarOpen}
                        handleAddClientDrawer={handleAddClientDrawer}
                        handlePlatformModal={handlePlatformModal}
                        internalClientOptions={internalClientOptions}
                        xeroClientOptions={xeroClientOptions}
                        hubspotClientOptions={hubspotClientOptions}
                        handleClientSelect={handleClientSelect}
                        onXeroValueChange={onXeroValueChange}
                        onHubspotValueChange={onHubspotValueChange}
                    />
                }
                {currentStep == "Introduction" &&
                    <IntroductionStep
                        introData={introData}
                        introTempListOptions={introTempListOptions}
                        introDataError={introDataError}
                        handleIntroDataChange={handleIntroDataChange}
                        businessUserOptions={businessUserOptions}
                        handleTemplateDrawer={handleTemplateDrawer}
                        introEditorValue={introEditorValue?.json}
                        handleChangeEditor={handleIntroEditorChange}
                        handleAddContent={handleAddContent}
                        handleReplaceContent={handleReplaceContent}
                        handleRemoveContent={handleRemoveContent}
                        handleIntroTemplateSelect={handleIntroTemplateSelect}
                        loadedRef={introEditorLoadedRef}
                    />
                }
                {currentStep == "Add. Docs." &&
                    <AdditionalDocStep
                        ref={additionalDocRef}
                        setCurrentStep={setCurrentStep}
                        setAdditionalDocLoading={setAdditionalDocLoading}
                    />
                }
                {currentStep == "Services" &&
                    <div>
                        <ServicesStep
                            handleServiceModal={handleServiceModal}
                            handlePackageModal={handlePackageModal}
                            handleAddPackage={handleAddPackage}
                            addedPackageList={addedPackageList}
                            selectedServiceData={selectedServiceData}
                            handleServiceDataChange={handleServiceDataChange}
                            getBillingModeLabel={getBillingModeLabel}
                            getPriceTypeLabel={getPriceTypeLabel}
                            getDiscountTypeLabel={getDiscountTypeLabel}
                            addNewServiceCard={addNewServiceCard}
                            addNewService={addNewService}
                            price_charge_types={price_charge_types}
                            getPriceChargeTypeLabel={getPriceChargeTypeLabel}
                            handleDuplicateService={handleDuplicateService}
                            removeService={removeService}
                            removeServiceCard={removeServiceCard}
                            packCurrentTab={packCurrentTab}
                            handleSelectPackTab={handleSelectPackTab}
                            handleEditPackName={handleEditPackName}
                            removePackage={removePackage}
                            handleMoveService={handleMoveService}
                            reCalculateServiceSubtotal={reCalculateServiceSubtotal}
                            calcIndividualServiceTotal={calcIndividualServiceTotal}
                            handleDragEnd={handleDragEnd}
                            getServiceBillingLabel={getServiceBillingLabel}
                            handleServiceSetting={handleServiceSetting}
                            handleServiceSettingChange={handleServiceSettingChange}
                            serviceSettingData={serviceSettingData}
                            durationTypes={durationTypes}
                            shortcuts={calenderShortcuts}
                            handleBillingDateChange={handleBillingDateChange}
                            calendarOpen={billingCalendarOpen}
                            setCalendarOpen={setBillingCalendarOpen}
                            handleSelectBiingDate={handleSelectBiingDate}
                            handleCancelBillingDate={handleCancelBillingDate}
                            serviceBillingDate={serviceBillingDate}
                            handleSaveServiceSettings={handleSaveServiceSettings}
                            handleToogleTaxRates={handleToogleTaxRates}
                            showAddPackageMenu={showAddPackageMenu}
                            setShowAddPackageMenu={setShowAddPackageMenu}
                            handleDropdownTrigger={handleDropdownTrigger}
                            getRecurrServices={getRecurrServices}
                            getRecurrServicesLabel={getRecurrServicesLabel}
                            getRecurrServicesPrice={getRecurrServicesPrice}
                            getOneTimeServices={getOneTimeServices}
                            getOneTimeServicesLabel={getOneTimeServicesLabel}
                            getOneTimeServicesPrice={getOneTimeServicesPrice}
                            getVariableServices={getVariableServices}
                            getOneOffAcceptanceBills={getOneOffAcceptanceBills}
                            getDepositAcceptanceBills={getDepositAcceptanceBills}
                            getReccAcceptanceBills={getReccAcceptanceBills}
                            summaryExpend={summaryExpend}
                            handleSummaryToggle={handleSummaryToggle}
                        />
                    </div>
                }
                {currentStep == "Payments" &&
                    <PaymentStep
                        payData={payData}
                        handlePaymentData={handlePaymentData}
                        stripeData={stripeData}
                        stripeConnectLoading={stripeConnectLoading}
                    />
                }
                {currentStep == 'Terms & Sign' &&
                    <TermsAndSign
                        handleTermsTemplateDrawer={handleTermsTemplateDrawer}
                        handleTermsChangeEditor={handleTermsChangeEditor}
                        termsEditorValue={termsEditorValue?.json}
                        handleTermsChange={handleTermsChange}
                        termsData={termsData}
                        termsTempListOptions={termsTempListOptions}
                        loadedRef={termsLoadedRef}
                    />
                }
                {currentStep == 'Next Step' &&
                    <NextStep
                        handleNxtStpTemplateDrawer={handleNxtStpTemplateDrawer}
                        handleNxtStpChangeEditor={handleNxtStpChangeEditor}
                        nxtStpEditorValue={nxtStpEditorValue?.json}
                        handleNxtStpChange={handleNxtStpChange}
                        nxtStpData={nxtStpData}
                        nxtStpTempListOptions={nxtStpTempListOptions}
                        loadedRef={nxtStpLoadedRef}
                    />
                }
                {currentStep == 'Theme' &&
                    <ThemeStep
                        selectedTemplateType={selectedTemplateType}
                        handleSelectThemeTemplate={handleSelectThemeTemplate}
                        defaultColors={defaultColors}
                        addedColors={addedColors}
                        selectedColor={selectedColor}
                        appliedColor={appliedColor}
                        showColorPicker={showColorPicker}
                        openColorPicker={openColorPicker}
                        handleColorChange={handleColorChange}
                        colorMode={colorMode}
                        setColorMode={setColorMode}
                        handleAddNewColor={handleAddNewColor}
                        removeAddedColor={removeAddedColor}
                        handleApplyColor={handleApplyColor}
                        themeSteps={themeSteps}
                        handleCurrentThemeStep={handleCurrentThemeStep}
                        currentThemeStep={currentThemeStep}
                        applyBgStyle={applyBgStyle}
                        proposalData={proposalData}
                        proposalDetails={proposalDetails}
                        getEmbedUrl={getEmbedUrl}
                        handleThumbnailType={handleThumbnailType}
                        thumbnailType={thumbnailType}
                        getServicePriceValue={getServicePriceValue}
                        getIndivisualServicePriceValue={getIndivisualServicePriceValue}
                        getServicePriceLabel={getServicePriceLabel}
                        getServiceEndDate={getServiceEndDate}
                        getProposalData={getProposalData}
                        getProposalDetails={getProposalDetails}
                        proposalId={proposalId}
                    />
                }
                {currentStep == 'Notification' &&
                    <NotificationStep
                        handleNotfiTemplateDrawer={handleNotfiTemplateDrawer}
                        handleNotificationChangeEditor={handleNotificationChangeEditor}
                        emailEditorValue={emailEditorValue?.json}
                        wtsappContentValue={wtsappContentValue}
                        smsContentValue={smsContentValue}
                        currentNotificationTab={currentNotificationTab}
                        sendNotification={sendNotification}
                        handleSendNotifiCheck={handleSendNotifiCheck}
                        setCurrentNotificationTab={setCurrentNotificationTab}
                        recipientData={recipientData}
                        recipientError={recipientError}
                        handleRecipentCodeChange={handleRecipentCodeChange}
                        handleRecipientPhoneChange={handleRecipientPhoneChange}
                        addedRecipientList={addedRecipientList}
                        getAddRecipDisabled={getAddRecipDisabled}
                        handleChnageRecipData={handleChnageRecipData}
                        handleAddNewRecipient={handleAddNewRecipient}
                        removeRecipient={removeRecipient}
                        notificationError={notificationError}
                        emailTempListOptions={emailTempListOptions}
                        loadedRef={emailLoadedRef}
                    />
                }
            </div>
        </div>
    );
}