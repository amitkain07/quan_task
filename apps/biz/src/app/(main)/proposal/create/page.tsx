"use client";

import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Input, Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@spmfrontend/ui-components";
import { ChevronLeft, ChevronRight, Dot, Eye, PenLine, Save, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import countryList from 'country-list';
import GeneralStep from "../GeneralStep";
import AddClientDrawer from "../../common/CommonDrawer/AddClientDrawer";
import IntroductionStep from "../IntroductionStep";
import AddIntroTempDrawer from "../../common/CommonDrawer/AddIntroTempDrawer";
import ImageUploadModal from "../../common/CommonDrawer/ImageUploadModal";
import BrochureUploadModal from "../../common/CommonDrawer/BrochureUploadModal";
import VideoLinkModal from "../../common/CommonDrawer/VideoLinkModal";
import AdditionalDocStep, { AdditionalDocStepRef } from "../AdditionDocStpe";

type Step = "General" | "Introdution" | "Services" | "Add. Docs." | "Terms & Sign" | "Next Step" | "Presentation";

const stepOrder: Step[] = [
    "General",
    "Introdution",
    "Services",
    "Add. Docs.",
    "Terms & Sign",
    "Next Step",
    "Presentation"
];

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
        phone_code: '+1',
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
        phone_code: '+1',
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

export default function ProposalCreatePage() {
    const [countryOptions, setCountryOptions] = useState<{ value: string; label: string, flagCode: string }[]>([]);
    const [proposalStatus, setProposalStatus] = useState("Not Saved");
    const [currentStep, setCurrentStep] = useState<Step>("General");
    const [proposalTriggerType, setProposalTriggerType] = useState("ON_ACCEPTANCE");
    const [proposalStartDate, setProposalStartDate] = useState<Date | undefined>(new Date());
    const [calendarOpen, setCalendarOpen] = useState(false)
    const [showAddClientDrawer, setShowAddClientDrawer] = useState(false);
    const [showAddIntroTempDrawer, setShowAddIntroTempDrawer] = useState(false);
    const [clientCurrentTab, setClientCurrentTab] = useState<'details' | 'company'>('details');
    const [showClientMoreDetails, setShowClientMoreDetails] = useState(false);
    const [generalData, setGeneralData] = useState<Record<string, any>>({
        proposal_name: 'Untitled Proposal',
        is_auto_expire: false,
        expire_in_days: 1,
        contract_start_type: 'ON_SPECIFIC_DATE',
        contract_start_date: new Date(),
        contract_length: 1,
        contract_custom_length: 1,
        contract_end_date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate())
    })
    const [clientData, setClientData] = useState<any>(ClientDataSchema);
    const [clientContactList, setClientContactList] = useState<any>(contactSchema);
    const [showPlatformModal, setShowPlatformModal] = useState(false);
    const [introEditorValue, setIntroEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [introTempEditorValue, setIntroTempEditorValue] = useState<{ json: any; html: string }>({ json: '', html: '' });
    const [currentContentType, setCurrentContentType] = useState({
        image: {showModal: false},
        video: {showModal: false},
        brochure: {showModal: false}
    });
    const [imageContentData, setImageContentData] = useState(null);
    const [videoContentData, setVideoContentData] = useState('');
    const [brochureContentData, setBrochureContentData] = useState(null);
    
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

    const handleApplySelectedDate = () => {
        setGeneralData((prevData) => ({
            ...prevData,
            contract_start_date: proposalStartDate,
            contract_end_date: getContractEndDate(proposalStartDate, prevData.contract_length === 'custom' ? prevData.contract_custom_length : prevData.contract_length)
        }));
        setCalendarOpen(false);
    }

    const handleCancelSelectedDate = () => {
        setProposalStartDate(generalData?.contract_start_date);
        setCalendarOpen(false);
    }

    const getContractEndDate = (startDate: any, value: any) => {
        return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth() + value, new Date(startDate).getDate())
    }

    const handleGeneralDataChange = (value: any, name: any) => {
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

    const handleNextStep = () => {
        const nextStep = stepOrder[stepOrder.indexOf(currentStep) + 1];
        if(currentStep === 'Add. Docs.') {
            additionalDocRef.current?.onNext();
        } else {
            setCurrentStep(nextStep);
            setProposalStatus('Draft');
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

    const handleComCodeChange = useCallback((nextCode?: any) => {
        if (nextCode) {
            let clientContData = { ...clientData };
            clientContData.company_info.phone_code = nextCode?.code;
            setClientData(clientContData);
        }
    }, []);

    const cancelAddClient = () => {
        setShowAddClientDrawer(false);
    }

    const saveClient = () => {
        setShowAddClientDrawer(false);
    }

    const handleTemplateDrawer = () => {
        setShowAddIntroTempDrawer(true);
        setIntroTempEditorValue(introEditorValue);
    }

    const cancelIntroTemplate = () => {
        setShowAddIntroTempDrawer(false);
    }

    const saveIntroTemplate = () => {
        setShowAddIntroTempDrawer(false);
    }

    const handleIntroEditorChange = (value: any) => {
        setIntroEditorValue(value);
    }

    const handleIntroTempEditorChange = (value: any) => {
        setIntroTempEditorValue(value);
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
            [type]: {showModal: false}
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

      useEffect(() => {
        const countries = countryList.getData().map((country: any) => ({
          value: country.code,
          label: country.name,
          flagCode: country.code.toLowerCase(),
        }));
        setCountryOptions(countries);
      }, []);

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
            <AddIntroTempDrawer
                open={showAddIntroTempDrawer}
                setOpen={setShowAddIntroTempDrawer}
                cancelTemplate={cancelIntroTemplate}
                saveTemplate={saveIntroTemplate}
                editorValue={introTempEditorValue?.json}
                handleChnageTempEditor={handleIntroTempEditorChange}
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
            <Dialog open={showPlatformModal} onOpenChange={setShowPlatformModal}>
                <DialogContent className="w-[600px] p-0">
                    <DialogHeader className="border-b border-[#E2E4E9] py-4 px-5 flex flex-col gap-1">
                        <DialogTitle>Choose a platform to import your clients</DialogTitle>
                        <DialogDescription>Import clients from your connected apps to save time and reduce manual data entry. Client names, emails, and contacts will be synced to your proposals and client list.</DialogDescription>
                    </DialogHeader>
                    <div className="flex items-center justify-center gap-3 p-4">
                        <div className="cursor-pointer flex flex-col justify-center items-center gap-2 border border-[#E2E4E9] p-4 rounded-[10px] w-[10rem] h-[10rem] duration-200 hover:scale-[1.02] hover:border-[#375DFB] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
                            <img
                                src="/assets/login/xero.svg"
                                alt="Xero Logo"
                                className="w-10"
                            />
                            <span>Xero</span>
                        </div>
                        <div className="flex flex-col justify-center items-center gap-2 border border-[#E2E4E9] p-4 rounded-[10px] w-[10rem] h-[10rem] duration-200 hover:scale-[1.02] hover:border-[#375DFB] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
                            <img
                                src="/assets/login/hubspot.png"
                                alt="Hubspot Logo"
                                className="w-10"
                            />
                            <span>HubSpot</span>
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
                        variant="primary"
                        className="flex items-center gap-2"
                        onClick={() => handleNextStep()}
                    >
                        Next
                        <ChevronRight size={14} />
                    </Button>
                </div>
            </div>

                {currentStep == "General" &&
                    <GeneralStep
                        generalData={generalData}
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
        </div>
    );
}