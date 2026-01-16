"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Switch,
  Label,
  useToast,
} from "@spmfrontend/ui-components";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";

import ProposalServiceTable from "@/app/(main)/common/ProposalServiceTable";
import { PACKAGE_DETAILS_LIST, PACKAGE_LIST } from "../list/page";

export default function PackageEditPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const packageId = Number(searchParams.get("packageId"));

  /* ----------------------------- STATE ----------------------------- */

  const [packageDetails, setPackageDetails] = useState<any>({
    name: "",
    services: [], // cycles
  });

  const [openSave, setOpenSave] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  /* --------------------------- LOAD DATA --------------------------- */

  useEffect(() => {
    if (!packageId) return;

    const existing = PACKAGE_DETAILS_LIST.data[packageId];
    if (existing) {
      setPackageDetails(structuredClone(existing));
    }
  }, [packageId]);

  /* -------------------------- HANDLERS ----------------------------- */

  const updateCycle = (index: number, updatedCycle: any) => {
    setPackageDetails((prev: any) => {
      const services = [...prev.services];
      services[index] = updatedCycle;
      return { ...prev, services };
    });
  };

  const addNewService = (cycleIndex: number) => {
    updateCycle(cycleIndex, {
      ...packageDetails.services[cycleIndex],
      services: [
        ...packageDetails.services[cycleIndex].services,
        {},
      ],
    });
  };

  const addNewCycle = () => {
    setPackageDetails((prev: any) => ({
      ...prev,
      services: [
        ...prev.services,
        {
          type: "RECURRING",
          tax_rate_enabled: false,
          services: [],
        },
      ],
    }));
  };

  const removeCycle = (index: number) => {
    setPackageDetails((prev: any) => ({
      ...prev,
      services: prev.services.filter((_: any, i: number) => i !== index),
    }));
  };

  const handleSave = () => {
    PACKAGE_DETAILS_LIST.data[packageId] = structuredClone(packageDetails);

    const totalPrice = packageDetails.services
      .flatMap((c: any) => c.services)
      .reduce((sum: number, s: any) => sum + (s.total || 0), 0);

    const pkgIndex = PACKAGE_LIST.data.findIndex(
      (p: any) => p.id === packageId
    );

    if (pkgIndex !== -1) {
      PACKAGE_LIST.data[pkgIndex].total_price = totalPrice;
      PACKAGE_LIST.data[pkgIndex].total_services =
        packageDetails.services.flatMap((c: any) => c.services).length;
      PACKAGE_LIST.data[pkgIndex].last_updated =
        new Date().toISOString().split("T")[0];
    }

    toast.push({ message: "Package updated successfully", type: "success" });
    router.push("list");
  };

  const handleDelete = () => {
    delete PACKAGE_DETAILS_LIST.data[packageId];
    PACKAGE_LIST.data = PACKAGE_LIST.data.filter(
      (p: any) => p.id !== packageId
    );

    toast.push({ message: "Package deleted", type: "success" });
    router.push("list");
  };

  /* ----------------------------- UI ----------------------------- */

  return (
    <>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => router.push("list")}>
            <ArrowLeft size={18} />
          </Button>
          <h2 className="text-lg font-semibold">Edit Package</h2>
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondaryoutline"
            onClick={() => setOpenDelete(true)}
          >
            <Trash2 size={16} />
            Delete
          </Button>
          <Button onClick={() => setOpenSave(true)}>
            <Save size={16} />
            Save
          </Button>
        </div>
      </div>

      {/* SERVICE CYCLES */}
      {packageDetails.services.map((cycle: any, index: number) => (
        <div
          key={index}
          className="bg-white border border-[#E2E4E9] rounded-[14px] mt-4"
        >
          <div className="flex justify-between items-center px-6 py-4">
            <span className="font-semibold">
              {cycle.type === "RECURRING"
                ? "Recurring"
                : cycle.type === "ONE_OFF"
                ? "One-off"
                : "Deposit"}{" "}
              Services
            </span>

            <div className="flex items-center gap-3">
              <Switch
                checked={cycle.tax_rate_enabled}
                onCheckedChange={(e) =>
                  updateCycle(index, {
                    ...cycle,
                    tax_rate_enabled: e,
                  })
                }
              />
              <Label className="text-sm">Tax rates</Label>

              <Trash2
                size={16}
                className="cursor-pointer text-red-500"
                onClick={() => removeCycle(index)}
              />
            </div>
          </div>

          <ProposalServiceTable
            serviceData={cycle}
            data={cycle.services}
            showTaxRates={cycle.tax_rate_enabled}
            serviceListIndex={index}
            handleServiceDataChange={(services: any[]) =>
              updateCycle(index, { ...cycle, services })
            }
          />

          <div className="px-6 py-4">
            <Button
              variant="secondaryoutline"
              size="sm"
              onClick={() => addNewService(index)}
            >
              <Plus size={14} />
              Add Another Service
            </Button>
          </div>
        </div>
      ))}

      {/* ADD NEW CYCLE */}
      <div className="pt-4">
        <Button variant="secondaryoutline" onClick={addNewCycle}>
          <Plus size={14} />
          Add services in a different cycle
        </Button>
      </div>

      {/* SAVE */}
      <Dialog open={openSave}>
        <DialogContent>
          <DialogTitle>Save changes?</DialogTitle>
          <DialogFooter>
            <Button variant="secondaryoutline" onClick={() => setOpenSave(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE */}
      <Dialog open={openDelete}>
        <DialogContent>
          <DialogTitle>Delete package?</DialogTitle>
          <DialogFooter>
            <Button
              variant="secondaryoutline"
              onClick={() => setOpenDelete(false)}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
