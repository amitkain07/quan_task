"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  ExportIcon,
  useToast,
} from "@spmfrontend/ui-components";
import { Plus, SquarePenIcon, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PackageTable from "./PackageTable";
import ServiceTable from "./ServiceTable";
import { discount_types } from "../edit/AddEditPackage";

export const PACKAGE_LIST = {
  data: [
    {
      id: 1,
      template_name: "Basic Package",
      total_price: 1000,
      total_services: 5,
      created_on: "2024-06-01",
      last_updated: "2024-06-10",
      created_by: "Admin User",
    },
    {
      id: 2,
      template_name: "Premium Package",
      total_price: 5000,
      total_services: 15,
      created_on: "2024-06-02",
      last_updated: "2024-06-11",
      created_by: "Admin User",
    },
  ],
  loading: false,
  error: null,
};
type PackageMap = Record<number, any>;
export const PACKAGE_DETAILS_LIST: {
  data: PackageMap;
  loading: boolean;
  error: any;
} = {
  data: {
    1: {
      name: "Basic Package",
      service_type: "Recurring Services",
      service_tag: "Recurring",
      services: [
        {
          id: 1,
          service_name: "Website Setup",
          billing_mode: "Automatic",
          price: {
            type: "Fixed Price",
            amount: 650,
            quantity: 1,
          },
          discount: 0,
          discount_type: "Percentage",
          total: 500,
        },
        {
          id: 2,
          service_name: "SEO",
          billing_mode: "Automatic",
          price: {
            type: "Unit Price",
            amount: 780,
            unit: "day",
          },
          discount: 10,
          discount_type: "Percentage",
          total: 500,
        },
        {
          id: 3,
          service_name: "SEO",
          billing_mode: "Automatic",
          price: {
            type: "Minimum Price",
            amount: 780,
          },
          discount: 10,
          discount_type: "Percentage",

          total: 500,
        },
        {
          id: 4,
          service_name: "SEO",
          billing_mode: "Manual",
          price: {
            type: "Price Range",
            min: 450,
            max: 780,
          },
          discount: 10,
          discount_type: "Percentage",

          total: 500,
        },
        {
          id: 5,
          service_name: "SEO",
          billing_mode: "Manual",
          price: {
            type: "Included",
            quantity: 1,
          },
          discount: 10,
          discount_type: "Percentage",

          total: 500,
        },
      ],
    },
    2: {
      name: "Premium Package",
      service_type: "Recurring Services",
      service_tag: "Recurring",
      services: [
        {
          id: 1,
          service_name: "Website Setup",
          billing_mode: "Manual",
          price: {
            type: "Fixed Price",
            amount: 650,
            quantity: 1,
          },
          discount: 0,
          total: 500,
        },
        {
          id: 2,
          service_name: "SEO",
          billing_mode: "Automatic",
          price: {
            type: "Unit Price",
            amount: 780,
            unit: "day",
          },
          discount: 10,
          total: 500,
        },
        {
          id: 3,
          service_name: "SEO",
          billing_mode: "Automatic",
          price: {
            type: "Minimum Price",
            amount: 780,
          },
          discount: 10,
          total: 500,
        },
        {
          id: 4,
          service_name: "SEO",
          billing_mode: "Manual",
          price: {
            type: "Price Range",
            min: 450,
            max: 780,
          },
          discount: 10,
          total: 500,
        },
        {
          id: 5,
          service_name: "SEO",
          billing_mode: "Not Billed",
          price: {
            type: "Included",
            quantity: 1,
          },
          discount: 10,
          total: 500,
        },
      ],
    },
  },
  loading: false,
  error: null,
};

export default function PackageListPage() {
  const router = useRouter();
  const toast = useToast();
  const [PackageList, setPackageList] = useState<any>({
    data: null,
    loading: false,
    error: null,
  });
  const [PackageDetailsList, setPackageDetailsList] = useState<any>({
    data: null,
    loading: false,
    error: null,
  });
  const [pagination, setPagination] = useState<{
    page: number;
    limit: number;
    totalPage: number;
  }>({ page: 1, limit: 10, totalPage: 1 });
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [currentPackage, setCurrentPackage] = useState<any>(null);
  const [showPackageInfo, setShowPackageInfo] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);

  const handlePreviewPackage = (pkg: any) => {
    const details = PackageDetailsList.data[pkg.id];
    if (!details) return;

    setSelectedPackage({
      name: details.name,
      services: details.services,
      service_type: details.service_type,
      service_tag: details.service_tag,
    });
    setShowPackageInfo(true);
  };
  const addNewPackage = () => {
    router.push("/proposal/services-package/create");
  };

  useEffect(() => {
    setPackageList(PACKAGE_LIST);
    setPackageDetailsList(PACKAGE_DETAILS_LIST);
  }, [PackageList.data]);

  const handlePageChange = (data: any) => {
    setPagination({ ...pagination, page: data?.page || 1 });
  };

  const handleEditPackage = (packageId: string) => {
    router.push(`edit?packageId=${packageId}`);
  };

  const handleDeleteModalOpen = (packageId: string) => {
    const pkg = PackageList.data.find((pkg: any) => pkg.id === packageId);
    setCurrentPackage(pkg);
    setOpenDeleteDialog(true);
  };

  const handleDeletePackage = (packageId: string) => {
    PackageList.data = PackageList.data.filter(
      (pkg: any) => pkg.id !== packageId
    );
    setPackageList({ ...PackageList });
    setOpenDeleteDialog(false);
    toast.push({ message: "Package deleted successfully", type: "success" });
  };

  return (
    <>
      <Dialog open={openDeleteDialog}>
        <DialogContent isClosable={false} className="p-0 min-w-[25rem]">
          <DialogTitle></DialogTitle>
          <div className="flex flex-col items-center gap-2 px-6 pt-6">
            <div className="flex justify-center items-center w-10 h-10 rounded-lg bg-[#FDEDF0]">
              <Trash2 size={20} className="text-red-600" />
            </div>
            <h3 className="text-base font-[600] text-center">
              Remove Package?
            </h3>
          </div>
          <div className="flex flex-col items-center px-6 max-w-[25rem]">
            <span className="text-[12px] text-[#525866] ">{`Are you sure you want to remove ${currentPackage?.package_name
                ? `"${currentPackage.package_name}"`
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
                onClick={() => handleDeletePackage(currentPackage?.id)}
              >
                Remove
              </Button>
            </DialogTrigger>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showPackageInfo} onOpenChange={setShowPackageInfo}>
        <DialogContent className="w-[800px] p-0">
          <DialogHeader className="pt-6 px-5 flex items-center gap-1">
            <DialogTitle>{selectedPackage?.name}</DialogTitle>
          </DialogHeader>
          <div>
            <div className="px-6 py-2">
              <ServiceTable
                data={selectedPackage || []}
                handlePageChange={handlePageChange}
                loading={PackageDetailsList.loading}
                pagination={pagination}
              />
            </div>
            <div className="flex justify-end px-6 py-5">
              <Button
                variant="outline"
                className="bg-white h-[30px] w-[120px] border-[#E2E4E9] px-2 py-2 flex items-center     focus:outline-none
    focus-visible:ring-0
    focus-visible:ring-offset-0 text-[#525866]"
                onClick={() => {
                  setShowPackageInfo(false);
                  handleEditPackage(currentPackage?.id);
                }}
              >
                <SquarePenIcon size={16} />
                Edit Package
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="px-8 py-6">
        <div className="flex md:flex-row flex-col justify-between items-center ">
          <div className="flex flex-col space-y-1">
            <h1 className="font-[500]">Services Package</h1>
            <span className="text-[#525866] text-[12px]">
              Standardised service package layouts to help you create
              consistent, clear, and professional proposal structures
            </span>
          </div>
          <div className="flex justify-between md:justify-end items-center gap-4 md:pt-0 pt-4 w-full md:w-fit">
            <Button
              variant="outline"
              className="w-full md:w-fit group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
            >
              <ExportIcon className="fill-[#525866] group-hover:fill-[#375DFB]" />
              Export
            </Button>
            <Button
              onClick={() => addNewPackage()}
              variant="primary"
              className="w-full md:w-fit bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]"
            >
              <Plus size={16} strokeWidth={2} color="white" />
              Add Package
            </Button>
          </div>
        </div>
        <div className="space-y-4 pt-8">
          <div
            className={`bg-[#F2F3F9] rounded-[22px] p-4 h-fit  ${PackageList?.data?.length === 0 || PackageList.loading
                ? "flex items-center justify-center"
                : ""
              }`}
            data-testid={`proposal-list-${PackageList?.data?.length}`}
          >
            {PackageList.loading && (
              <div className="text-center text-[#8A8F98]">
                Loading packages...
              </div>
            )}
            {PackageList?.data?.length > 0 ? (
              <div className="w-full overflow-y-auto">
                <PackageTable
                  data={PackageList?.data ?? []}
                  loading={PackageList.loading}
                  pagination={pagination}
                  handlePageChange={handlePageChange}
                  onEditPackage={handleEditPackage}
                  onDeletePackage={handleDeleteModalOpen}
                  onPreviewPackage={handlePreviewPackage}
                />
              </div>
            ) : (
              !PackageList.loading && (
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
                        No Service Packages Yet
                      </h2>
                      <p className="text-[#525866]">
                        Create your first Service Package to standardize how you
                        present your services in proposals.
                      </p>
                    </div>
                    <Button
                      onClick={() => addNewPackage()}
                      variant="primary"
                      className="mt-6 bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]"
                    >
                      <Plus size={16} strokeWidth={2} color="white" />
                      Add Template
                    </Button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </>
  );
}
