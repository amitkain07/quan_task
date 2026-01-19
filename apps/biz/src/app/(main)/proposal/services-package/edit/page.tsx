"use client";
import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  ExportIcon,
  Input,
  Label,
  LabelInput,
  useToast,
} from "@spmfrontend/ui-components";
import { ArrowLeft, Plus, Search, Trash, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useRouter, useSearchParams } from "next/navigation";
import CreateEditService from "../CreateEditService";
const DUMMY_SERVICE_LIST = [
  {
    id: 1,
    service_name: "Website Design",
    price_type: "FIXED",
    price: "300",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "10",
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
    id: 2,
    service_name: "Hourly Consultation",
    price_type: "UNIT_PRICE",
    price: "50",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "custom",
    tax_custom_rate: "7.5",
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: "per_hour",
    price_range_start: null,
    price_range_end: null,
  },
  {
    id: 3,
    service_name: "Minimum Setup Fee",
    price_type: "MINIMUM_PRICE",
    price: "150",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "0",
    discount_type: "FIXED",
    tax_rate: "0",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null,
  },
  {
    id: 4,
    service_name: "Design Range Package",
    price_type: "PRICE_RANGE",
    price: "150",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "10",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: true,
    price_charge_type: null,
    price_range_start: "100",
    price_range_end: "250",
  },
  {
    id: 5,
    service_name: "Included Training",
    price_type: "INCLUDED",
    price: "0",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "0",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null,
  },
  {
    id: 6,
    service_name: "Branding Add-on",
    price_type: "FIXED",
    price: "250",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "20",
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
  {
    id: 7,
    service_name: "SEO Monthly",
    price_type: "UNIT_PRICE",
    price: "80",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "5",
    discount_type: "PERCENTAGE",
    tax_rate: "custom",
    tax_custom_rate: "5",
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: "per_month",
    price_range_start: null,
    price_range_end: null,
  },
  {
    id: 8,
    service_name: "Onsite Setup (min)",
    price_type: "MINIMUM_PRICE",
    price: "300",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "FIXED",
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
    id: 9,
    service_name: "Campaign Strategy (range)",
    price_type: "PRICE_RANGE",
    price: "350",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "10",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: true,
    price_charge_type: null,
    price_range_start: "300",
    price_range_end: "800",
  },
  {
    id: 10,
    service_name: "Micro-Campaigns",
    price_type: "FIXED",
    price: "45",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "0",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null,
  },
  {
    id: 11,
    service_name: "Monitoring Add-on",
    price_type: "FIXED",
    price: "135",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "10",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null,
  },
  {
    id: 12,
    service_name: "Workshop — Half day",
    price_type: "UNIT_PRICE",
    price: "450",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "custom",
    tax_custom_rate: "7",
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: "per_workshop",
    price_range_start: null,
    price_range_end: null,
  },
];

const DUMMY_PACKAGE = [
    {
      id: 1,
      package: "Basic Package",
      showServiceSetting: false,
      created_at: Date.now(),
      last_updated: Date.now(),
      created_by: "Admin User",
      total_price: 5300,
      total_services: 10,
      service_groups: [
        {
          type: "recurring",
          package: "Basic Package",
          service_subtotal: 2500,
          tax_rate_enabled: true,
          service_duration_type: "MONTHS",
          service_duration: 1,
          service_billing_on: "ACCEPTANCE",
          service_billing_start_date: Date.now(),
          service_card_id: uuidv4(),
          services: [
            {
              id: 1,
              service_name: "Website Setup",
              price_type: "FIXED",
              price: "650",
              quantity: 1,
              billing_mode: "AUTOMATIC",
              discount: "0",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: null,
              total_price: 650,
            },
            {
              id: 2,
              service_name: "SEO",
              price_type: "UNIT_PRICE",
              price: "780",
              quantity: 1,
              billing_mode: "AUTOMATIC",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: "per_day",
              total_price: 702,
            },
            {
              id: 3,
              service_name: "SEO",
              price_type: "MINIMUM_PRICE",
              price: "780",
              quantity: 1,
              billing_mode: "AUTOMATIC",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: null,
              total_price: 702,
            },
            {
              id: 4,
              service_name: "SEO",
              price_type: "PRICE_RANGE",
              price: "450-780",
              quantity: 1,
              billing_mode: "MANUAL",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: true,
              price_charge_type: null,
              total_price: 553.5,
            },
            {
              id: 5,
              service_name: "SEO",
              price_type: "INCLUDED",
              price: "0",
              quantity: 1,
              billing_mode: "MANUAL",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: null,
              total_price: 0,
            },
          ],
        },
        {
          type: "one-off",
          package: "Premium Package",
          service_subtotal: 2800,
          tax_rate_enabled: false,
          service_duration_type: "MONTHS",
          service_duration: 1,
          service_billing_on: "ACCEPTANCE",
          service_billing_start_date: Date.now(),
          service_card_id: uuidv4(),
          services: [
            {
              id: 1,
              service_name: "Website Setup",
              price_type: "FIXED",
              price: "650",
              quantity: 1,
              billing_mode: "MANUAL",
              discount: "0",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: null,
              total_price: 650,
            },
            {
              id: 2,
              service_name: "SEO",
              price_type: "UNIT_PRICE",
              price: "780",
              quantity: 1,
              billing_mode: "AUTOMATIC",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: "per_day",
              total_price: 702,
            },
            {
              id: 3,
              service_name: "SEO",
              price_type: "MINIMUM_PRICE",
              price: "780",
              quantity: 1,
              billing_mode: "AUTOMATIC",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: null,
              total_price: 702,
            },
            {
              id: 4,
              service_name: "SEO",
              price_type: "PRICE_RANGE",
              price: "450-780",
              quantity: 1,
              billing_mode: "MANUAL",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: true,
              price_charge_type: null,
              total_price: 553.5,
            },
            {
              id: 5,
              service_name: "SEO",
              price_type: "INCLUDED",
              price: "0",
              quantity: 1,
              billing_mode: "NOT_BILLED",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: null,
              total_price: 0,
            },
          ],
        },
      ],
    },
    {
      id: 2,
      package: "Premium Package",
      package_id: 2,
      showServiceSetting: false,
      created_at: Date.now(),
      last_updated: Date.now(),
      created_by: "Admin User",
      total_price: 2800,
      total_services: 5,
      service_groups: [
        {
          type: "recurring",
          package: "Premium Package",
          service_subtotal: 2800,
          tax_rate_enabled: false,
          service_duration_type: "MONTHS",
          service_duration: 1,
          service_billing_on: "ACCEPTANCE",
          service_billing_start_date: Date.now(),
          service_card_id: uuidv4(),
          services: [
            {
              id: 1,
              service_name: "Website Setup",
              price_type: "FIXED",
              price: "650",
              quantity: 1,
              billing_mode: "MANUAL",
              discount: "0",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: null,
              total_price: 650,
            },
            {
              id: 2,
              service_name: "SEO",
              price_type: "UNIT_PRICE",
              price: "780",
              quantity: 1,
              billing_mode: "AUTOMATIC",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: "per_day",
              total_price: 702,
            },
            {
              id: 3,
              service_name: "SEO",
              price_type: "MINIMUM_PRICE",
              price: "780",
              quantity: 1,
              billing_mode: "AUTOMATIC",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: null,
              total_price: 702,
            },
            {
              id: 4,
              service_name: "SEO",
              price_type: "PRICE_RANGE",
              price: "450-780",
              quantity: 1,
              billing_mode: "MANUAL",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: true,
              price_charge_type: null,
              total_price: 553.5,
            },
            {
              id: 5,
              service_name: "SEO",
              price_type: "INCLUDED",
              price: "0",
              quantity: 1,
              billing_mode: "NOT_BILLED",
              discount: "10",
              discount_type: "PERCENTAGE",
              tax_rate: "0",
              tax_custom_rate: null,
              tax: null,
              deposit_amount: 0,
              is_optional: false,
              price_charge_type: null,
              total_price: 0,
            },
          ],
        },
      ],
    },
  ]

export default function PackageCreatePage() {
  const router = useRouter();
  const params = useSearchParams()
  const toast = useToast();
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [currentPackage, setCurrentPackage] = useState<any>(null);
  const [servicesList, setServicesList] = useState<any>([]);
  const [addServiceIndex, setAddServiceIndex] = useState(null);
  const [showServiceListModal, setShowServiceListModal] = useState(false);
  const [selectedServiceData, setSelectedServiceData] = useState<any>([]);
  const [currentSelectedService, setCurrentSelectedService] = useState<any>([]);
  const [showServiceTypeModal, setShowServiceTypeModal] = useState(false);
  const [currentPackageName, setCurrentPackageName] = useState("");
  useEffect(() => {
    const pkgId = params.get("packageId")
    const pkg = DUMMY_PACKAGE.find((pkg:any)=>pkg.id===Number(pkgId))
    setCurrentPackage(pkg);
    setSelectedServiceData(pkg?.service_groups || []);
    setServicesList(DUMMY_SERVICE_LIST);
    setCurrentPackageName(pkg?.package || "")
    console.log("pkg", pkg)
    console.log("pkgId", pkgId)
    console.log("selectedServiceData", selectedServiceData)
    console.log("currentPackageName", currentPackageName)
  }, []);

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

  const createSelectedService = (service: any) => ({
    ...service, // includes master id
    selected_service_id: uuidv4(), // UNIQUE per add
  });

  const handleSelectService = (service: any) => {
    const selectedService = createSelectedService(service);
    if (addServiceIndex !== null) {
      let currentServiceData = [...selectedServiceData];
      currentServiceData[addServiceIndex].services.push(selectedService);
      currentServiceData[addServiceIndex].service_subtotal =
        calculateServiceSubtotal(currentServiceData[addServiceIndex].services);
      setSelectedServiceData(currentServiceData);
      setAddServiceIndex(null);
      setShowServiceListModal(false);
    } else {
      setCurrentSelectedService(selectedService);
      setShowServiceTypeModal(true);
      setShowServiceListModal(false);
    }
  };

  const handleDeletePackage = () => {
    setOpenDeleteDialog(false);
    router.push("list");
  };

  const handleServiceClose = () => {
    setShowServiceListModal(false);
    setAddServiceIndex(null);
  };

  const selectSeriveType = (type: any) => {
    let currentServiceData = [...selectedServiceData];
    if (currentServiceData.length == 0) {
      currentServiceData[0] = {
        type: type,
        package: currentPackage ? currentPackage : "",
        service_subtotal: calculateServiceSubtotal([currentSelectedService]),
        service_duration_type: "MONTHS",
        service_duration: 1,
        service_billing_on: "ACCEPTANCE",
        service_billing_start_date: Date.now(),
        service_card_id: uuidv4(),
        services: [currentSelectedService],
        tax_rate_enabled: false,
      };
    } else {
      let newData = {
        type: type,
        package: currentPackage ? currentPackage : "",
        service_subtotal: calculateServiceSubtotal([currentSelectedService]),
        service_duration_type: "MONTHS",
        service_duration: 1,
        service_billing_on: "ACCEPTANCE",
        service_billing_start_date: Date.now(),
        service_card_id: uuidv4(),
        services: [currentSelectedService],
        tax_rate_enabled: false,
      };
      currentServiceData.push(newData);
    }
    setSelectedServiceData(currentServiceData);
    setCurrentSelectedService(null);
    setShowServiceTypeModal(false);
  };

  return (
    <>
      <div className="px-8 py-6">
        <Dialog open={showServiceListModal} onOpenChange={handleServiceClose}>
          <DialogContent className="w-[500px] p-0">
            <DialogHeader className="border-b border-[#E2E4E9] py-4 px-5 flex flex-col gap-4">
              <DialogTitle className="text-[15px] font-[500]">
                Select Services
              </DialogTitle>
              <div className="relative">
                <Search
                  color="#868C98"
                  size={18}
                  className="absolute left-2 top-1/2 -translate-y-1/2"
                />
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

        <Dialog open={openDeleteDialog}>
          <DialogContent isClosable={false} className="p-0 min-w-[25rem]">
            <DialogTitle></DialogTitle>
            <div className="flex flex-col items-center gap-2 px-6 pt-6">
              <div className="flex justify-center items-center w-10 h-10 rounded-lg bg-[#FDEDF0]">
                <Trash2 size={20} className="text-red-600" />
              </div>
              <h3 className="text-base font-[600] text-center">
                Delete Package?
              </h3>
            </div>
            <div className="flex flex-col items-center px-6 max-w-[25rem]">
              <span className="text-[12px] text-[#525866] ">{`Are you sure you want to discard ${
                currentPackage?.package
                  ? `"${currentPackage.package}"`
                  : "this package"
              }?`}</span>
            </div>
            <DialogFooter className="border-t border-t-[#E2E4E9] py-4 px-6 justify-center">
              <DialogTrigger asChild>
                <Button
                  variant="secondaryoutline"
                  className="w-full"
                  onClick={() => setOpenDeleteDialog(false)}
                >
                  Cancel
                </Button>
              </DialogTrigger>
              <DialogTrigger asChild>
                <Button
                  variant="danger"
                  className="w-full"
                  onClick={() => handleDeletePackage()}
                >
                  Delete
                </Button>
              </DialogTrigger>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog
          open={showServiceTypeModal}
          onOpenChange={setShowServiceTypeModal}
        >
          <DialogContent isClosable={false} className="w-[750px] p-0">
            <DialogHeader className="py-4 px-5 flex items-center">
              <DialogTitle className="text-[15px] font-[500]">
                What type of service?
              </DialogTitle>
            </DialogHeader>
            <div className="flex items-center justify-center gap-3 p-4">
              <div
                onClick={() => selectSeriveType("recurring")}
                className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]"
              >
                <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                  <img
                    src="/assets/components/recurring.svg"
                    alt="Recurring Logo"
                    className="w-5"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <span className="font-[450] text-[15px]">Recurring</span>
                  <span className="text-[#525866]">
                    Billed on a regular schedule
                  </span>
                </div>
              </div>
              <div
                onClick={() => selectSeriveType("one_off")}
                className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]"
              >
                <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                  <img
                    src="/assets/components/one-off.svg"
                    alt="One Off Logo"
                    className="w-5"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <span className="font-[450] text-[15px]">One Off</span>
                  <span className="text-[#525866]">
                    A single service billed once only.
                  </span>
                </div>
              </div>
              <div
                onClick={() => selectSeriveType("deposit")}
                className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]"
              >
                <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                  <img
                    src="/assets/components/deposit.svg"
                    alt="Deposit Logo"
                    className="w-5"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <span className="font-[450] text-[15px]">Deposit</span>
                  <span className="text-[#525866]">
                    An upfront amount paid before the work begins.
                  </span>
                </div>
              </div>
            </div>
            <DialogDescription></DialogDescription>
          </DialogContent>
        </Dialog>
        <CreateEditService
          mode="edit"
          showServiceListModal={showServiceListModal}
          setShowServiceListModal={setShowServiceListModal}
          addServiceIndex={addServiceIndex}
          setAddServiceIndex={setAddServiceIndex}
          selectedServiceData={selectedServiceData}
          setSelectedServiceData={setSelectedServiceData}
          setOpenDeleteDialog={setOpenDeleteDialog}
          currentPackageName={currentPackageName}
          setCurrentPackageName={setCurrentPackageName}
        />
      </div>
    </>
  );
}
