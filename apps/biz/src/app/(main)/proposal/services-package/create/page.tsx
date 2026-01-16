"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  useToast,
} from "@spmfrontend/ui-components";
import {
  ArrowLeft,
  ClipboardX,
  List,
  MoreVertical,
  Plus,
  Save,
  SquarePenIcon,
  Trash2,
} from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PACKAGE_DETAILS_LIST, PACKAGE_LIST } from "../list/page";
import AddEditService from "../edit/AddEditPackage";


export default function PackageAddPage() {
const router = useRouter();
const searchParams = useSearchParams();
const packageId = Number(searchParams.get("packageId"));
  const [packageDetails, setPackageDetails] = useState<any>({
    name: "",
    service_type: "",
    service_tag: "",
    services: [],
  });

  const [pagination, setPagination] = useState<{
    page: number;
    limit: number;
    totalPage: number;
  }>({ page: 1, limit: 10, totalPage: 1 });
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openDiscardDialog, setOpenDiscardDialog] = useState(false);
  const [openSaveDialog, setOpenSaveDialog] = useState(false);
  const toast = useToast();

  const handleDiscardModalOpen = () => {
    setOpenDiscardDialog(true);
  };

  const handleDiscardPackage = () => {
        setPackageDetails({
      name: "",
      service_type: "",
      service_tag: "",
      services: [],
    });
    setOpenDiscardDialog(false);
        toast.push({ message: "Package discarded successfully", type: "success" });
    router.push("list");
  };

  const handleSaveModalOpen = () => {
    setOpenSaveDialog(true);
  };

 const handleSavePackage = () => {
    const newPackageId =
      Math.max(...Object.keys(PACKAGE_DETAILS_LIST.data).map(Number), 0) + 1;
    PACKAGE_DETAILS_LIST.data[newPackageId] = {
      ...packageDetails,
    };
    const totalPrice = packageDetails.services.reduce(
      (sum: number, svc: any) => sum + (svc.total || 0),
      0
    );

    PACKAGE_LIST.data.push({
        id: newPackageId,
        template_name: packageDetails.name,
        total_services: packageDetails.services.length,
        total_price: totalPrice,
        last_updated: new Date().toISOString().split("T")[0],
        created_on: new Date().toISOString().split("T")[0],
        created_by: "Admin User"
    });

    setOpenSaveDialog(false);
    toast.push({ message: "Package added successfully", type: "success" });

    router.push("list");
  };

  const handleDeleteModalOpen = () => {
    setOpenDeleteDialog(true);
  };

  const handleDeletePackage = () => {
            setPackageDetails({
      name: "",
      service_type: "",
      service_tag: "",
      services: [],
    });
    setOpenDeleteDialog(false);
    toast.push({ message: "Package deleted successfully", type: "success" });
    router.push("list");
  };

  const handleGoBack = () => {
    router.push("list");
  };

  const handlePageChange = (data: any) => {
    setPagination({ ...pagination, page: data?.page || 1 });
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
            <span className="text-[12px] text-[#525866] ">{`Are you sure you want to remove ${
              packageDetails?.name
                ? `"${packageDetails.name}"`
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
                Remove
              </Button>
            </DialogTrigger>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openDiscardDialog}>
        <DialogContent isClosable={false} className="p-0 min-w-[25rem]">
          <DialogTitle></DialogTitle>
          <div className="flex flex-col items-center gap-2 px-6 pt-6">
            <div className="flex justify-center items-center w-10 h-10 rounded-lg bg-[#FDEDF0]">
              <ClipboardX size={20} className="text-red-600" />
            </div>
            <h3 className="text-base font-[600] text-center">
              Discard Changes?
            </h3>
          </div>
          <div className="flex flex-col items-center px-6 max-w-[25rem]">
            <span className="text-[12px] text-[#525866] ">{`Are you sure you want to discard changes to ${
              packageDetails?.name
                ? `"${packageDetails.name}"`
                : "this package"
            }?`}</span>
          </div>
          <DialogFooter className="border-t border-t-[#E2E4E9] py-4 px-6 justify-center">
            <DialogTrigger asChild>
              <Button
                variant="secondaryoutline"
                className="w-full"
                onClick={() => setOpenDiscardDialog(false)}
              >
                Cancel
              </Button>
            </DialogTrigger>
            <DialogTrigger asChild>
              <Button
                variant="danger"
                className="w-full"
                onClick={() => handleDiscardPackage()}
              >
                Discard
              </Button>
            </DialogTrigger>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openSaveDialog}>
        <DialogContent isClosable={false} className="p-0 min-w-[25rem]">
          <DialogTitle></DialogTitle>
          <div className="flex flex-col items-center gap-2 px-6 pt-6">
            <div className="flex justify-center items-center w-10 h-10 rounded-lg bg-[#FDEDF0]">
              <Save size={20} className="text-red-600" />
            </div>
            <h3 className="text-base font-[600] text-center">Save Changes?</h3>
          </div>
          <div className="flex flex-col items-center px-6 max-w-[25rem]">
            <span className="text-[12px] text-[#525866] ">{`Are you sure you want to save changes to ${
              packageDetails?.name
                ? `"${packageDetails.name}"`
                : "this package"
            }?`}</span>
          </div>
          <DialogFooter className="border-t border-t-[#E2E4E9] py-4 px-6 justify-center">
            <DialogTrigger asChild>
              <Button
                variant="secondaryoutline"
                className="w-full"
                onClick={() => setOpenSaveDialog(false)}
              >
                Cancel
              </Button>
            </DialogTrigger>
            <DialogTrigger asChild>
              <Button
                variant="danger"
                className="w-full"
                onClick={() => handleSavePackage()}
              >
                Save
              </Button>
            </DialogTrigger>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="px-8 py-6 overflow-y-auto">
       <AddEditService 
         data={packageDetails}
         loading={PACKAGE_DETAILS_LIST.loading}
         pagination={pagination}
         handlePageChange={handlePageChange}
         handleGoBack={handleGoBack}
         setData={setPackageDetails}
         handleSave={handleSaveModalOpen}
         mode="add"
         handleDiscard={handleDiscardModalOpen}
         handleDelete={handleDeleteModalOpen}
       />
      </div>
    </>
  );
}
