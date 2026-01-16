import { Button, Label, LabelInput } from "@spmfrontend/ui-components";
import ConfirmationDialog from "@spmfrontend/ui-components/components/ui/confirmationDialog";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useRouter } from "next/router";
import { useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import { Plus } from "lucide-react";


export default function CreateEditService({ 
    mode = "create",
    showServiceListModal,
    setShowServiceListModal,
    addServiceIndex,
    setAddServiceIndex,
    selectedServiceData,
    setSelectedServiceData
 }): {
  mode: "create" | "edit";
  showServiceListModal: any
  setShowServiceListModal : any
  addServiceIndex: any
  setAddServiceIndex:any,
  selectedServiceData:any,
  setSelectedServiceData:any
} {
    const router = useRouter();
    const [currentPackageName, setCurrentPackageName] = useState("");
    const [packageError, setPackageError] = useState<{ showError: boolean; message: string }>({ showError: false, message: '' });
    const [addedPackageList, setAddedPackageList] = useState<any>([])
    const [oldPackageName, setOldPackageName] = useState<string>("")
    const [confirmDialog, setConfirmDialog] = useState<boolean>(false)
    
    const handleCreatePackage = (value: any) => {
        setCurrentPackageName(value);
    }

    const handleEditPackage = (value: any) => {
        setCurrentPackageName(value);
    }

        const handleSavePackage = () => {
            setCurrentPackageName('');
            setOldPackageName('');
            // setIsPackageEdit(false);
            let currentServiceData = [...selectedServiceData];
            // setPackCurrentTab(currentPackageName);
            if (mode === "edit") {
                let currentPackList = [...addedPackageList];
                let currentIndex = addedPackageList.findIndex((item: any) => item.package_name == oldPackageName);
                let oldPackage = addedPackageList.find((item: any) => item.package_name == oldPackageName);
                oldPackage = {
                ...oldPackage,
                package_name: currentPackageName,
                service_groups: currentServiceData
                };

                currentPackList[currentIndex] = oldPackage;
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
                        type: 'recurring',
                        service_subtotal: 0,
                        service_duration_type: 'MONTHS',
                        // service_duration: generalData?.contract_length == 'custom' ? generalData?.contract_custom_length : generalData?.contract_length ? generalData?.contract_length : 1,
                        service_duration: 'custom',
                        service_billing_on: 'ACCEPTANCE',
                        service_billing_start_date: Date.now(),
                        service_card_id: uuidv4(),
                        services: [],
                        tax_rate_enabled: false
                    };
                } else {
                        let newData = {
                            package: currentPackageName,
                            package_id: null,
                            type: 'recurring',
                            service_subtotal: 0,
                            service_duration_type: 'MONTHS',
                            service_duration: 1,
                            service_billing_on: 'ACCEPTANCE',
                            service_billing_start_date: Date.now(),
                            service_card_id: uuidv4(),
                            services: [],
                            tax_rate_enabled: false
                        }
                        currentServiceData.push(newData);
                    }
                }
              setSelectedServiceData(currentServiceData);
            }

    const handleBack = () => {
        router.push("list")
        setConfirmDialog(true)
        //are you sure you want to go back? unsaved changes will be lost, use confirmation modal from libs
        //in both edit and create mode, check if original data is different from current data ie currentPackageName and selectedServiceData
    };

    const handleSave = () => {
                         if (currentPackageName.trim() == '') {
                setPackageError(({ showError: true, message: 'Please enter package name' }));
                return;
            }
                        if (addedPackageList.includes(currentPackageName) && oldPackageName != currentPackageName) {
                setPackageError(({ showError: true, message: 'Package name already exists' }));
                return;
            }
                        setCurrentPackageName('');
            setOldPackageName('');
        router.push("list")
        //handle save logic here
        //if mode is create, create new package with currentPackageName and selectedServiceData
        //if mode is edit, update existing package selectedServiceData
    }

    const handleServiceModal = () => {
        setShowServiceListModal(true);
    }

    const handleServiceClose = () => {
        setShowServiceListModal(false);
        setAddServiceIndex(null);
    }

        const addNewServiceCard = () => {
        setShowServiceListModal(true);
    }

    const addNewService = (index: any) => {
        setAddServiceIndex(index);
        setShowServiceListModal(true);
    }

  return (
    <div>
        {confirmDialog && 
        <ConfirmationDialog 
        show={confirmDialog}
        setShow={setConfirmDialog}
      title="Are you sure you want to go back?"
      description="Unsaved changes will be lost"
      showSecondaryBtn={true}
      secndryBtnText="Yes"
      primaryBtnText="No"
      onYes={()=> router.push("list")}
      />}

      <div className="flex justify-between items-center">
        <div className="flex flex-col space-y-1">
          <div className="flex items-center gap-2">
            <div
              onClick={() => handleBack()}
              className="rounded-full bg-[#F6F8FA] p-3 cursor-pointer hover:bg-[#e5e5e7]"
            >
              <ArrowLeft size={20} className="text-[#525866]" />
            </div>
            <Label className="font-[500] text-lg">{mode === "edit" ? "Edit" : "Add"} Package</Label>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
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
            value={currentPackageName}
            onChange={
                mode === "create"
                    ? (e) => handleCreatePackage(e.target.value)
                    : (e) => handleEditPackage(e.target.value)
            }
            disabled={mode === "edit"}
            inputLabel="Package Name"
            labelClassName="text-[14px]"
        />
                                    {packageError.showError && (
                                <span className="text-[#DF1C41] text-[12px]">{packageError.message}</span>
                            )}
    </div>
      <div className="space-y-4 pt-4">
        <div className="bg-[#F2F3F9] rounded-[22px] p-4 h-[75vh]">
                      {(selectedServiceData.length == 0) ?
                <div className="h-[80vh] w-[82vw] bg-white flex items-center justify-center">
                    <div className="flex flex-col items-center justify-center text-center w-[45%] m-auto gap-1">
                        <img
                            src="/assets/components/no-service.svg"
                            alt="Services icon"
                        />
                        <Label className="text-[18px] font-[400]">Add services to build your proposal</Label>
                        <span className="text-[#525866] text-[13px] font-[300]">Search and select services from your Service library. If you don’t see the one you want, you can create a new one.</span>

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
                : 
                      }
      </div>
      {currentSelectedService?.service_name && (
        <p className="text-sm text-green-600 mt-2">
          Selected Service: {currentSelectedService.service_name}
        </p>
      )}
    </div>
  );

}


