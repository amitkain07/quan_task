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
  Input,
  useToast,
} from "@spmfrontend/ui-components";
import { Plus, Search, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useRouter, useSearchParams } from "next/navigation";
import CreateEditService from "../CreateEditService";
import { useDataStore } from "@/app/store/data.store";
import { apiDelete, apiGet } from "@/app/helper/api";

export default function PackageCreatePage() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const customfetch = useDataStore((s: any) => s.fetch);
  const cache = useDataStore((s: any) => s.cache);
  const servicesList = cache["serviceList"];
  const packageList = cache["packageList"];
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [addServiceIndex, setAddServiceIndex] = useState(null);
  const [showServiceListModal, setShowServiceListModal] = useState(false);
  const [selectedServiceData, setSelectedServiceData] = useState<any>([]);
  const [currentSelectedService, setCurrentSelectedService] = useState<any>([]);
  const [showServiceTypeModal, setShowServiceTypeModal] = useState(false);
  const [currentPackageName, setCurrentPackageName] = useState("");
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentPackageId, setCurrentPackageId] = useState<string | null>(null);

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
    billing_mode: service?.price_type === "INCLUDED" ? "NOT_BILLED" : service?.price_type === "FIXED" ? "AUTOMATIC" : "MANUAL",
    discount_type: "PERCENTAGE",
    price_charge_type: 'PER_DAY',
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

  const handleDeletePackage = async () => {
    let packageId = params.get("packageId");
    if (!packageId) {
      router.push("/proposal/services-package/list");
    } else {
      await apiDelete<any>(`/package?package_id=${packageId}`)
        .then((response) => {
          if (response?.data?.success) {
            toast.push({ type: "success", message: "Package deleted successfully." });
            router.push("/proposal/services-package/list");
            setOpenDeleteDialog(false);
          }
        })
        .catch((err) => {
          console.log('err in delete package', err);
          toast.push({ type: "error", message: err?.message?.[0] || "Failed to delete package." });
      })
    }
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
        package: currentPackageName ? currentPackageName : "",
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
        package: currentPackageName ? currentPackageName : "",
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

  const getPackageList = async () => {
    customfetch("packageList", () => apiGet<Credential[]>("/package/list").then((r) => r.data));
  }

  const getServicesList = async () => {
    customfetch("serviceList", () => apiGet<Credential[]>("/services/list").then((r) => r.data));
  }

  const modifyServiceData = (services: any) => {
    let modifiedServiceData: any = [];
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
          service_subtotal: calculateServiceSubtotal(services || [item]),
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
    setSelectedServiceData(modifiedServiceData);
  }

  const getPackageDetails = async (packageId: string) => {
    setDetailsLoading(true);
    await apiGet<any>(`/package?package_id=${packageId}`)
      .then((response) => {
        if (response?.data?.data && response?.data?.success) {
          let packData = response.data.data;
          setCurrentPackageName(packData.package_name);
          modifyServiceData(packData?.package_services || []);
          setDetailsLoading(false);
        }
      }).catch((err) => {
        console.log('err in package details', err);
        toast.push({type: "error", message: err?.message?.[0] || "Failed to fetch package details."});
        setDetailsLoading(false);
      })
  }

  useEffect(() => {
    const packageId = params.get("packageId");
    if (packageId) {
      setCurrentPackageId(packageId);
      setEditMode(true);
      getPackageDetails(packageId);
    }
  }, [params]);

  useEffect(() => {
    getPackageList();
    getServicesList();
  }, []);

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
              {servicesList?.data?.data.map((service: any, index: any) => (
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
              <span className="text-[12px] text-[#525866] ">{`Are you sure you want to discard ${currentPackageName} package?`}</span>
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
          setShowServiceListModal={setShowServiceListModal}
          setAddServiceIndex={setAddServiceIndex}
          selectedServiceData={selectedServiceData}
          setSelectedServiceData={setSelectedServiceData}
          setOpenDeleteDialog={setOpenDeleteDialog}
          currentPackageName={currentPackageName}
          setCurrentPackageName={setCurrentPackageName}
          packageList={packageList?.data?.data || []}
          loading={detailsLoading}
          editMode={editMode}
          currentPackageId={currentPackageId}
        />
      </div>
    </>
  );
}
