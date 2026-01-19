"use client";
import { LabelInput, useToast } from "@spmfrontend/ui-components";
import {
  Button,
  CustomCalender,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SearchableSelect,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@spmfrontend/ui-components";
import {
  ChevronDown,
  Dot,
  EllipsisVertical,
  Pencil,
  PencilIcon,
  PenLine,
  Save,
  X,
} from "lucide-react";
import ProposalServiceTable from "../../common/ProposalServiceTable";

import { ArrowLeft, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Plus } from "lucide-react";
import { format } from "date-fns";
import { DragEndEvent } from "@dnd-kit/core";

export const DUMMY_PACKAGE_NAMES = ["Starter Package","Pro Package"]
export const DUMMY_PACKAGE_LIST = [
  {
    id: 1,
    name: "Starter Package",
    created_at: "2026-01-18T10:00:00Z",
    last_updated: "2026-01-18T12:00:00Z",
    service_groups: [
      {
        id: 1,
        name: "Website Services",
        service_card_id: uuidv4(),
        services: [
          {
            service_id: uuidv4(),
            service_name: "Website Design",
            price_type: "FIXED",
            price: 300,
            quantity: 1,
            billing_mode: "AUTOMATIC",
            discount: 10,
            discount_type: "PERCENTAGE",
            tax_rate: "10",
            tax_custom_rate: null,
            tax: null,
            deposit_amount: 100,
            is_optional: false,
            price_charge_type: null,
            price_range_start: null,
            price_range_end: null,
          },
          {
            service_id: uuidv4(),
            service_name: "Hourly Consultation",
            price_type: "UNIT_PRICE",
            price: 50,
            quantity: 2,
            billing_mode: "MANUAL",
            discount: 0,
            discount_type: "PERCENTAGE",
            tax_rate: "custom",
            tax_custom_rate: 7.5,
            tax: null,
            deposit_amount: 0,
            is_optional: false,
            price_charge_type: "per_hour",
            price_range_start: null,
            price_range_end: null,
          },
        ],
      },
      {
        id: 2,
        name: "Marketing Services",
        service_card_id: uuidv4(),
        services: [
          {
            service_id: uuidv4(),
            service_name: "SEO Monthly",
            price_type: "UNIT_PRICE",
            price: 80,
            quantity: 1,
            billing_mode: "AUTOMATIC",
            discount: 5,
            discount_type: "PERCENTAGE",
            tax_rate: "custom",
            tax_custom_rate: 5,
            tax: null,
            deposit_amount: 0,
            is_optional: false,
            price_charge_type: "per_month",
            price_range_start: null,
            price_range_end: null,
          },
          {
            service_id: uuidv4(),
            service_name: "Branding Add-on",
            price_type: "FIXED",
            price: 250,
            quantity: 1,
            billing_mode: "AUTOMATIC",
            discount: 20,
            discount_type: "FIXED",
            tax_rate: "10",
            tax_custom_rate: null,
            tax: null,
            deposit_amount: 50,
            is_optional: false,
            price_charge_type: null,
            price_range_start: null,
            price_range_end: null,
          },
        ],
      },
    ],
  },
  {
    id: 2,
    name: "Pro Package",
    created_at: "2026-01-18T11:00:00Z",
    last_updated: "2026-01-18T13:00:00Z",
    service_groups: [
      {
        id: 3,
        name: "Advanced Web Services",
        service_card_id: uuidv4(),
        services: [
          {
            service_id: uuidv4(),
            service_name: "Landing Page Build",
            price_type: "FIXED",
            price: 400,
            quantity: 1,
            billing_mode: "AUTOMATIC",
            discount: 0,
            discount_type: "PERCENTAGE",
            tax_rate: "0",
            tax_custom_rate: null,
            tax: null,
            deposit_amount: 50,
            is_optional: false,
            price_charge_type: null,
            price_range_start: null,
            price_range_end: null,
          },
          {
            service_id: uuidv4(),
            service_name: "Consulting Session",
            price_type: "UNIT_PRICE",
            price: 80,
            quantity: 3,
            billing_mode: "MANUAL",
            discount: 0,
            discount_type: "PERCENTAGE",
            tax_rate: "custom",
            tax_custom_rate: 5,
            tax: null,
            deposit_amount: 0,
            is_optional: false,
            price_charge_type: "per_hour",
            price_range_start: null,
            price_range_end: null,
          },
        ],
      },
      {
        id: 4,
        name: "Marketing Add-ons",
        service_card_id: uuidv4(),
        services: [
          {
            service_id: uuidv4(),
            service_name: "Campaign Strategy",
            price_type: "PRICE_RANGE",
            price: 350,
            quantity: 1,
            billing_mode: "MANUAL",
            discount: 0,
            discount_type: "PERCENTAGE",
            tax_rate: "10",
            tax_custom_rate: null,
            tax: null,
            deposit_amount: 0,
            is_optional: true,
            price_charge_type: null,
            price_range_start: 300,
            price_range_end: 800,
          },
        ],
      },
    ],
  },
];

const durationTypes = [
  { label: "Days", value: "DAYS" },
  { label: "Weeks", value: "WEEKS" },
  { label: "Months", value: "MONTHS" },
  { label: "Years", value: "YEARS" },
];

const contractLengthOptions = [
  { label: "1 Month", value: 1 },
  { label: "3 Month", value: 3 },
  { label: "6 Month", value: 6 },
  { label: "12 Month", value: 12 },
  { label: "24 Month", value: 24 },
  { label: "36 Month", value: 36 },
  { label: "Custom", value: "custom" },
];

const initialServiceSettingData = {
  type: "RECURRING",
  duration_type: "MONTHS",
  duration: 1,
  billing_on: "ACCEPTANCE",
  billing_start_date: Date.now(),
};

const billing_modes = [
  { value: "AUTOMATIC", label: "Automatic" },
  { value: "MANUAL", label: "Manual" },
  { value: "NOT_BILLED", label: "Not Billed" },
];

const price_types = [
  { value: "FIXED", label: "Fixed" },
  { value: "UNIT_PRICE", label: "Unit Price" },
  { value: "MINIMUM_PRICE", label: "Minimum Price" },
  { value: "PRICE_RANGE", label: "Price Range" },
  { value: "INCLUDED", label: "Included" },
];

const discount_types = [
  { value: "PERCENTAGE", label: "%" },
  { value: "FIXED", label: "$" },
];

const price_charge_types = [
  { value: "PER_DAY", label: "Per Day" },
  { value: "PER_WEEK", label: "Per Week" },
  { value: "PER_MONTH", label: "Per Month" },
  { value: "PER_YEAR", label: "Per Year" },
];

type CreateEditServiceProps = {
  mode?: "create" | "edit";
  showServiceListModal: any;
  setShowServiceListModal: any;
  addServiceIndex: any;
  setAddServiceIndex: any;
  selectedServiceData: any[];
  setSelectedServiceData: any;
  setOpenDiscardDialog?: any;
  setOpenDeleteDialog?: any;
  currentPackageName: string;
  setCurrentPackageName: any;
};

export default function CreateEditService({
  mode = "create",
  showServiceListModal,
  setShowServiceListModal,
  addServiceIndex,
  setAddServiceIndex,
  selectedServiceData,
  setSelectedServiceData,
  setOpenDiscardDialog,
  setOpenDeleteDialog,
  currentPackageName,
  setCurrentPackageName,
}: CreateEditServiceProps) {
  const router = useRouter();
  const [billingCalendarOpen, setBillingCalendarOpen] = useState(false);
  const [packageError, setPackageError] = useState<{
    showError: boolean;
    message: string;
  }>({ showError: false, message: "" });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [packageList, setPackageList] = useState<any>(DUMMY_PACKAGE_NAMES);
  const [detailedPackageList, setDetailedPackageList] =
    useState<any>(DUMMY_PACKAGE_LIST);
  const [oldPackageName, setOldPackageName] = useState<string>("");
  const [confirmDialog, setConfirmDialog] = useState<boolean>(false);
  const [serviceSettingData, setServiceSettingData] = useState<any>(
    initialServiceSettingData
  );
  const [serviceBillingDate, setServiceBillingDate] = useState<
    Date | undefined
  >(new Date());
  const columns = [
    {
      accessorKey: "service_name",
      header: "Service",
      headerClassName: "w-[200px]",
    },
    {
      accessorKey: "billing_mode",
      header: "Billing Mode",
      cellClassName: "w-[150px]",
    },
    {
      accessorKey: "price_type",
      header: "Price Type",
      cellClassName: "w-[150px]",
    },
    {
      accessorKey: "dynamic_column",
      header: "",
      cellClassName: "w-[250px]",
    },
    {
      accessorKey: "discount",
      header: "Discount",
    },
    {
      accessorKey: "tax",
      header: "Tax",
    },
    {
      accessorKey: "is_optional",
      header: "Optional",
    },
    {
      accessorKey: "deposit_amount",
      header: "Deposit",
    },
    {
      accessorKey: "total",
      header: "Total",
    },
  ];

  const getAcceptanceBills = () => {
    let acceptanceServiceList: any = [];
    let totalBill = 0;
    selectedServiceData?.map((item: any) => {
      if (item.service_billing_on == "ACCEPTANCE") {
        acceptanceServiceList.push(item);
      }
    });
    acceptanceServiceList?.map((item: any) => {
      totalBill += item.service_subtotal * item.service_duration;
    });
    return totalBill;
  };

  const getLaterBills = () => {
    let laterServiceList: any = [];
    let totalBill = 0;
    selectedServiceData?.map((item: any) => {
      if (item.service_billing_on !== "ACCEPTANCE") {
        laterServiceList.push(item);
      }
    });
    laterServiceList?.map((item: any) => {
      totalBill += item.service_subtotal * item.service_duration;
    });
    return totalBill;
  };

  const isShowDiscountSection = () => {
    let showDiscount = false;
    selectedServiceData?.forEach((serviceGroup: any) => {
      showDiscount = serviceGroup?.services?.some(
        (service: any) => service?.discount && parseFloat(service?.discount) > 0
      );
    });
    return showDiscount;
  };

  const getTotalDiscount = () => {
    let totalDiscount = 0;
    selectedServiceData?.forEach((serviceGroup: any) => {
      serviceGroup?.services?.forEach((service: any) => {
        if (service?.discount && parseFloat(service?.discount) > 0) {
          let serviceTotal = calcIndividualServiceTotal(service);
          if (service?.discount_type === "FIXED") {
            totalDiscount += parseFloat(service?.discount);
          } else if (service?.discount_type === "PERCENTAGE") {
            totalDiscount +=
              (serviceTotal * parseFloat(service?.discount)) / 100;
          }
        }
        totalDiscount = totalDiscount
          ? totalDiscount * parseInt(serviceGroup?.service_duration)
          : 0;
      });
    });
    return totalDiscount;
  };

  const getContractTotal = () => {
    let totalBill = 0;
    totalBill = getAcceptanceBills() + getLaterBills();
    if (isShowDiscountSection()) {
      totalBill = totalBill - getTotalDiscount();
    }
    return totalBill;
  };

  const handleServiceDataChange = (
    key: any,
    value: any,
    index: any,
    listIndex: any
  ) => {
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
              updatedService.billing_mode = "NOT_BILLED";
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
  };

  const getBillingModeLabel = (mode: any) => {
    let currentMode = billing_modes.find((item: any) => item.value == mode);
    return currentMode?.label;
  };

  const getPriceTypeLabel = (type: any) => {
    let currentType = price_types.find((item: any) => item.value == type);
    return currentType?.label;
  };

  const getDiscountTypeLabel = (type: any) => {
    let currentType = discount_types.find((item: any) => item.value == type);
    return currentType?.label;
  };

  const getPriceChargeTypeLabel = (type: any) => {
    let currentType = price_charge_types.find(
      (item: any) => item.value == type
    );
    return currentType?.label;
  };

  const handleDuplicateService = (item: any, listIndex: any) => {
    let currentServiceData = [...selectedServiceData];
    let newItem = {
      ...item,
      id: `cloned`,
      cloned_service_id: item.id ? item.id : item.cloned_service_id,
    };
    currentServiceData[listIndex].services.push(newItem);
    currentServiceData[listIndex].service_subtotal = calculateServiceSubtotal(
      currentServiceData[listIndex].services
    );
    setSelectedServiceData(currentServiceData);
  };

  const removeService = (index: any, listIndex: any) => {
    let currentServiceData = [...selectedServiceData];
    currentServiceData[listIndex].services.splice(index, 1);
    currentServiceData[listIndex].service_subtotal = calculateServiceSubtotal(
      currentServiceData[listIndex].services
    );
    setSelectedServiceData(currentServiceData);
  };

  const handleMoveService = (
    service: any,
    serviceIndex: any,
    packName: any,
    serviceListIndex: any
  ) => {
    let currentServiceData = [...selectedServiceData];
    currentServiceData[serviceListIndex].services.splice(serviceIndex, 1);
    currentServiceData?.map((item: any) => {
      if (item.package == packName) {
        item.services.push(service);
        item.service_subtotal = calculateServiceSubtotal(item.services);
      }
    });
    currentServiceData[serviceListIndex].service_subtotal =
      calculateServiceSubtotal(currentServiceData[serviceListIndex].services);
    setSelectedServiceData(currentServiceData);
  };

  const removeServiceCard = (servicesListIndex: any) => {
    let currentServiceData = [...selectedServiceData];
    currentServiceData.splice(servicesListIndex, 1);
    setSelectedServiceData(currentServiceData);
  };

  const calcIndividualServiceTotal = (service: any) => {
    let total = 0;
    switch (service.price_type) {
      case "FIXED":
        total = service.price * service.quantity;
        break;
      case "MINIMUM_PRICE":
        total = service.price ? parseFloat(service.price) : 0;
        break;
      case "PRICE_RANGE":
        total = service.price_range_start
          ? parseFloat(service.price_range_start)
          : 0;
        break;
      default:
        break;
    }
    return total;
  };

  const reCalculateServiceSubtotal = (serviceListIndex: any) => {
    let currentServiceData = [...selectedServiceData];
    currentServiceData[serviceListIndex].service_subtotal =
      calculateServiceSubtotal(currentServiceData[serviceListIndex].services);
    setSelectedServiceData(currentServiceData);
  };

  const handleDragEnd = (
    event: DragEndEvent,
    serviceListIndex: any,
    data: any
  ) => {
    let currentServiceData = [...selectedServiceData];
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = data.findIndex((item: any) => item.id === active.id);
      const newIndex = data.findIndex((item: any) => item.id === over.id);
      let movedData = data[oldIndex];
      currentServiceData[serviceListIndex].services.splice(oldIndex, 1);
      currentServiceData[serviceListIndex].services.splice(
        newIndex,
        0,
        movedData
      );
      setSelectedServiceData(currentServiceData);
    }
  };

  const calculateServiceSubtotal = (services: any) => {
    let total = 0;
    services?.map((item: any) => {
      switch (item.price_type) {
        case "FIXED":
          total += item.price * item.quantity;
          break;
        case "MINIMUM_PRICE":
          total += item.price ? parseFloat(item.price) : 0;
          break;
        case "PRICE_RANGE":
          total += item.price_range_start
            ? parseFloat(item.price_range_start)
            : 0;
          break;
        default:
          break;
      }
    });
    return total;
  };

  const startOfFinancialYear = (date: Date) => {
    const year =
      date.getMonth() >= 6 ? date.getFullYear() : date.getFullYear() - 1;

    return new Date(year, 6, 1);
  };

  const handleCancelBillingDate = () => {
    setServiceBillingDate(serviceSettingData?.billing_start_date);
    setBillingCalendarOpen(false);
  };

  const startOfNextFinancialYear = (date: Date) => {
    const thisFYStart = startOfFinancialYear(date);
    return new Date(thisFYStart.getFullYear() + 1, 6, 1);
  };

  const shortcuts = [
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

  const handleBillingDateChange = (date: Date) => {
    setServiceBillingDate(date);
  };

  const handleSelectBiingDate = () => {
    setServiceSettingData((prevData: any) => ({
      ...prevData,
      billing_start_date: serviceBillingDate,
    }));
    setBillingCalendarOpen(false);
  };

  const handleServiceSetting = (show: any, serviceListIndex: any) => {
    let currentServiceData = [...selectedServiceData];
    if (show) {
      setServiceSettingData((prevData: any) => {
        return {
          ...prevData,
          type: currentServiceData[serviceListIndex].type,
          duration_type:
            currentServiceData[serviceListIndex].service_duration_type,
          duration: currentServiceData[serviceListIndex].service_duration
            ? currentServiceData[serviceListIndex].service_duration
            : 1,
          billing_on: currentServiceData[serviceListIndex].service_billing_on,
          billing_start_date:
            currentServiceData[serviceListIndex].service_billing_start_date,
        };
      });
    } else {
      setServiceSettingData(initialServiceSettingData);
      setServiceBillingDate(new Date());
    }
    currentServiceData[serviceListIndex].showServiceSetting = show;
    setSelectedServiceData(currentServiceData);
  };

  const handleServiceSettingChange = (value: any, key: any) => {
    setServiceSettingData((prevData: any) => {
      return {
        ...prevData,
        [key]: value,
      };
    });
  };

  const handleSaveServiceSettings = (serviceListIndex: any) => {
    let currentServiceData = [...selectedServiceData];
    currentServiceData[serviceListIndex].type = serviceSettingData.type;
    currentServiceData[serviceListIndex].service_duration =
      serviceSettingData.duration;
    currentServiceData[serviceListIndex].service_duration_type =
      serviceSettingData.duration_type;
    currentServiceData[serviceListIndex].service_billing_on =
      serviceSettingData.billing_on;
    currentServiceData[serviceListIndex].service_billing_start_date =
      serviceSettingData.billing_start_date;
    currentServiceData[serviceListIndex].showServiceSetting = false;
    setSelectedServiceData(currentServiceData);
  };

  const handleToogleTaxRates = (value: any, serviceListIndex: any) => {
    let currentServiceData = [...selectedServiceData];
    currentServiceData[serviceListIndex].tax_rate_enabled = value;
    setSelectedServiceData(currentServiceData);
  };

  const handleCreatePackage = (value: any) => {
    setCurrentPackageName(value);
  };

  const handleEditPackage = (value: any) => {
    setCurrentPackageName(value);
  };

  const getServiceBillingLabel = (service: any) => {
    switch (service?.type) {
      case "RECURRING":
        return `Billed every recur`;
      case "ONE_OFF":
      case "DEPOSIT":
        return `Billed on ${
          service?.service_billing_on == "SPECIFIC_DATE"
            ? service?.service_billing_start_date
              ? format(service?.service_billing_start_date, "dd MMMM yyyy")
              : ""
            : "acceptance"
        }`;
      default:
        return "";
    }
  };

  const getDurationTypeLabel = (type: any) => {
    let currentType = durationTypes.find((item: any) => item.value == type);
    return currentType?.label;
  };

  const handleBack = () => {
    router.push("list");
    setConfirmDialog(true);
    //are you sure you want to go back? unsaved changes will be lost, use confirmation modal from libs
    //in both edit and create mode, check if original data is different from current data ie currentPackageName and selectedServiceData
  };

  const handleSave = () => {
    if (currentPackageName.trim() == "") {
      setPackageError({
        showError: true,
        message: "Please enter package name",
      });
      return;
    }
    if (
      packageList.includes(currentPackageName) &&
      oldPackageName != currentPackageName
    ) {
      setPackageError({
        showError: true,
        message: "Package name already exists",
      });
      return;
    }

    setCurrentPackageName("");
    setOldPackageName("");
    router.push("list");
    //handle save logic here
    //if mode is create, create new package with currentPackageName and selectedServiceData
    //if mode is edit, update existing package selectedServiceData
    //   if (mode === "edit") {
    // let currentPackList = [...addedPackageList];
    // let currentIndex = addedPackageList.findIndex(
    //   (item: any) => item.package_name == oldPackageName
    // );
    // let oldPackage = addedPackageList.find(
    //   (item: any) => item.package_name == oldPackageName
    // );
    // oldPackage = {
    //   ...oldPackage,
    //   package_name: currentPackageName,
    //   service_groups: currentServiceData,
    // };

    // currentPackList[currentIndex] = oldPackage;
    // setAddedPackageList(currentPackList);
    // currentServiceData?.map((item: any) => {
    //   if (item.package == oldPackageName) {
    //     item.package = currentPackageName;
    //   }
    // });
  };

  const handleServiceModal = () => {
    setShowServiceListModal(true);
  };

  const handleServiceClose = () => {
    setShowServiceListModal(false);
    setAddServiceIndex(null);
  };

  const addNewServiceCard = () => {
    setShowServiceListModal(true);
  };

  const addNewService = (index: any) => {
    setAddServiceIndex(index);
    setShowServiceListModal(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center">
        <div className="flex flex-col space-y-1">
          <div className="flex items-center gap-2">
            <div
              onClick={() => handleBack()}
              className="rounded-full bg-[#F6F8FA] p-3 cursor-pointer hover:bg-[#e5e5e7]"
            >
              <ArrowLeft size={20} className="text-[#525866]" />
            </div>
            <Label className="font-[500] text-lg">
              {mode === "edit" ? "Edit" : "Add"} Package
            </Label>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
onClick={() => mode === "create" ? setOpenDiscardDialog(true) : setOpenDeleteDialog(true)}
            className="group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
          >
            <Trash2 size={16} strokeWidth={2} />
            Discard
          </Button>
          <Button
            onClick={() => handleSave()}
            variant="primary"
            className="bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]"
          >
            Save
          </Button>
        </div>
      </div>
      <div className="flex flex-col pt-4 w-[20rem]">
        <LabelInput
          id="package_name"
          placeholder="Enter package name"
          value={mode === "edit" ? currentPackageName : ""}
          onChange={
            mode === "create"
              ? (e) => handleCreatePackage(e.target.value)
              : (e) => handleEditPackage(e.target.value)
          }
          inputLabel="Package Name"
          labelClassName="text-[14px]"
        />
        {packageError.showError && (
          <span className="text-[#DF1C41] text-[12px]">
            {packageError.message}
          </span>
        )}
      </div>
      <div className="space-y-4 pt-4">
        <div className="bg-[#F2F3F9] rounded-[22px] p-4 h-[75vh]">
          {selectedServiceData.length == 0 ? (
            <div className="h-[80vh] w-[82vw] bg-white flex items-center justify-center">
              <div className="flex flex-col items-center justify-center text-center w-[45%] m-auto gap-1">
                <img
                  src="/assets/components/no-service.svg"
                  alt="Services icon"
                />
                <Label className="text-[18px] font-[400]">
                  Add services to build your proposal
                </Label>
                <span className="text-[#525866] text-[13px] font-[300]">
                  Search and select services from your Service library. If you
                  don’t see the one you want, you can create a new one.
                </span>

                <div className="flex items-center gap-4 mt-8">
                  <Button
                    variant="primary"
                    className="flex items-center gap-1"
                    onClick={handleServiceModal}
                  >
                    <Plus size={14} />
                    Add Services
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            selectedServiceData?.map((item: any, index: any) => (
              <div
                key={`${index}`}
                className="bg-white border border-[#E2E4E9] rounded-[14px] mt-4 py-4 pt-0"
              >
                <div className="py-4 px-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold min-w-[10.5rem]">
                      {item?.type?.toLowerCase() === "recurring"
                        ? "Recurring"
                        : item?.type?.toLowerCase() === "one_off"
                        ? "One-off"
                        : "Deposit"}{" "}
                      Services
                    </span>
                    <div className="flex items-center gap-2">
                      <Dot size={18} />
                      <span className="text-[#525866]">
                        {getServiceBillingLabel(item)}
                      </span>
                      <span>
                        <Popover
                          open={item?.showServiceSetting}
                          onOpenChange={(e) => handleServiceSetting(e, index)}
                        >
                          <PopoverTrigger asChild>
                            <PenLine
                              size={16}
                              color="#525866"
                              className="cursor-pointer"
                            />
                          </PopoverTrigger>
                          <PopoverContent className="w-[33rem] p-0 border border-[#E2E4E9] rounded-[16px]">
                            <div className="">
                              <div className="flex items-center justify-between border-b border-[#E2E4E9] p-4">
                                <span>Edit</span>
                                <X
                                  size={16}
                                  color="#525866"
                                  className="cursor-pointer"
                                  onClick={() =>
                                    handleServiceSetting(false, index)
                                  }
                                />
                              </div>
                              <div className="p-4">
                                <div>
                                  <Label className="text-[13px] font-[350]">
                                    How often do you want to bill?
                                  </Label>
                                  <Tabs
                                    defaultValue={serviceSettingData?.type}
                                    className="w-[400px] mt-1"
                                  >
                                    <TabsList className="border border-[#E5E5E5] bg-[#F5F5F5] rounded-[10px] p-0 h-11">
                                      <TabsTrigger
                                        onClick={() =>
                                          handleServiceSettingChange(
                                            "RECURRING",
                                            "type"
                                          )
                                        }
                                        className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                        value="RECURRING"
                                      >
                                        Recurring
                                      </TabsTrigger>
                                      <TabsTrigger
                                        onClick={() =>
                                          handleServiceSettingChange(
                                            "ONE_OFF",
                                            "type"
                                          )
                                        }
                                        className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                        value="ONE_OFF"
                                      >
                                        One-Off
                                      </TabsTrigger>
                                      <TabsTrigger
                                        onClick={() =>
                                          handleServiceSettingChange(
                                            "DEPOSIT",
                                            "type"
                                          )
                                        }
                                        className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                        value="DEPOSIT"
                                      >
                                        Deposit
                                      </TabsTrigger>
                                    </TabsList>
                                  </Tabs>
                                </div>
                                <div className="mt-8 mb-1">
                                  <Label className="text-[13px] font-[350]">
                                    Start Billing On
                                  </Label>
                                  <Tabs
                                    defaultValue={
                                      serviceSettingData?.billing_on
                                    }
                                    className="w-[400px]"
                                  >
                                    <TabsList className="border border-[#E5E5E5] bg-[#F5F5F5] rounded-[10px] p-0 h-11">
                                      <TabsTrigger
                                        onClick={() =>
                                          handleServiceSettingChange(
                                            "ACCEPTANCE",
                                            "billing_on"
                                          )
                                        }
                                        className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                        value="ACCEPTANCE"
                                      >
                                        Acceptance
                                      </TabsTrigger>
                                      <TabsTrigger
                                        onClick={() =>
                                          handleServiceSettingChange(
                                            "PROPOSAL_START",
                                            "billing_on"
                                          )
                                        }
                                        className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                        value="PROPOSAL_START"
                                      >
                                        Proposal Start
                                      </TabsTrigger>
                                      <TabsTrigger
                                        onClick={() =>
                                          handleServiceSettingChange(
                                            "PROPOSAL_END",
                                            "billing_on"
                                          )
                                        }
                                        className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                        value="PROPOSAL_END"
                                      >
                                        Proposal End
                                      </TabsTrigger>
                                      <TabsTrigger
                                        onClick={() =>
                                          handleServiceSettingChange(
                                            "SPECIFIC_DATE",
                                            "billing_on"
                                          )
                                        }
                                        className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                        value="SPECIFIC_DATE"
                                      >
                                        Specific Date
                                      </TabsTrigger>
                                    </TabsList>
                                  </Tabs>
                                </div>
                                {serviceSettingData?.billing_on ===
                                  "SPECIFIC_DATE" && (
                                  <div className="relative ms-3 z-50">
                                    <CustomCalender
                                      shortcuts={shortcuts}
                                      date={serviceBillingDate}
                                      handleDateChange={handleBillingDateChange}
                                      handleApplySelectedDate={
                                        handleSelectBiingDate
                                      }
                                      handleCancelSelectedDate={
                                        handleCancelBillingDate
                                      }
                                      calendarOpen={calendarOpen}
                                      setCalendarOpen={setCalendarOpen}
                                    />
                                  </div>
                                )}
                                <div className="mt-8 flex items-center gap-2">
                                  <Label className="text-[13px] font-[350] w-max text-nowrap">
                                    Service duration
                                  </Label>
                                  <Input
                                    type="text"
                                    className="w-12"
                                    value={serviceSettingData?.duration}
                                    onChange={(e) =>
                                      handleServiceSettingChange(
                                        e.target.value,
                                        "duration"
                                      )
                                    }
                                  />
                                  <SearchableSelect
                                    options={durationTypes}
                                    value={serviceSettingData?.duration_type}
                                    onValueChange={(e) =>
                                      handleServiceSettingChange(
                                        e,
                                        "duration_type"
                                      )
                                    }
                                    placeholder="Select duration type"
                                    selectClassName={`w-full`}
                                    showAsDropdown={true}
                                  />
                                </div>
                              </div>
                              <div className="p-4 flex items-center gap-2 justify-end border-t border-[#E2E4E9]">
                                <Button
                                  variant="secondaryoutline"
                                  size="sm"
                                  onClick={() =>
                                    handleServiceSetting(false, index)
                                  }
                                >
                                  Cancel
                                </Button>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() =>
                                    handleSaveServiceSettings(index)
                                  }
                                >
                                  Save
                                </Button>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="capitalize border border-[#C2D6FF] bg-[#EBF1FF] text-[#375DFB] p-2 text-[12px] rounded-[6px]">
                      {item?.type?.toLowerCase() === "recurring"
                        ? "Recurring"
                        : item?.type?.toLowerCase() === "one_off"
                        ? "One-off"
                        : "Deposit"}
                    </span>
                    <div className="flex items-center gap-1">
                      <Switch
                        id="tax_rates"
                        checked={item?.tax_rate_enabled}
                        onCheckedChange={(e) => handleToogleTaxRates(e, index)}
                      />
                      <Label htmlFor="tax_rates" className="text-[12px]">
                        Tax rates
                      </Label>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <EllipsisVertical
                          className="cursor-pointer"
                          size={16}
                        />
                      </DropdownMenuTrigger>

                      <DropdownMenuContent
                        align="end"
                        className="w-[13rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
                      >
                        <DropdownMenuItem
                          onClick={() => handleServiceSetting(true, index)}
                          className={`rounded-[8px] py-2 px-3`}
                        >
                          <div className="flex items-center gap-2">
                            <PencilIcon size={16} />
                            <span>Edit</span>
                          </div>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => removeServiceCard(index)}
                          className={`rounded-[8px] py-2 px-3`}
                        >
                          <div className="flex items-center gap-2">
                            <Trash2 color="#DF1C41" size={16} />
                            <span className="text-[#DF1C41]">Remove</span>
                          </div>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <ProposalServiceTable
                  columns={columns}
                  serviceData={item}
                  data={item?.services}
                  showTaxRates={item?.tax_rate_enabled}
                  headerRowClassName="bg-[#FAFAFA] text-[#737373] text-[12px]"
                  headerCellClassName="text-[#737373] text-[12px]"
                  handleServiceDataChange={handleServiceDataChange}
                  getBillingModeLabel={getBillingModeLabel}
                  getPriceTypeLabel={getPriceTypeLabel}
                  getDiscountTypeLabel={getDiscountTypeLabel}
                  serviceListIndex={index}
                  price_charge_types={price_charge_types}
                  getPriceChargeTypeLabel={getPriceChargeTypeLabel}
                  handleDuplicateService={handleDuplicateService}
                  removeService={removeService}
                  addedPackageList={packageList}
                  handleMoveService={handleMoveService}
                  reCalculateServiceSubtotal={reCalculateServiceSubtotal}
                  handleDragEnd={handleDragEnd}
                  calcIndividualServiceTotal={calcIndividualServiceTotal}
                />

                <div className="pt-4 px-8">
                  <Button
                    variant="secondaryoutline"
                    size="sm"
                    className="flex items-center gap-1"
                    onClick={() => addNewService(index)}
                  >
                    <Plus size={14} />
                    {item?.services?.length > 0
                      ? "Add Another Service"
                      : "Add Service"}
                  </Button>
                </div>
              </div>
            ))
          )}
          <div className="pt-4">
            <Button
              variant="secondaryoutline"
              size="sm"
              className="flex items-center gap-1 bg-white hover:bg-white"
              onClick={addNewServiceCard}
            >
              <Plus size={14} />
              Add More Services to be billed in a different cycle
            </Button>
          </div>
          {/* <div className="flex flex-col gap-3 w-[320px] float-right right-0 sticky bottom-0 p-4 bg-white border border-[#E5E5E5] rounded-[16px]">
            <span className="text-[17px] font-[450] mb-4">Summary</span>
            <div className="flex items-center justify-between">
              <span className="text-[#525866] text-[13px]">
                Bills on Acceptance
              </span>
              <span className="text-[13px] font-[450]">
                ${getAcceptanceBills()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#525866] text-[13px]">Bills Later</span>
              <span className="text-[13px] font-[450]">${getLaterBills()}</span>
            </div>
            {isShowDiscountSection() && (
              <div className="flex items-center justify-between">
                <span className="text-[#525866] text-[13px]">Discount</span>
                <span className="text-[13px] font-[450]">
                  - ${getTotalDiscount()}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-[#525866] text-[13px]">Contract Total</span>
              <span className="text-[13px] font-[450]">
                ${getContractTotal()}
              </span>
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
}
