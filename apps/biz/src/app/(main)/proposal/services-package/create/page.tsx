'use client';
import { useEffect, useState } from "react";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, ExportIcon, Input, Label, LabelInput, useToast } from "@spmfrontend/ui-components";
import { ArrowLeft, Plus, Search, Trash, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from 'uuid';
import { useRouter } from "next/navigation";
export default function PackageCreatePage() {
    const router = useRouter();
    const toast = useToast();
    const [packCurrentTab, setPackCurrentTab] = useState<any>(null);
    const [servicesList, setServicesList] = useState<any>([]);
    const [addServiceIndex, setAddServiceIndex] = useState(null);
    const [showServiceListModal, setShowServiceListModal] = useState(false);
    const [selectedServiceData, setSelectedServiceData] = useState<any>([]);
    const [currentSelectedService, setCurrentSelectedService] = useState<any>([]);
    const [showServiceTypeModal, setShowServiceTypeModal] = useState(false);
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

    const DUMMY_SERVICES = [
        { id: 1, service_name: "Website Design", price_type: "FIXED", price: 500, quantity: 1 },
        { id: 2, service_name: "SEO Optimization", price_type: "MINIMUM_PRICE", price: "800" },
        { id: 3, service_name: "Content Writing", price_type: "FIXED", price: 200, quantity: 2 },
        { id: 4, service_name: "Social Media Management", price_type: "PRICE_RANGE", price_range_start: "300", price_range_end: "700" },
        { id: 5, service_name: "Maintenance Support", price_type: "FIXED", price: 150, quantity: 1 },
    ];

    useEffect(() => {
        setServicesList(DUMMY_SERVICES);
    }, []);

    const handleBack = () => {
        router.back();
    }
    const handleServiceModal = () => {
        setShowServiceListModal(true);
    }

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
    };

    const handleServiceClose = () => {
        setShowServiceListModal(false);
        setAddServiceIndex(null);
    }

    const addNewService = (index: any) => {
        setAddServiceIndex(index);
        setShowServiceListModal(true);
    }

    const selectSeriveType = (type: any) => {
        let currentServiceData = [...selectedServiceData];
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
                services: [currentSelectedService],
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
                services: [currentSelectedService],
                tax_rate_enabled: false
            }
            currentServiceData.push(newData);
        }
        setSelectedServiceData(currentServiceData);
        setCurrentSelectedService(null);
        setShowServiceTypeModal(false);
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

    const handleSave = () => {
        router.push('/proposal/services-package/list');
        setTimeout(() => {
            toast.push({
                type: "success",
                message: "Service added successfully ✅",
            });
        }, 300);
    }

    return (
        <>
            <div className="px-8 py-6">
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
                            >
                                <Plus size={14} />
                                Add Services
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
                <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
                    <div className="flex flex-col space-y-1">
                        <div className="flex items-center gap-2">
                            <div
                                onClick={() => handleBack()}
                                className="rounded-full bg-[#F6F8FA] p-3 cursor-pointer hover:bg-[#e5e5e7]"
                            >
                                <ArrowLeft size={20} className="text-[#525866]" />
                            </div>

                            <Label className="font-[500] text-base sm:text-lg">Add Package</Label>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 w-full sm:w-auto">
                        <Button
                            variant="outline"
                            className="group w-full sm:w-auto border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
                        >
                            <Trash2 size={16} strokeWidth={2} />
                            Discard
                        </Button>

                        <Button
                            onClick={() => handleSave()}
                            variant="primary"
                            className="w-full sm:w-auto bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]"
                        >
                            Save
                        </Button>
                    </div>
                </div>
                <div className="fle flex-col pt-4 w-full md:w-[20rem]">
                    <LabelInput
                        id='package_name'
                        placeholder='Enter package name'
                        value={''}
                        onChange={() => console.log("")}
                        inputLabel='Package Name'
                        labelClassName="text-[14px]"
                    />
                </div>
                <div className="space-y-4 pt-4">
                    <div
                        className='bg-[#F2F3F9] rounded-[22px] p-4 h-fit sm:h-[85vh] md:h-[75vh] lg:h-[75vh] xl:h-[70vh] 2xl:h-[75vh] overflow-auto'
                    >
                        <div className="flex justify-center items-center h-full">
                            <div className="text-center max-w-[30vw]">
                                <div>
                                    <img
                                        src="/assets/components/empty_proposal.svg"
                                        alt="No Packages"
                                        className="mx-auto mb-4"
                                    />
                                </div>
                                <div>
                                    <h2 className="font-medium mb-2">
                                        No Services Added Yet
                                    </h2>
                                    <p className="text-[#525866]">
                                        Start building your package by adding services.
                                    </p>
                                </div>
                                <Button
                                    onClick={() => setShowServiceListModal(true)}
                                    variant="primary"
                                    className="mt-6 bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]"
                                >
                                    <Plus size={16} strokeWidth={2} color="white" />
                                    Add Services
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}