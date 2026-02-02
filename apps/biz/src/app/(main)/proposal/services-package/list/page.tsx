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
  Input,
  RangeCalender,
  SearchableSelect,
  Spinner,
  useToast,
} from "@spmfrontend/ui-components";
import { Plus, Search, SquarePenIcon, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PackageTable from "./PackageTable";
import ServiceTable from "./ServiceTable";
import { apiDelete, apiGet, apiPut } from "@/app/helper/api";
import { useDataStore } from "@/app/store/data.store";
import { useDebounce } from "@/hooks/useDebounce";
import { format } from "date-fns";

const priceChargeTypeOptions = [
  { label: "Day", value: "PER_DAY" },
  { label: "Week", value: "PER_WEEK" },
  { label: "Month", value: "PER_MONTH" },
  { label: "Year", value: "PER_YEAR" }
]

const PACKAGE_EXPORT_HEADERS = [
  { label: 'Name', key: 'package_name' },
  { label: 'Total Services', key: 'number_of_services' },
  { label: 'Total Price', key: 'service_total_amount' },
  { label: 'Create On', key: 'created_at' },
  { label: 'Last Updated', key: 'updated_at' },
  { label: 'Created By', key: 'created_by' },
]

export default function PackageListPage() {
  const router = useRouter();
  const toast = useToast();
  const customfetch = useDataStore((s: any) => s.fetch);
  const cache = useDataStore((s: any) => s.cache);
  const bussinessUserList = cache["userList"];
  const [packageList, setPackageList] = useState<any>({
    data: [],
    loading: false,
    error: null,
  });
  const [pagination, setPagination] = useState<{
    page: number;
    limit: number;
    totalPage: number;
  }>({ page: 1, limit: 10, totalPage: 1 });
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [currentPackage, setCurrentPackage] = useState<any>(null);
  const [showPackageInfo, setShowPackageInfo] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [multipleViews, setMultipleViews] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [viewIndex, setViewIndex] = useState(0);
  const [selectedUser, setSelectedUser] = useState<any>('');
  const [userListOptions, setUserListOptions] = useState<any[]>([]);
  const [updatedAtRange, setUpdatedAtRange] = useState<any>({
    from: '',
    to: '',
    month: '',
  });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const modifyServiceData = (services: any, pkgData?: any) => {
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
          package_id: pkgData?.package_id ? pkgData?.package_id : null,
          service_subtotal: pkgData?.service_total_amount,
          service_duration_type: item?.service_duration_type,
          service_duration: item?.service_duration,
          service_billing_on: item?.service_billing_on,
          service_billing_start_date: item?.service_billing_start_date,
          service_card_id: item?.service_card_id,
          services: [item],
          tax_rate_enabled: item?.tax_rate_enabled
        }
        modifiedServiceData.push(newObj);
      }
    })
    return modifiedServiceData;
  }

  const handlePreviewPackage = async (pkg: any) => {
    setPreviewLoading(true);
    setShowPackageInfo(true);
    await apiGet<any>(`/package?package_id=${pkg.id}`)
      .then(res => {
        if (res?.data?.data && res.data.success) {
          const pkgData = res.data.data;
          if (!pkgData) return;

          setCurrentPackage(pkgData);
          const serviceGroups: any = modifyServiceData(pkgData.package_services, pkgData) || [];
          if (serviceGroups.length > 1) {
            setMultipleViews(true);
          } else {
            setMultipleViews(false);
          }
          if (!Array.isArray(serviceGroups) || serviceGroups.length === 0) return;
          const previewGroups = serviceGroups.map((group: any) => ({
            service_type: formatTypeLabel(group.type, "type"),
            service_tag: formatTypeLabel(group.type, "tag"),
            services: formatService(group.services),
            tax_rate_enabled: group.tax_rate_enabled,
            service_subtotal: group.service_subtotal
          }));

          setSelectedPackage({
            name: pkgData.package_name,
            service_groups: previewGroups,
          });
          // reset view index when previewing a package
          setViewIndex(0);
          setPreviewLoading(false);
        }
      }).catch(err => {
        console.log('err in package details', err)
        toast.push({ message: err?.message?.[0] || "Failed to fetch package details", type: "error" });
        setPreviewLoading(false);
      });
  };

  const markDefault = async (packageId: string) => {
    setPackageList((prev: any) => ({
      ...prev,
      loading: true,
    }));
    await apiPut<any>(`/package/default`, { package_id: packageId })
      .then(res => {
        if (res?.data?.success) {
          toast.push({ message: "Package marked as default", type: "success" });
          getPackageList();
        } else {
          toast.push({ message: "Failed to mark package as default", type: "error" });
        }
      })
      .catch(err => {
        console.log('err in mark default', err)
        toast.push({ message: "Failed to mark package as default", type: "error" });
        setPackageList((prev: any) => ({
          ...prev,
          loading: false,
        }));
      });
  }

  const createDuplicate = (packageId: string) => {
    router.push(`/proposal/services-package/create?duplicatePackageId=${packageId}`);
  }

  const formatTypeLabel = (groupType: string, formatType: "type" | "tag") => {
    switch (groupType?.toLowerCase()) {
      case "recurring":
        return formatType === "type" ? "Recurring Services" : "Recurring";
      case "one_off":
        return formatType === "type" ? "One-off Services" : "One-off";
      case "deposit":
        return formatType === "type" ? "Deposit Services" : "Deposit";
      default:
        return formatType === "type" ? "General Services" : "General";
    }
  };

  const formatService = (services: any[]) => {
    return services.map((service: any) => ({
      ...service,
      billing_mode:
        service.billing_mode === "AUTOMATIC"
          ? "Automatic"
          : service.billing_mode === "MANUAL"
            ? "Manual"
            : "Not Billed",
      price_type:
        service.price_type === "FIXED"
          ? "Fixed Price"
          : service.price_type === "UNIT_PRICE"
            ? "Unit Price"
            : service.price_type === "MINIMUM_PRICE"
              ? "Minimum Price"
              : service.price_type === "PRICE_RANGE"
                ? "Price Range"
                : service.price_type === "INCLUDED"
                  ? "Included"
                  : "Custom Price",
    }));
  };

  const addNewPackage = () => {
    router.push("create");
  };

  const handlePageChange = (data: any) => {
    setPagination({ ...pagination, page: data?.page || 1 });
  };

  const handleEditPackage = (packageId: string) => {
    router.push(`edit?packageId=${packageId}`);
  };

  const handleDeleteModalOpen = (packageId: string) => {
    const pkg = packageList?.data?.find((pkg: any) => pkg.id === packageId);
    setCurrentPackage(pkg);
    setOpenDeleteDialog(true);
  };

  const handleDeletePackage = async (packageId: string) => {
    setDeleteLoading(true);
    await apiDelete<any>(`/package?package_id=${packageId}`)
      .then(res => {
        if (res?.data?.success) {
          setOpenDeleteDialog(false);
          toast.push({ message: "Package deleted successfully", type: "success" });
          getPackageList();
          setDeleteLoading(false);
        } else {
          toast.push({ message: "Failed to delete package", type: "error" });
        }
      })
      .catch(err => {
        setDeleteLoading(false);
        console.log('err in delete package', err)
        toast.push({ message: "Failed to delete package", type: "error" });
      });
  };

  const getPriceChargeType = (priceChargeType: string) => {
    let currentType = priceChargeTypeOptions.find((item: any) => item.value == priceChargeType);
    return currentType?.label || "";
  }

  const handleCalenderOpen = () => {
    setCalendarOpen(!calendarOpen);
  }

  const cancelDateRange = () => {
    setUpdatedAtRange({
      from: '',
      to: '',
      month: '',
    });
    setCalendarOpen(false);
    getPackageList(true, selectedUser, {from: '', to: ''});
  }

  const handleDateChange = (date: any, key: string) => {
    if (key == 'month') {
      setUpdatedAtRange((prevState: any) => ({
        ...prevState,
        from: '',
        to: '',
        month: date,
      }));
    } else {
      setUpdatedAtRange((prevState: any) => ({
        ...prevState,
        from: date.from,
        to: date.to,
      }));
    }
  }

  const applyCreatedByFilter = (value: string) => {
    setSelectedUser(value);
    getPackageList(true, value, updatedAtRange);
  }

  const applyDateRange = () => {
    getPackageList(true, selectedUser, updatedAtRange);
    handleCalenderOpen();
  }

  const getPackageList = async (applyFilter = false, userId = "", updatedAtRange: any = {}) => {
    setPackageList({ data: [], loading: true, error: null });
    let apiUrl = `/package/list?page=${pagination.page}&limit=${pagination.limit}`;
    if (applyFilter) {
      apiUrl += `&created_by=${userId}&last_updated_from=${updatedAtRange?.from || ''}&last_updated_to=${updatedAtRange?.to || ''}&search_term=${debouncedSearch}`;
    }
    await apiGet<any>(apiUrl)
      .then(res => {
        if (res?.data?.data && res.data.success) {
          setPackageList({ data: res.data.data, loading: false, error: null });
          setPagination({ page: res.data.pagination.currentPage || 1, limit: res.data.pagination.limit || 10, totalPage: res.data.pagination.totalPages || 1 });
        } else {
          setPackageList({ data: [], loading: false, error: null });
          setPagination({ page: 1, limit: 10, totalPage: 1 });
        }
      })
      .catch(err => {
        console.log('err in package list', err)
        toast.push({ message: "Failed to fetch packages", type: "error" });
        setPackageList({ data: [], loading: false, error: err });
        setPagination({ page: 1, limit: 10, totalPage: 1 });
      });
  }

  const convertToCSV = (data: any[]) => {
    if (!data.length) return "";

    const headerRow = PACKAGE_EXPORT_HEADERS
      .map(h => `"${h.label}"`)
      .join(",");
    const rows = data.map(item =>
      PACKAGE_EXPORT_HEADERS.map(h => {
        let value = item[h.key];

        if (h.key == 'created_at' || h.key == 'updated_at') {
          value = item[h.key] ? format(item?.[h.key], "dd MMM yyyy") : "--";
        }
        if (h.key == 'created_by') {
          value = `${item?.created_by_user?.first_name} ${item?.created_by_user?.last_name}`
        }
        if (typeof value === "boolean") {
          value = value ? "Yes" : "No";
        }

        // handle null / undefined
        if (value === null || value === undefined) {
          value = "";
        }

        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(",")
    );
    return [headerRow, ...rows].join("\n");
  };

  const downloadCSV = (csv: string, fileName: string) => {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportPackages = async () => {
    setExportLoading(true);
    await apiGet<any>(`/package/list?is_export=${true}`)
      .then(res => {
        const data = res?.data?.data || res?.data || [];
        if (!data.length) {
          toast.push({ message: "No data to export", type: "error" });
          return;
        }
        const csv = convertToCSV(data);
        downloadCSV(csv, `package_list_${format(new Date(), "yyyy-MM-dd_HH-mm")}.csv`);
        setExportLoading(false);
      }).catch(err => {
        console.log('err in service list', err)
        toast.push({ message: err?.message?.[0] || "Failed to export services", type: "error" });
        setExportLoading(false);
      })
  }

  const getBusinessUserList = async () => {
    let selected_keys = {
      id: true,
      first_name: true,
      last_name: true
    }
    customfetch("userList", () => apiGet<any>(`/users/list?selected_keys=${JSON.stringify(selected_keys)}`).then(res => res.data));
  }

  useEffect(() => {
    if (bussinessUserList?.data?.data?.length > 0) {
      const options = bussinessUserList?.data?.data?.map((user: any) => ({
        label: `${user.first_name} ${user.last_name}`,
        value: user.id,
      }));
      setUserListOptions(options);
    }
  }, [bussinessUserList])

      useEffect(() => {
        getPackageList(true, selectedUser, updatedAtRange);
    }, [debouncedSearch]);


  useEffect(() => {
    getBusinessUserList();
    getPackageList();
  }, []);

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
                disabled={deleteLoading}
                variant="secondaryoutline"
                className="w-full"
                onClick={() => setOpenDeleteDialog(false)}
              >
                Cancel
              </Button>
            </DialogTrigger>
            <DialogTrigger asChild>
              <Button
                disabled={deleteLoading}
                variant="danger"
                className="w-full"
                onClick={() => handleDeletePackage(currentPackage?.id)}
              >
                {deleteLoading && <Spinner className="mr-1" />}
                Remove
              </Button>
            </DialogTrigger>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showPackageInfo} onOpenChange={setShowPackageInfo}>
        <DialogContent className="w-[800px] p-0">
          <DialogHeader className="pt-6 px-5 flex items-center gap-1 ">
            <DialogTitle>{selectedPackage?.name}</DialogTitle>
          </DialogHeader>
          <div>
            <div className="px-6 py-2 ">
              <ServiceTable
                // if multiple views are enabled, show only the current service_group view
                data={
                  multipleViews && selectedPackage?.service_groups
                    ? selectedPackage?.service_groups[viewIndex]
                    : selectedPackage?.service_groups?.[0] ||
                    selectedPackage ||
                    {}
                }
                handlePageChange={handlePageChange}
                loading={previewLoading}
                pagination={pagination}
                getPriceChargeType={getPriceChargeType}
              />
            </div>

            {multipleViews && (
              <div className="px-6 py-3">
                <div className="flex items-center justify-between">
                  <div className="align-middle text-sm text-[#525866]">
                    View {viewIndex + 1} of{" "}
                    {selectedPackage?.service_groups.length}
                  </div>
                  <div className="flex items-center justify-center align-middle gap-2 mt-3">
                    {selectedPackage?.service_groups?.map(
                      (_: any, idx: number) => (
                        <button
                          key={idx}
                          onClick={() => setViewIndex(idx)}
                          className={`w-2 h-2 rounded-full ${idx === viewIndex ? "bg-[#375DFB]" : "bg-[#E5E5E5]"
                            }`}
                          aria-label={`Go to view ${idx + 1}`}
                        />
                      ),
                    )}
                  </div>
                  <div>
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
              </div>
            )}

            {!multipleViews && (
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
            )}
          </div>
        </DialogContent>
      </Dialog>

      <div className=" px-8 py-6">
        <div className="flex justify-between items-center">
          <div className="flex flex-col space-y-1">
            <h1 className="font-[500]">Services Package</h1>
            <span className="text-[#525866] text-[12px]">
              Standardised service package layouts to help you create
              consistent, clear, and professional proposal structures
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Button
              disabled={exportLoading}
              variant="outline"
              className="group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
              onClick={() => exportPackages()}
            >
              {exportLoading ? <Spinner className="mr-1" /> : <ExportIcon className="fill-[#525866] group-hover:fill-[#375DFB]" />}
              Export
            </Button>
            <Button
              disabled={exportLoading}
              onClick={() => addNewPackage()}
              variant="primary"
              className="bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]"
            >
              <Plus size={16} strokeWidth={2} color="white" />
              Add Package
            </Button>
          </div>
        </div>
        <div className="space-y-4 pt-8">
          <div className="bg-[#F2F3F9] rounded-[22px] p-4 h-[83vh]">
            <div className="w-full flex flex-col md:flex-row gap-3 justify-start md:justify-between p-4 md:items-center">
              <div className="relative w-full md:w-1/4">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                />
                <Input
                  placeholder="Search proposals"
                  className="w-full pl-10 bg-white"
                  onChange={(e) => setSearch(e?.target?.value)}
                />
              </div>
              <div className="flex gap-3 items-center w-full md:w-1/2">
                <div>
                  <SearchableSelect
                    options={userListOptions}
                    value={selectedUser}
                    onValueChange={applyCreatedByFilter}
                    selectClassName="w-[300px] bg-white"
                    placeholder="Created By"
                    showAsDropdown={true}
                    isClearable={true}
                  />
                </div>
                <div className="w-[320px]">
                  <RangeCalender
                    calendarOpen={calendarOpen}
                    handleCalenderOpen={handleCalenderOpen}
                    cancelDateRange={cancelDateRange}
                    handleDateChange={handleDateChange}
                    applyDateRange={applyDateRange}
                    date={updatedAtRange}
                    className="bg-white"
                    emptyPlaceholder="Last Updated"
                    isClearable={true}
                  />
                </div>
              </div>
            </div>
            <div
              className={`h-[calc(100%-100px)] ${packageList?.data?.length === 0 || packageList?.loading
                  ? "flex items-center justify-center"
                  : ""
                }`}
              data-testid={`proposal-list-${packageList?.data?.length}`}
            >
              {packageList?.loading && (
                <div className="text-center text-[#8A8F98]">
                  Loading packages...
                </div>
              )}
              {packageList?.data?.length > 0 ? (
                <div className="w-full overflow-y-auto">
                  <PackageTable
                    data={packageList?.data ?? []}
                    loading={packageList?.loading}
                    pagination={pagination}
                    handlePageChange={handlePageChange}
                    onEditPackage={handleEditPackage}
                    onDeletePackage={handleDeleteModalOpen}
                    onPreviewPackage={handlePreviewPackage}
                    markDefault={markDefault}
                    createDuplicate={createDuplicate}
                  />
                </div>
              ) : (
                !packageList?.loading && (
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
                        Add Package
                      </Button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
