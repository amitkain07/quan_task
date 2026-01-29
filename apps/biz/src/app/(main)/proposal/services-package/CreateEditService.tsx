"use client";
import { Dialog, DialogContent, DialogFooter, DialogTitle, LabelInput, Spinner, useToast } from "@spmfrontend/ui-components";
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
  ChevronRight,
  EllipsisVertical,
  Loader2,
  PencilIcon,
  PenLine,
  X,
} from "lucide-react";
import ProposalServiceTable from "../../common/ProposalServiceTable";
import { groupBy } from 'lodash';

import { ArrowLeft, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { format } from "date-fns";
import { DragEndEvent } from "@dnd-kit/core";
import { apiPost, apiPut } from "@/app/helper/api";

const durationTypes = [
  { label: "Days", value: "DAYS" },
  { label: "Weeks", value: "WEEKS" },
  { label: "Months", value: "MONTHS" },
  { label: "Years", value: "YEARS" },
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
  setShowServiceListModal: any;
  setAddServiceIndex: any;
  selectedServiceData: any[];
  setSelectedServiceData: any;
  setOpenDiscardDialog?: any;
  setOpenDeleteDialog?: any;
  currentPackageName: string;
  setCurrentPackageName: any;
  packageList: any;
  loading?: boolean;
  editMode?: boolean;
  copyMode?: boolean;
  currentPackageId?: any;
};

export default function CreateEditService({
  mode = "create",
  setShowServiceListModal,
  setAddServiceIndex,
  selectedServiceData,
  setSelectedServiceData,
  setOpenDiscardDialog,
  setOpenDeleteDialog,
  currentPackageName,
  setCurrentPackageName,
  packageList,
  loading = false,
  editMode = false,
  copyMode = false,
  currentPackageId,
}: CreateEditServiceProps) {
  const router = useRouter();
  const toast = useToast();
  const [billingCalendarOpen, setBillingCalendarOpen] = useState(false);
  const [packageError, setPackageError] = useState<{
    showError: boolean;
    message: string;
  }>({ showError: false, message: "" });
  const [oldPackageName, setOldPackageName] = useState<string>("");
  const [confirmDialog, setConfirmDialog] = useState<boolean>(false);
  const [serviceSettingData, setServiceSettingData] = useState<any>(
    initialServiceSettingData,
  );
  const [summaryExpend, setSummaryExpend] = useState({
    recurring: false,
    upcoming: false,
    variable: false,
    payable: false
  });
  const [packageSaveLoading, setPackageSaveLoading] = useState<boolean>(false);
  const [serviceBillingDate, setServiceBillingDate] = useState<Date | undefined>(new Date());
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
        (service: any) =>
          service?.discount && parseFloat(service?.discount) > 0,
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
    listIndex: any,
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
      (item: any) => item.value == type,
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
      currentServiceData[listIndex].services,
    );
    setSelectedServiceData(currentServiceData);
  };

  const removeService = (index: any, listIndex: any) => {
    let currentServiceData = [...selectedServiceData];
    currentServiceData[listIndex].services.splice(index, 1);
    currentServiceData[listIndex].service_subtotal = calculateServiceSubtotal(
      currentServiceData[listIndex].services,
    );
    setSelectedServiceData(currentServiceData);
  };

  const handleMoveService = (
    service: any,
    serviceIndex: any,
    packName: any,
    serviceListIndex: any,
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
    data: any,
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
        movedData,
      );
      setSelectedServiceData(currentServiceData);
    }
  };

  const calculateServiceSubtotal = (services: any) => {
    let total = 0;
    services?.filter((item: any) => !item?.is_optional)?.map((item: any) => {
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
      case 'RECURRING':
        return `Billed every ${getDurationTypeLabel(service?.service_duration_type)} from ${serviceSettingData?.billing_on == "ON_SPECIFIC_DATE" ? (serviceSettingData?.billing_on ? format(serviceSettingData?.billing_start_date, 'dd MMMM yyyy') : '') : 'Acceptance'} until changed (${service?.service_duration} ${getDurationTypeLabel(service?.service_duration_type)})`;
      case 'ONE_OFF':
      case 'DEPOSIT':
        return `Billed on ${service?.service_billing_on == 'SPECIFIC_DATE' ? (service?.service_billing_start_date ? format(service?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'acceptance'}`;
      default:
        return '';
    }
  };

  const getDurationTypeLabel = (type: any) => {
    let currentType = durationTypes.find((item: any) => item.value == type);
    return currentType?.label;
  };

  const handleBack = () => {
    // router.push("list");
    setConfirmDialog(true);
    //are you sure you want to go back? unsaved changes will be lost, use confirmation modal from libs
    //in both edit and create mode, check if original data is different from current data ie currentPackageName and selectedServiceData
  };

  const handleSave = async () => {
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
    setPackageSaveLoading(true);
    let allServices: any = []
    selectedServiceData.forEach((item: any) => {
      item.services.forEach((service: any) => {
        allServices?.push({
          service_id: (editMode && service?.service_id) ? service?.service_id : (copyMode && service?.service_id) ? service?.service_id : service?.id,
          service_card_id: item?.service_card_id ? item?.service_card_id : null,
          package_name: currentPackageName,
          cloned_service_id: service?.cloned_service_id ? service?.cloned_service_id : null,
          is_optional: service.is_optional ? service.is_optional : false,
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
    let payload: any = {
      package_name: currentPackageName,
      service_grand_total: getContractTotal(),
      services: allServices
    }
    if (editMode) {
      payload = {
        ...payload,
        package_id: currentPackageId
      }
      await apiPut(`/package`, payload)
        .then((res) => {
          if (res?.data?.success) {
            toast.push({ message: "Package updated successfully", type: "success", });
            router.push("/proposal/services-package/list");
            setCurrentPackageName("");
            setOldPackageName("");
            setPackageSaveLoading(false);
          }
        })
        .catch((err) => {
          console.log("Error updating package:", err);
          setPackageSaveLoading(false);
          toast.push({ message: err?.message?.[0] || "Failed to update package", type: "error", });
        });
      return;
    }
    await apiPost(`/package`, payload)
      .then((res) => {
        if (res?.data?.success) {
          toast.push({ message: "Package created successfully", type: "success", });
          router.push("/proposal/services-package/list");
          setCurrentPackageName("");
          setOldPackageName("");
          setPackageSaveLoading(false);
        }
      })
      .catch((err) => {
        console.log("Error creating package:", err);
        setPackageSaveLoading(false);
        toast.push({ message: err?.message?.[0] || "Failed to create package", type: "error", });
      });
  };

  const handleServiceModal = () => {
    setShowServiceListModal(true);
  };

  const addNewServiceCard = () => {
    setShowServiceListModal(true);
  };

  const addNewService = (index: any) => {
    setAddServiceIndex(index);
    setShowServiceListModal(true);
  };

  const handleSummaryToggle = (key: any) => {
    setSummaryExpend((prevData: any) => {
      return {
        ...prevData,
        [key]: !prevData[key]
      }
    })
  }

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
    return `$${serviceData?.service_subtotal}`
  }

  const getOneTimeServices = () => {
    let groupByCardId = groupBy(selectedServiceData, 'service_card_id');
    let oneTimeServices = [];
    for (let key in groupByCardId) {
      let service = groupByCardId[key];
      if (service?.[0]?.type == 'ONE_OFF') {
        oneTimeServices.push(service?.[0]);
      }
    }
    return oneTimeServices;
  }

  const getOneTimeServicesLabel = (serviceData: any) => {
    return `Due on ${serviceData?.service_billing_on === 'ACCEPTANCE' ? 'acceptance' : serviceData?.service_billing_on === 'SPECIFIC_DATE' ? (serviceData?.service_billing_start_date ? format(serviceData?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'completion'}`
  }

  const getOneTimeServicesPrice = (serviceData: any) => {
    return `$${serviceData?.service_subtotal}`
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

  const getOneOffAcceptanceBills = () => {
    let acceptanceServiceList: any = [];
    let totalBill = 0;
    selectedServiceData?.map((item: any) => {
      if (item.service_billing_on == 'ACCEPTANCE' && item.type == 'ONE_OFF') {
        acceptanceServiceList.push(item);
      }
    })
    acceptanceServiceList?.map((item: any) => {
      totalBill += item.service_subtotal;
    })
    return totalBill;
  }

  const getDepositAcceptanceBills = () => {
    let acceptanceServiceList: any = [];
    let totalBill = 0;
    let depositInServices = 0;
    selectedServiceData?.map((item: any) => {
      if (item.service_billing_on == 'ACCEPTANCE') {
        acceptanceServiceList.push(item);
      }
    })
    acceptanceServiceList?.map((item: any) => {
      totalBill += item.service_subtotal;
    })
    acceptanceServiceList?.forEach((item: any) => {
      item?.services?.forEach((service: any) => {
        depositInServices += Number(service?.deposit_amount) || 0;
      })
    })
    return Number(totalBill) + Number(depositInServices);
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

  return (
    <div className=" ">
      <Dialog open={confirmDialog} onOpenChange={setConfirmDialog}>
        <DialogContent isClosable={false} className="w-[350px] p-0">
          <DialogTitle></DialogTitle>
          <div className="flex flex-col p-5 gap2 items-center text-center">
            <div
              className="rounded-full bg-[#e5e5e7] p-3 cursor-pointer"
            >
              <ArrowLeft size={20} className="text-[#525866]" />
            </div>
            <div className="text-[16px] font-[500] mt-2">Go Back?</div>
            <div className="text-[14px] text-[#525866] mt-3">
              Are you sure you want to go back?
              <span>Unsaved changes will be lost.</span>
            </div>
          </div>
          <DialogFooter className="border-t border-[#E2E4E9] p-3">
            <Button
              variant="secondaryoutline"
              className="w-full flex items-center justify-center gap-2"
              onClick={() => setConfirmDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="w-full flex items-center justify-center gap-2"
              onClick={() => router.push("/proposal/services-package/list")}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="flex justify-between items-center  ">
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

        <div className="flex items-center gap-4">
          <Button
            disabled={packageSaveLoading}
            variant="outline"
            onClick={() =>
              mode === "create"
                ? setOpenDiscardDialog(true)
                : setOpenDeleteDialog(true)
            }
            className="group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
          >
            <Trash2 size={16} strokeWidth={2} />
            Discard
          </Button>
          <Button
            disabled={packageSaveLoading}
            onClick={() => handleSave()}
            variant="primary"
            className="bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]"
          >
            {packageSaveLoading && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {editMode ? 'Save Changes' : 'Save'}
          </Button>
        </div>
      </div>
      <div className="flex flex-col pt-4 w-[20rem]">
        <LabelInput
          id="package_name"
          placeholder="Enter package name"
          value={currentPackageName}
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
        <div className="bg-[#F2F3F9] rounded-[10px] overflow-auto max-w-[calc(100vw-22rem)] p-4 min-h-[calc(100vh-180px)] max-h-[calc(100vh-180px)]">
          {loading ? (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30">
              <div className="absolute left-[55%] flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-5 shadow-lg">
                <Spinner />
                <p className="text-sm text-gray-600">Loading...</p>
              </div>
            </div>
          )
            : selectedServiceData.length == 0 ? (
              <div className="flex items-center justify-center m-auto h-[calc(100vh-250px)]">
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
                <div key={index}>
                  <div
                    key={`${index}`}
                    className="bg-white border overflow-auto w-full border-[#E2E4E9] rounded-[14px] mt-4 py-4  "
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
                                                "type",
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
                                                "type",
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
                                                "type",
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
                                                "billing_on",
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
                                                "billing_on",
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
                                                "billing_on",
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
                                                "billing_on",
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
                                            calendarOpen={billingCalendarOpen}
                                            setCalendarOpen={setBillingCalendarOpen}
                                          />
                                        </div>
                                      )}
                                    {serviceSettingData?.type == 'RECURRING' &&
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
                                              "duration",
                                            )
                                          }
                                        />
                                        <SearchableSelect
                                          options={durationTypes}
                                          value={serviceSettingData?.duration_type}
                                          onValueChange={(e) =>
                                            handleServiceSettingChange(
                                              e,
                                              "duration_type",
                                            )
                                          }
                                          placeholder="Select duration type"
                                          selectClassName={`w-full`}
                                          showAsDropdown={true}
                                        />
                                      </div>}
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
                        <span className="capitalize border border-[#C2D6FF] bg-[#EBF1FF] text-[#375DFB] px-2 py-1  text-[12px] rounded-lg font-semibold">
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
                              className={`rounded-[8px] py-2 px-3 cursor-pointer`}
                            >
                              <div className="flex items-center gap-2 ">
                                <PencilIcon size={16} />
                                <span>Edit</span>
                              </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => removeServiceCard(index)}
                              className={`rounded-[8px] py-2 px-3 cursor-pointer`}
                            >
                              <div className="flex items-center gap-2 ">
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
                      addedPackageList={[]}
                      handleMoveService={handleMoveService}
                      reCalculateServiceSubtotal={reCalculateServiceSubtotal}
                      handleDragEnd={handleDragEnd}
                      calcIndividualServiceTotal={calcIndividualServiceTotal}
                    />

                    <div className="py-4 px-8">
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
                  <div className="flex flex-col gap-3 w-[520px] float-right right-0 sticky bottom-0 p-4 bg-white border border-[#E5E5E5] rounded-[16px]">
                    <span className="text-[17px] font-[450] mb-4">Summary</span>
                    <div>
                      <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleSummaryToggle('recurring')}>
                        <span className="font-[500]">Recurring</span>
                        <ChevronRight size={12} className={`mt-1 transform duration-200 ${summaryExpend?.recurring ? 'rotate-90' : 'rotate-0'}`} />
                      </div>
                      {summaryExpend?.recurring && <div className="ms-8 mt-2">
                        {getRecurrServices()?.map((item: any, index: number) => (
                          <ul key={index} className="list-disc">
                            <li className={`${index > 0 && 'mt-1'}`}>
                              <div className="flex items-center justify-between">
                                <div className="text-[13px] text-[#525866]">{getRecurrServicesLabel(item)}</div>
                                <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{getRecurrServicesPrice(item)}</div>
                              </div>
                            </li>
                          </ul>
                        ))}
                      </div>}
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleSummaryToggle('upcoming')}>
                          <span className="font-[500]">Upcoming one-time Payments</span>
                          <span className="text-[13px] italic text-[#525866]">(Excluding tax)</span>
                          <ChevronRight size={12} className={`mt-1 transform duration-200 ${summaryExpend?.upcoming ? 'rotate-90' : 'rotate-0'}`} />
                        </div>
                        <div className="flex items-center gap-1 cursor-pointer">
                          <span className="text-[13px] text-[#868C98] font-[600]">(minimum)</span>
                          <span className="font-[600]">${getOneTimeServices()?.length ? getOneTimeServices()?.map((item: any) => item?.service_subtotal)?.reduce((a: any, b: any) => a + b) : 0}</span>
                        </div>
                      </div>
                      {summaryExpend?.upcoming && <div className="ms-8 mt-2">
                        {getOneTimeServices()?.map((item: any, index: number) => (
                          <ul key={index} className="list-disc">
                            <li className={`${index > 0 && 'mt-1'}`}>
                              <div className="flex items-center justify-between">
                                <div className="text-[13px] text-[#525866]">{getOneTimeServicesLabel(item)}</div>
                                <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{getOneTimeServicesPrice(item)}</div>
                              </div>
                            </li>
                          </ul>
                        ))}
                      </div>}
                    </div>
                    <div>
                      <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleSummaryToggle('variable')}>
                        <span className="font-[500]">Variable Charges</span>
                        <ChevronRight size={12} className={`mt-1 transform duration-200 ${summaryExpend?.variable ? 'rotate-90' : 'rotate-0'}`} />
                      </div>
                      {summaryExpend?.variable && <div className="ms-8 mt-2">
                        {getVariableServices()?.map((item: any, index: number) => (
                          <ul key={index} className="list-disc">
                            <li className={`${index > 0 && 'mt-1'}`}>
                              <div className="flex items-center justify-between">
                                <div className="text-[13px] text-[#525866]">{`Price-range services (${item?.service_billing_type === 'RECURRING' ? 'Recurring' : item?.service_billing_type === 'ONE_OFF' ? 'One-time' : 'Deposit'})`}</div>
                                <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{`$${item?.price_range_start} - $${item?.price_range_end}`}</div>
                              </div>
                            </li>
                          </ul>
                        ))}
                      </div>}
                      <div className="mt-2 text-[12px] text-[#868C98] italic">Please note: Final pricing will be confirmed after scope assessment.</div>
                    </div>
                    <hr className="my-3" />
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleSummaryToggle('payable')}>
                          <span className="font-[500]">Payable On Acceptance</span>
                          <span className="text-[13px] italic text-[#525866]">(Excluding tax)</span>
                          <ChevronRight size={12} className={`mt-1 transform duration-200 ${summaryExpend?.payable ? 'rotate-90' : 'rotate-0'}`} />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] text-[#868C98] font-[600]">(minimum)</span>
                          <span className="font-[600]">{`$${getOneOffAcceptanceBills() + getDepositAcceptanceBills() + getReccAcceptanceBills()}`}</span>
                        </div>
                      </div>
                      {summaryExpend?.payable && <div className="ms-8 mt-2">
                        <ul className="list-disc">
                          <li>
                            <div className="flex items-center justify-between">
                              <div className="text-[13px] text-[#525866]">One-off services billed on proposal acceptance date</div>
                              <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{`$${getOneOffAcceptanceBills()}`}</div>
                            </div>
                          </li>
                          <li className="mt-1">
                            <div className="flex items-center justify-between">
                              <div className="text-[13px] text-[#525866]">Deposits billed on proposal acceptance date</div>
                              <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{`$${getDepositAcceptanceBills()}`}</div>
                            </div>
                          </li>
                          <li className="mt-1">
                            <div className="flex items-center justify-between">
                              <div className="text-[13px] text-[#525866]">First cycle of recurring services starting on proposal acceptance</div>
                              <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{`$${getReccAcceptanceBills()}`}</div>
                            </div>
                          </li>
                        </ul>
                      </div>}
                    </div>
                  </div>
                </div>
              ))
            )}
        </div>
      </div>
    </div>
  );
}
