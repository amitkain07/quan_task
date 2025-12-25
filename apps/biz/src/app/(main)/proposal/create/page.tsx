"use client";

import { Button, Checkbox, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Input, Label, LabelInput, Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue, useToast } from "@spmfrontend/ui-components";
import { ChevronLeft, ChevronRight, Dot, Eye, Loader2, PenLine, Plus, Save, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { isValidMail } from "@/lib/utils";
import ThemeStep from "../ThemeStep";
import { apiDelete, apiGet, apiPost } from "@/app/helper/api";
import { useDataStore } from "@/app/store/data.store";
import { useAuthStore } from "@/app/store";
import Cookies from 'js-cookie';
import { useRouter, useSearchParams } from "next/navigation";

type Step = "General" | "Introdution" | "Services" | "Add. Docs." | "Terms & Sign" | "Next Step" | "Theme" | "Notification";
import AdditionalDocStep, { AdditionalDocStepRef } from "../AdditionDocStpe";

const stepOrder: Step[] = [
    "General",
    "Introdution",
    "Services",
    "Add. Docs.",
    "Terms & Sign",
    "Next Step",
    "Theme",
    'Notification'
];

const durationTypes = [
    { label: 'Days', value: 'DAYS' },
    { label: 'Weeks', value: 'WEEKS' },
    { label: 'Months', value: 'MONTHS' },
    { label: 'Years', value: 'YEARS' }
]

const contractLengthOptions = [
    { label: '1 Month', value: 1 },
    { label: '3 Month', value: 3 },
    { label: '6 Month', value: 6 },
    { label: '12 Month', value: 12 },
    { label: '24 Month', value: 24 },
    { label: '36 Month', value: 36 },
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
    parter_id: '',
    manager_id: '',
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

const dummyServiceList = [
    {
        "id": "1",
        "service_name": "Monthly Bookkeeping & Reconciliation",
        billing_mode: "AUTOMATIC",
        price_type: "FIXED",
        quantity: 1,
        price_charge_type: "PER_DAY",
        price: 100,
        price_range_start: 100,
        price_range_end: 400,
        discount: 0,
        discount_type: "PERCENTAGE",
        tax: 0,
        total: 100
    },
    {
        "id": "2",
        "service_name": "Quarterly BAS Preparation & Lodgement",
        billing_mode: "MANUAL",
        price_type: "UNIT_PRICE",
        quantity: 1,
        price_charge_type: "PER_DAY",
        price: 100,
        price_range_start: 100,
        price_range_end: 400,
        discount: 0,
        discount_type: "PERCENTAGE",
        tax: 0,
        total: 100
    },
    {
        "id": "3",
        "service_name": "Annual Financial Statements Preparation",
        billing_mode: "MANUAL",
        price_type: "MINIMUM_PRICE",
        quantity: 1,
        price_charge_type: "PER_DAY",
        price: 100,
        price_range_start: 100,
        price_range_end: 400,
        discount: 0,
        discount_type: "PERCENTAGE",
        tax: 0,
        total: 100
    },
    {
        "id": "4",
        "service_name": "Accounts Payable Management",
        billing_mode: "MANUAL",
        price_type: "PRICE_RANGE",
        quantity: 1,
        price_charge_type: "PER_DAY",
        price: 100,
        price_range_start: 100,
        price_range_end: 400,
        discount: 0,
        discount_type: "PERCENTAGE",
        tax: 0,
        total: 100
    },
    {
        "id": "5",
        "service_name": "Accounts Receivable Management",
        billing_mode: "",
        price_type: "INCLUDED",
        quantity: 1,
        price_charge_type: "PER_DAY",
        price: 100,
        price_range_start: 100,
        price_range_end: 400,
        discount: 0,
        discount_type: "PERCENTAGE",
        tax: 0,
        total: 100
    }
]

const dummyPackageList = [
    {
        id: '1', name: 'Essential Compliance', services: [
            {
                "id": "1",
                "service_name": "Monthly Bookkeeping & Reconciliation",
                billing_mode: "AUTOMATIC",
                price_type: "FIXED",
                quantity: 1,
                price_charge_type: "PER_DAY",
                price: 100,
                price_range_start: 100,
                price_range_end: 400,
                discount: 0,
                discount_type: "PERCENTAGE",
                tax: 0,
                total: 100
            }
        ]
    },
    {
        id: '2', name: 'Premium Compliance', services: [
            {
                "id": "1",
                "service_name": "Annual Bookkeeping & Reconciliation",
                billing_mode: "AUTOMATIC",
                price_type: "FIXED",
                quantity: 1,
                price_charge_type: "PER_DAY",
                price: 100,
                price_range_start: 100,
                price_range_end: 400,
                discount: 0,
                discount_type: "PERCENTAGE",
                tax: 0,
                total: 100
            }
        ]
    }
]

const initialServiceSettingData = {
    type: 'RECURRING',
    duration_type: 'MONTHS',
    duration: 1,
    billing_on: 'ACCEPTANCE',
    billing_start_date: Date.now(),
}

const billing_modes = [
    { value: 'AUTOMATIC', label: 'Automatic' },
    { value: 'MANUAL', label: 'Manual' }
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

export default function ProposalCreatePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const customfetch = useDataStore((s) => s.fetch);
    const cache = useDataStore((s) => s.cache);
    const storedOrgId = useAuthStore((s) => s.orgId);
    const credEntry = cache["credentials"];
    const orgClientList = cache["clientList"];
    let toast = useToast();
    const [externalClientList, setExternalClientList] = useState([]);
    const [internalClientOptions, setInternalClientOptions] = useState([]);
    const [xeroClientOptions, setXeroClientOptions] = useState([]);
    const [hubspotClientOptions, setHubspotClientOptions] = useState([]);
    const [disconnectLoading, setDisconnectLoading] = useState(false);
    const [countryOptions, setCountryOptions] = useState<{ value: string; label: string, flagCode: string }[]>([]);
    const [proposalStatus, setProposalStatus] = useState("Not Saved");
    const [currentStep, setCurrentStep] = useState<Step>("General");
    const [proposalTriggerType, setProposalTriggerType] = useState("ON_ACCEPTANCE");
    const [proposalStartDate, setProposalStartDate] = useState<Date | undefined>(new Date());
    const [serviceBillingDate, setServiceBillingDate] = useState<Date | undefined>(new Date());
    const [proposalCreateLoading, setProposalCreateLoading] = useState(false);
    const [calendarOpen, setCalendarOpen] = useState(false)
    const [billingCalendarOpen, setBillingCalendarOpen] = useState(false)
    const [showAddClientDrawer, setShowAddClientDrawer] = useState(false);
    const [showAddIntroTempDrawer, setShowAddIntroTempDrawer] = useState(false);
    const [showAddTermsTempDrawer, setShowAddTermsTempDrawer] = useState(false);
    const [showAddNxtStpTempDrawer, setShowAddNxtStpTempDrawer] = useState(false);
    const [showEmailNotifiDrawer, setShowEmailNotifiDrawer] = useState(false);
    const [showWtsappNotifiDrawer, setShowWtsappNotifiDrawer] = useState(false);
    const [showSmsNotifiDrawer, setShowSmsNotifiDrawer] = useState(false);
    const [clientCurrentTab, setClientCurrentTab] = useState<'details' | 'company'>('details');
    const [showClientMoreDetails, setShowClientMoreDetails] = useState(false);
    const [generalData, setGeneralData] = useState<Record<string, any>>({
        proposal_name: 'Untitled Proposal',
        client_id: null,
        is_auto_expire: false,
        expire_in_days: 1,
        contract_start_type: 'ON_SPECIFIC_DATE',
        contract_start_date: new Date(),
        contract_length: 1,
        contract_custom_length: 1,
        contract_end_date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate())
    })
    const [generalDataError, setGeneralDataError] = useState<Record<string, any>>({
        proposal_name: { error: false, message: '' },
        client_id: { error: false, message: '' },
        expire_in_days: { error: false, message: '' },
    })
    const [clientData, setClientData] = useState<any>(ClientDataSchema);
    const [clientContactList, setClientContactList] = useState<any>(contactSchema);
    const [showDisconnectModal, setShowDisconnectModal] = useState({show: false, id: null, name: ''});
    const [showPlatformModal, setShowPlatformModal] = useState(false);
    const [introEditorValue, setIntroEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [introTempEditorValue, setIntroTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [termsEditorValue, setTermsEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [termsTempEditorValue, setTermsTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [nxtStpEditorValue, setNxtStpEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [nxtStpTempEditorValue, setNxtStpTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [emailEditorValue, setEmailEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [emailTempEditorValue, setEmailTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [wtsappEditorValue, setWtsappEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [wtsappTempEditorValue, setWtsappTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [smsEditorValue, setSmsEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [smsTempEditorValue, setSmsTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [currentNotificationTab, setCurrentNotificationTab] = useState('email');
    const [recipientData, setRecipientData] = useState<any>({
        countryCode: '+61',
        phoneNumber: '',
        email: '',
    });
    const [recipientError, setRecipientError] = useState<any>({
        email: { showError: false, message: '' },
        wtsapp: { showError: false, message: '' },
        sms: { showError: false, message: '' },
    })
    const [addedRecipientList, setAddedRecipientList] = useState<any>({
        email: [],
        wtsapp: [],
        sms: []
    });
    const [currentContentType, setCurrentContentType] = useState({
        image: { showModal: false },
        video: { showModal: false },
        brochure: { showModal: false }
    });
    const [imageContentData, setImageContentData] = useState(null);
    const [videoContentData, setVideoContentData] = useState('');
    const [brochureContentData, setBrochureContentData] = useState(null);
    const [addServiceIndex, setAddServiceIndex] = useState(null);
    const [showServiceListModal, setShowServiceListModal] = useState(false);
    const [showPackageListModal, setShowPackageListModal] = useState(false);
    const [showPackageCreateModal, setShowPackageCreateModal] = useState(false);
    const [showServiceTypeModal, setShowServiceTypeModal] = useState(false);
    const [packCurrentTab, setPackCurrentTab] = useState<any>(null);
    const [addedPackageList, setAddedPackageList] = useState<any>([]);
    const [currentPackageName, setCurrentPackageName] = useState('');
    const [oldPackageName, setOldPackageName] = useState('');
    const [isPackageEdit, setIsPackageEdit] = useState(false);
    const [selectedPacks, setSelectedPacks] = useState<any>([]);
    const [selectedServiceData, setSelectedServiceData] = useState<any>([]);
    const [currentSelectedService, setCurrentSelectedService] = useState<any>([]);
    const [servicesList, setServicesList] = useState<any>([]);
    const [packagesList, setPackagesList] = useState<any>([]);
    const [serviceSettingData, setServiceSettingData] = useState<any>(initialServiceSettingData);

    
    const additionalDocRef = useRef<AdditionalDocStepRef>(null);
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
        return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth() + value, new Date(startDate).getDate())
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
    const handleCreateProposal = async () => {
        try {
            let isValidData = validateProposalData();
            if (!isValidData) return;
            setProposalCreateLoading(true);
            let payload = {
                ...generalData,
                contract_length: JSON.stringify(generalData.contract_length),
                expire_in_days: generalData?.expire_in_days ? parseInt(generalData?.expire_in_days) : 0,
                contract_custom_length: generalData?.contract_custom_length ? parseInt(generalData?.contract_custom_length) : 0
            }
            let res = await apiPost<any>('/proposal', payload);
            if (res.data.success) {
                setProposalCreateLoading(false);
                let proposalId = res.data.data;
                const nextStep = stepOrder[stepOrder.indexOf(currentStep) + 1];
                const params = new URLSearchParams(searchParams.toString());
                params.set("proposalId", proposalId);
                params.set("step", nextStep);

                router.replace(`?${params.toString()}`, { scroll: false });
                setCurrentStep(nextStep);
                setProposalStatus('Draft');
            }
        } catch (error) {
            setProposalCreateLoading(false);
            console.log('===Error in creating proposal===', error);
        }
    }

    const handleNextStep = () => {
        if (currentStep == 'General') {
            handleCreateProposal();
        }
        if(currentStep === 'Add. Docs.') {
            additionalDocRef.current?.onNext();
        }
    }

    const handlePrevStep = () => {
        const prevStep = stepOrder[stepOrder.indexOf(currentStep) - 1];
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
        customfetch("credentials", () => apiGet<Credential[]>("/credentials/list").then((r) => r.data));
    }

    const handleClientTabChange = (tab: 'details' | 'company') => {
        setClientCurrentTab(tab);
    }

    const handleClintDataChange = (name: any, value: any) => {
        setClientData((prevData: any) => ({
            ...prevData,
            [name]: value
        }))
    }

    const handleAddNewContact = () => {
        const newContact = { salutation: '', name: '', email: '', phone: '', phone_code: '', addressee: '', is_expended: false, is_primary: false, order: clientContactList.length + 1 };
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
        setClientContactList(contactList);
    }

    const handlePhoneChange = useCallback((value: string) => {
        let contactList = [...clientContactList];
        contactList[0].phone = value;
        setClientContactList(contactList);
    }, []);

    const handleRecipientPhoneChange = useCallback((value: string) => {
        setRecipientError((prevData: any) => ({
            ...prevData,
            wtsapp: { showError: false, message: '' },
            sms: { showError: false, message: '' }
        }))
        setRecipientData((prevData: any) => ({
            ...prevData,
            phoneNumber: value
        }))
    }, []);

    const handleComPhoneChange = useCallback((value: string) => {
        let clientContData = { ...clientData };
        clientContData.company_info.phone = value;
        setClientData(clientContData);
    }, []);

    const handleCodeChange = useCallback((nextCode?: any) => {
        if (nextCode) {
            let contactList = [...clientContactList];
            contactList[0].phone_code = nextCode?.code;
            setClientContactList(contactList);
        }
    }, []);

    const handleRecipentCodeChange = useCallback((nextCode?: any) => {
        if (nextCode) {
            setRecipientData((prevData: any) => ({
                ...prevData,
                countryCode: nextCode?.code
            }))
        }
    }, [])

    const handleComCodeChange = useCallback((nextCode?: any) => {
        if (nextCode) {
            let clientContData = { ...clientData };
            clientContData.company_info.phone_code = nextCode?.code;
            setClientData(clientContData);
        }
    }, []);

    const cancelAddClient = () => {
        setShowAddClientDrawer(false);
        setShowClientMoreDetails(false);
        setClientCurrentTab('details');
        setClientData(ClientDataSchema);
        setClientContactList(contactSchema);
    }

    const saveClient = () => {
        setShowAddClientDrawer(false);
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
            case 'email':
                setShowEmailNotifiDrawer(true);
                setEmailTempEditorValue(emailEditorValue);
                break;
            case 'wtsapp':
                setShowWtsappNotifiDrawer(true);
                setWtsappTempEditorValue(wtsappEditorValue);
                break;
            case 'sms':
                setShowSmsNotifiDrawer(true);
                setSmsTempEditorValue(smsEditorValue);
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

    const cancelWtsappNotifiTemplate = () => {
        setShowWtsappNotifiDrawer(false);
    }

    const cancelSmsNotifiTemplate = () => {
        setShowSmsNotifiDrawer(false);
    }

    const saveIntroTemplate = () => {
        setShowAddIntroTempDrawer(false);
    }

    const saveTermsTemplate = () => {
        setShowAddTermsTempDrawer(false);
    }

    const saveNxtStpTemplate = () => {
        setShowAddNxtStpTempDrawer(false);
    }

    const saveEmailNotifiTemplate = () => {
        setShowEmailNotifiDrawer(false);
    }

    const saveWtsappNotifiTemplate = () => {
        setShowWtsappNotifiDrawer(false);
    }

    const saveSmsNotifiTemplate = () => {
        setShowSmsNotifiDrawer(false);
    }

    const handleIntroEditorChange = (value: any) => {
        setIntroEditorValue(value);
    }

    const handleTermsChangeEditor = (value: any) => {
        setTermsEditorValue(value);
    }

    const handleNxtStpChangeEditor = (value: any) => {
        setNxtStpEditorValue(value);
    }

    const handleNotificationChangeEditor = (value: any) => {
        switch (currentNotificationTab) {
            case 'email':
                setEmailEditorValue(value);
                break;
            case 'wtsapp':
                setWtsappEditorValue(value);
                break;
            case 'sms':
                setSmsEditorValue(value);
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

    const handleWtsappNotifiEditorChange = (value: any) => {
        setWtsappTempEditorValue(value);
    }

    const handleSmsNotifiEditorChange = (value: any) => {
        setSmsTempEditorValue(value);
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
                break;
            case 'video':
                setVideoContentData('');
                break;
            case 'brochure':
                setBrochureContentData(null);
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

    const addImageContent = () => {
        setCurrentContentType((prevData: any) => ({
            ...prevData,
            image: { showModal: false }
        }));
        setVideoContentData('');
        setBrochureContentData(null);
    }

    const handleAddVideoContent = () => {
        setCurrentContentType((prevData: any) => ({
            ...prevData,
            video: { showModal: false }
        }));
        setImageContentData(null);
        setBrochureContentData(null);
    }

    const addBrochureContent = () => {
        setCurrentContentType((prevData: any) => ({
            ...prevData,
            brochure: { showModal: false }
        }));
        setImageContentData(null);
        setVideoContentData('');
    }

    const handleServiceModal = () => {
        setShowServiceListModal(true);
    }

    const handlePackageModal = () => {
        setShowPackageListModal(true);
    }

    const handleAddPackage = () => {
        setShowPackageCreateModal(true);
    }

    const handleSelectService = (service: any) => {
        if (addServiceIndex !== null) {
            let currentServiceData = [...selectedServiceData];
            currentServiceData[addServiceIndex].services.push(service);
            currentServiceData[addServiceIndex].service_subtotal = calculateServiceSubtotal(currentServiceData[addServiceIndex].services);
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
        if (currentServiceData.length == 0) {
            currentServiceData[0] = {
                ...currentServiceData[0],
                type: type,
                service_subtotal: calculateServiceSubtotal([currentSelectedService]),
                sercice_duration_type: 'MONTHS',
                service_duration: generalData?.contract_length ? generalData?.contract_length : 1,
                service_billing_on: 'ACCEPTANCE',
                service_billing_start_date: Date.now(),
                services: [currentSelectedService],
                tax_rate_enabled: false
            };
        } else {
            let newData = {
                type: type,
                package: packCurrentTab ? packCurrentTab : '',
                service_subtotal: calculateServiceSubtotal([currentSelectedService]),
                sercice_duration_type: 'MONTHS',
                service_duration: generalData?.contract_length ? generalData?.contract_length : 1,
                service_billing_on: 'ACCEPTANCE',
                service_billing_start_date: Date.now(),
                services: [currentSelectedService],
                tax_rate_enabled: false
            }
            currentServiceData.push(newData);
        }
        setSelectedServiceData(currentServiceData);
        setCurrentSelectedService(null);
        setShowServiceTypeModal(false);
    }

    const handleServiceDataChange = (key: any, value: any, index: any, listIndex: any) => {
        let currentServiceData = [...selectedServiceData];
        currentServiceData[listIndex].services[index][key] = value;
        currentServiceData[listIndex].service_subtotal = calculateServiceSubtotal(currentServiceData[listIndex].services);
        if (key == 'price_type') {
            if (value == 'INCLUDED') {
                currentServiceData[listIndex].services[index].billing_mode = null
                currentServiceData[listIndex].services[index].price = 0
            } else if (value !== 'FIXED') {
                currentServiceData[listIndex].services[index].billing_mode = 'MANUAL'
            } else {
                currentServiceData[listIndex].services[index].billing_mode = 'AUTOMATIC'
            }
        }
        if (key == 'quantity' && currentServiceData[listIndex].services[index].price_type !== 'INCLUDED') {
            currentServiceData[listIndex].service_subtotal = calculateServiceSubtotal(currentServiceData[listIndex].services);
        }
        setSelectedServiceData(currentServiceData);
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
        currentServiceData[listIndex].services.push(item);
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
    }

    const handleSavePackage = () => {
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
                    type: 'recurring',
                    service_subtotal: 0,
                    sercice_duration_type: 'MONTHS',
                    service_duration: generalData?.contract_length ? generalData?.contract_length : 1,
                    service_billing_on: 'ACCEPTANCE',
                    service_billing_start_date: Date.now(),
                    services: [],
                    tax_rate_enabled: false
                };
            } else {
                let newData = {
                    package: currentPackageName,
                    type: 'recurring',
                    service_subtotal: 0,
                    sercice_duration_type: 'MONTHS',
                    service_duration: generalData?.contract_length ? generalData?.contract_length : 1,
                    service_billing_on: 'ACCEPTANCE',
                    service_billing_start_date: Date.now(),
                    services: [],
                    tax_rate_enabled: false
                }
                currentServiceData.push(newData);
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
        if (currentAddedPacks.length == 0) {
            currentAddedPacks?.push('Package 1');
            currentServiceData = currentServiceData?.map((item: any) => {
                return {
                    ...item,
                    package: 'Package 1'
                }
            })
        }
        newPacks?.map((pack: any) => {
            if (!currentAddedPacks.includes(pack?.name)) {
                currentAddedPacks.push(pack?.name);
            }
            let newData = {
                package: pack?.name,
                type: 'recurring',
                service_subtotal: calculateServiceSubtotal(pack?.services),
                sercice_duration_type: 'MONTHS',
                service_duration: generalData?.contract_length ? generalData?.contract_length : 1,
                service_billing_on: 'ACCEPTANCE',
                service_billing_start_date: Date.now(),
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
        services?.map((item: any) => {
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
                return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth() + duration, new Date(startDate).getDate());
            case 'YEARS':
                return new Date(new Date(startDate).getFullYear() + duration, new Date(startDate).getMonth(), new Date(startDate).getDate());
            default:
                return '';
        }
    }

    const getServiceBillingLabel = (service: any) => {
        switch (service?.service_billing_on) {
            case 'ACCEPTANCE':
            case 'PROPOSAL_START':
                return `Billed every ${getDurationTypeLabel(service?.sercice_duration_type)} from ${generalData?.contract_start_type == "ON_SPECIFIC_DATE" ? (generalData?.contract_start_date ? format(generalData?.contract_start_date, 'dd MMMM yyyy') : '') : 'Acceptance'} until ${generalData?.contract_start_type == "ON_SPECIFIC_DATE" ? (generalData?.contract_end_date ? format(getServiceEndDate(generalData?.contract_end_date, service?.service_duration, service?.sercice_duration_type), 'dd MMMM yyyy') : '') : 'changed'} (${service?.service_duration} ${getDurationTypeLabel(service?.sercice_duration_type)})`;
            case 'PROPOSAL_END':
                return `Billed every ${getDurationTypeLabel(service?.sercice_duration_type)} from ${generalData?.contract_start_type == "ON_SPECIFIC_DATE" ? (generalData?.contract_end_date ? format(generalData?.contract_end_date, 'dd MMMM yyyy') : '') : 'the end of the proposal'} until ${generalData?.contract_start_type == "ON_SPECIFIC_DATE" ? (generalData?.contract_end_date ? format(getServiceEndDate(generalData?.contract_end_date, service?.service_duration, service?.sercice_duration_type), 'dd MMMM yyyy') : '') : 'changed'} (${service?.service_duration} ${getDurationTypeLabel(service?.sercice_duration_type)})`;
            case 'SPECIFIC_DATE':
                return `Billed every ${getDurationTypeLabel(service?.sercice_duration_type)} from ${service?.service_billing_start_date ? format(service?.service_billing_start_date, 'dd MMMM yyyy') : ''} until ${service?.service_billing_start_date ? format(getServiceEndDate(service?.service_billing_start_date, service?.service_duration, service?.sercice_duration_type), 'dd MMMM yyyy') : ''} (${service?.service_duration} ${getDurationTypeLabel(service?.sercice_duration_type)})`;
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
                    duration_type: currentServiceData[serviceListIndex].sercice_duration_type,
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
        currentServiceData[serviceListIndex].sercice_duration_type = serviceSettingData.duration_type;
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

    const getAcceptanceBills = () => {
        let acceptanceServiceList: any = [];
        let totalBill = 0;
        selectedServiceData?.map((item: any) => {
            if (item.service_billing_on == 'ACCEPTANCE') {
                acceptanceServiceList.push(item);
            }
        })
        acceptanceServiceList?.map((item: any) => {
            totalBill += item.service_subtotal * item.service_duration;
        })
        return totalBill;
    }

    const getLaterBills = () => {
        let laterServiceList: any = [];
        let totalBill = 0;
        selectedServiceData?.map((item: any) => {
            if (item.service_billing_on !== 'ACCEPTANCE') {
                laterServiceList.push(item);
            }
        })
        laterServiceList?.map((item: any) => {
            totalBill += item.service_subtotal * item.service_duration;
        })
        return totalBill;
    }

    const getContractTotal = () => {
        let totalBill = 0;
        totalBill = getAcceptanceBills() + getLaterBills();
        return totalBill;
    }

    const handleChnageRecipEmail = (value: any) => {
        setRecipientError((prevData: any) => {
            return {
                ...prevData,
                email: { showError: false, message: '' },
            }
        })
        setRecipientData((prevData: any) => {
            return {
                ...prevData,
                email: value,
            }
        })
    }

    const checkValidData = () => {
        let isValid = true;
        let currentReipientError = { ...recipientError };
        switch (currentNotificationTab) {
            case 'email':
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
            case 'wtsapp':
                if (!recipientData.countryCode) {
                    isValid = false;
                    currentReipientError.wtsapp = { showError: true, message: 'Please select country code.' };
                }
                if (!recipientData.phoneNumber) {
                    isValid = false;
                    currentReipientError.wtsapp = { showError: true, message: 'Please enter phone number.' };
                }
                if (recipientData?.phoneNumber && addedRecipientList?.wtsapp?.some((item: any) => `${item.countryCode} ${item.phoneNumber}` === `${recipientData.countryCode} ${recipientData.phoneNumber}`)) {
                    isValid = false;
                    currentReipientError.wtsapp = { showError: true, message: 'Phone number already exists.' };
                }
                break;
            case 'sms':
                if (!recipientData.countryCode) {
                    isValid = false;
                    currentReipientError.sms = { showError: true, message: 'Please select country code.' };
                }
                if (!recipientData.phoneNumber) {
                    isValid = false;
                    currentReipientError.sms = { showError: true, message: 'Please enter phone number.' };
                }
                if (recipientData?.phoneNumber && addedRecipientList?.sms?.some((item: any) => `${item.countryCode} ${item.phoneNumber}` === ` ${recipientData.countryCode} ${recipientData.phoneNumber}`)) {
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
            case 'email':
                currentRecipList.email.push(recipientData.email);
                break;
            case 'wtsapp':
                currentRecipList.wtsapp.push({
                    countryCode: recipientData.countryCode,
                    phoneNumber: recipientData.phoneNumber,
                })
                break;
            case 'sms':
                currentRecipList.sms.push({
                    countryCode: recipientData.countryCode,
                    phoneNumber: recipientData.phoneNumber,
                })
                break;
            default:
                break;
        }
        setRecipientData({
            email: '',
            countryCode: '+61',
            phoneNumber: '',
        });
        setAddedRecipientList(currentRecipList);
    }

    const removeRecipient = (index: any) => {
        let currentRecipList = { ...addedRecipientList };
        switch (currentNotificationTab) {
            case 'email':
                currentRecipList.email.splice(index, 1);
                break;
            case 'wtsapp':
                currentRecipList.wtsapp.splice(index, 1);
                break;
            case 'sms':
                currentRecipList.sms.splice(index, 1);
                break;
            default:
                break;
        }
        setAddedRecipientList(currentRecipList);
    }

    const getAddRecipDisabled = () => {
        switch (currentNotificationTab) {
            case 'email':
                return !recipientData?.email;
            case 'wtsapp':
                return !recipientData?.countryCode || !recipientData?.phoneNumber;
            case 'sms':
                return !recipientData?.countryCode || !recipientData?.phoneNumber;
            default:
                return false
        }
    }

    const handleXeroConnection = () => {
        if (credEntry?.data?.data?.some((item: any) => item?.integration_type?.toLowerCase() === 'xero')) {
            const id = credEntry?.data?.data?.find((item: any) => item?.integration_type?.toLowerCase() === 'xero')?.id
            setShowDisconnectModal({show: true, id: id, name: 'Xero' });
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
            setShowDisconnectModal({show: true, id: id, name: 'Hubspot' });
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
        setShowDisconnectModal({show: false, id: null, name: '' });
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

    const getInternalClientList = async () => {
        customfetch("clientList", () => apiGet<any>("/clients/list").then((r) => r.data)); 
    }

    useEffect(() => {
       const params = new URLSearchParams(searchParams.toString());
       const proposalId = params.get("proposalId");
       const step: any = params.get("step");
       if (proposalId && step) {
           setCurrentStep(step);
           setProposalStatus('Draft');
       }
    }, [router])

    useEffect(() => {
    const handler = (event: MessageEvent) => {
        
        if (event.data?.type === "XERO_CONNECTED") {
            setShowPlatformModal(false);
            toast.push({ message: "Xero connected successfully 🎉", type: 'success'});
            useDataStore.getState().invalidate("credentials");
            getCredList();
            getPlatformClientList();
        }
        if (event.data?.type === "HUBSPOT_CONNECTED") {
            setShowPlatformModal(false);
            toast.push({ message: "Hubspot connected successfully 🎉", type: 'success'});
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
        setServicesList(dummyServiceList);
        setPackagesList(dummyPackageList);
        getCredList();
        getInternalClientList();
    }, []);

    useEffect(() => {
        if (credEntry?.data?.data?.length > 0) {
            getPlatformClientList();
        }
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
        }
    }, [orgClientList?.data?.data]);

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
            <AddClientDrawer
                clientData={clientData}
                open={showAddClientDrawer}
                setOpen={setShowAddClientDrawer}
                clientCurrentTab={clientCurrentTab}
                showClientMoreDetails={showClientMoreDetails}
                setShowClientMoreDetails={setShowClientMoreDetails}
                handleClientTabChange={handleClientTabChange}
                handleClintDataChange={handleClintDataChange}
                clientContactList={clientContactList}
                handlePhoneChange={handlePhoneChange}
                handleComPhoneChange={handleComPhoneChange}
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
            />
            <SaveTemplateDrawer
                heading="Add Introduction Template"
                open={showAddIntroTempDrawer}
                setOpen={setShowAddIntroTempDrawer}
                cancelTemplate={cancelIntroTemplate}
                saveTemplate={saveIntroTemplate}
                editorValue={introTempEditorValue?.json}
                handleChnageTempEditor={handleIntroTempEditorChange}
            />
            <SaveTemplateDrawer
                heading="Add Terms Template"
                open={showAddTermsTempDrawer}
                setOpen={setShowAddTermsTempDrawer}
                cancelTemplate={cancelTermsTemplate}
                saveTemplate={saveTermsTemplate}
                editorValue={termsTempEditorValue?.json}
                handleChnageTempEditor={handleTermsTempEditorChange}
            />
            <SaveTemplateDrawer
                heading="Add Terms Template"
                open={showAddNxtStpTempDrawer}
                setOpen={setShowAddNxtStpTempDrawer}
                cancelTemplate={cancelNxtStpTemplate}
                saveTemplate={saveNxtStpTemplate}
                editorValue={nxtStpTempEditorValue?.json}
                handleChnageTempEditor={handleNxtStpTempEditorChange}
            />
            <SaveTemplateDrawer
                heading="Add Email Template"
                open={showEmailNotifiDrawer}
                setOpen={setShowEmailNotifiDrawer}
                cancelTemplate={cancelEmailNotifiTemplate}
                saveTemplate={saveEmailNotifiTemplate}
                editorValue={emailTempEditorValue?.json}
                handleChnageTempEditor={handleEmailNotifiEditorChange}
            />
            <SaveTemplateDrawer
                heading="Add Whatsapp Template"
                open={showWtsappNotifiDrawer}
                setOpen={setShowWtsappNotifiDrawer}
                cancelTemplate={cancelWtsappNotifiTemplate}
                saveTemplate={saveWtsappNotifiTemplate}
                editorValue={wtsappTempEditorValue?.json}
                handleChnageTempEditor={handleWtsappNotifiEditorChange}
            />
            <SaveTemplateDrawer
                heading="Add SMS Template"
                open={showSmsNotifiDrawer}
                setOpen={setShowSmsNotifiDrawer}
                cancelTemplate={cancelSmsNotifiTemplate}
                saveTemplate={saveSmsNotifiTemplate}
                editorValue={smsTempEditorValue?.json}
                handleChnageTempEditor={handleSmsNotifiEditorChange}
            />
            <ImageUploadModal
                open={currentContentType?.image?.showModal}
                onClose={() => handleContentModalClose('image')}
                fileData={imageContentData}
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
                setFileData={setBrochureContentData}
                addBrochureContent={addBrochureContent}
            />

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

            <Dialog open={showServiceListModal} onOpenChange={setShowServiceListModal}>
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
                            inputClassName="w-full"
                            fieldClassName=""
                            labelClassName="text-[13px]"
                        />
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
                    <div className="flex items-center justify-center gap-3 p-4">
                        <div onClick={() => selectSeriveType('recurring')} className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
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
                        <div onClick={() => selectSeriveType('one_off')} className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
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
                        <div onClick={() => selectSeriveType('deposit')} className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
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
                        </div>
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
                    <h1 className="font-[500] text-[15px]">New Proposal</h1>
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
                    <Select>
                        <SelectTrigger className="w-[200px] h-[40px] rounded-[10px] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33] data-[state=open]:border-[#4D4DFF]">
                            <SelectValue placeholder="Use Template" />
                        </SelectTrigger>
                        <SelectContent className="border-[#E2E4E9] rounded-[16px]">
                            <SelectGroup className="list">
                                {/* <SelectItem className="h-10" value="est">Eastern Standard Time (EST)</SelectItem> */}
                                <SelectItem className="h-10 flex items-center justify-center px-2 w-full" disabled value="none">No Template</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                    <Button
                        variant='secondaryoutline'
                        className="flex gap-2 items-center"
                    >
                        <Eye size={14} />
                        Preview
                    </Button>
                    <Button
                        variant='secondaryoutline'
                    >
                        <Trash2 size={14} />
                    </Button>
                    <Button
                        variant='outline'
                        className="flex gap-2 items-center"
                    >
                        <Save size={14} />
                        Save as Draft
                    </Button>
                </div>
            </div>
            <div className="flex gap-3 justify-between py-4 px-6 shadow-[0px_16px_32px_-12px_#585C5F1A]">
                <div className="flex items-center gap-2 ms-[4rem]">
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
                                <span className="text-[12px]">{(step)}</span>
                            </div>
                            {idx < stepOrder.length - 1 && (
                                <div className="ml-2">
                                    <ChevronRight size={18} className="text-gray-300" />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    {currentStep != "General" && <Button
                        variant='secondary'
                        onClick={() => handlePrevStep()}
                    >
                        <ChevronLeft size={14} />
                    </Button>}
                    <Button
                        disabled={proposalCreateLoading}
                        variant="primary"
                        className="flex items-center gap-2"
                        onClick={() => handleNextStep()}
                    >
                        {proposalCreateLoading && <Loader2 className="animate-spin" size={14} />}
                        Next
                        <ChevronRight size={14} />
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
            {currentStep == "Introdution" &&
                <IntroductionStep
                    handleTemplateDrawer={handleTemplateDrawer}
                    introEditorValue={introEditorValue?.json}
                    handleChangeEditor={handleIntroEditorChange}
                    handleAddContent={handleAddContent}
                    imageContentData={imageContentData}
                    videoContentData={videoContentData}
                    brochureContentData={brochureContentData}
                    handleReplaceContent={handleReplaceContent}
                    handleRemoveContent={handleRemoveContent}
                />
            }
            {currentStep == "Add. Docs." &&
                <AdditionalDocStep
                    ref={additionalDocRef}
                    setCurrentStep={setCurrentStep}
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
                        getAcceptanceBills={getAcceptanceBills}
                        getLaterBills={getLaterBills}
                        getContractTotal={getContractTotal}
                    />
                </div>
            }
            {currentStep == 'Terms & Sign' &&
                <TermsAndSign
                    handleTermsTemplateDrawer={handleTermsTemplateDrawer}
                    handleTermsChangeEditor={handleTermsChangeEditor}
                    termsEditorValue={termsEditorValue?.json}
                />
            }
            {currentStep == 'Next Step' &&
                <NextStep
                    handleNxtStpTemplateDrawer={handleNxtStpTemplateDrawer}
                    handleNxtStpChangeEditor={handleNxtStpChangeEditor}
                    nxtStpEditorValue={nxtStpEditorValue?.json}
                />
            }
            {currentStep == 'Theme' &&
                <ThemeStep />
            }
            {currentStep == 'Notification' &&
                <NotificationStep
                    handleNotfiTemplateDrawer={handleNotfiTemplateDrawer}
                    handleNotificationChangeEditor={handleNotificationChangeEditor}
                    emailEditorValue={emailEditorValue?.json}
                    wtsappEditorValue={wtsappEditorValue?.json}
                    smsEditorValue={smsEditorValue?.json}
                    currentNotificationTab={currentNotificationTab}
                    setCurrentNotificationTab={setCurrentNotificationTab}
                    recipientData={recipientData}
                    recipientError={recipientError}
                    handleRecipentCodeChange={handleRecipentCodeChange}
                    handleRecipientPhoneChange={handleRecipientPhoneChange}
                    addedRecipientList={addedRecipientList}
                    getAddRecipDisabled={getAddRecipDisabled}
                    handleChnageRecipEmail={handleChnageRecipEmail}
                    handleAddNewRecipient={handleAddNewRecipient}
                    removeRecipient={removeRecipient}
                />
            }
        </div>
    );
}