"use client";
import CreateFolder from "./components/CreateFolder";


export default function DocumentsPage() {
  return (
    <div className="px-8 py-6  ">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-medium text-[#0A0D14]">Docs</h3>
        <p className="text-sm font-normal text-[#525866]">
          Securely store, share, and manage all client documents in one place.
        </p>
      </div>
      <div className="bg-[#F2F3F9] rounded-lg h-[82vh] xl:h-[86vh] mt-6 px-2 py-4">
        <CreateFolder />
        
      </div>
    </div>
  );
}
