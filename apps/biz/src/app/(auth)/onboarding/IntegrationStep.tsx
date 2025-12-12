import { Button } from "@spmfrontend/ui-components";
// import { useState } from "react";
// import { cn } from "@/lib/utils";
// import {
//   ArchiveRestore,
//   CalendarCheck,
//   ChevronRight,
//   Database,
// } from "lucide-react";
// import UploadFile from "./BulkUploadComponents/UploadFile";
// import MapData from "./BulkUploadComponents/MapData";

// const steps = [
//   { name: "Upload File", current: true, icon: Database },
//   { name: "Map Data", current: false, icon: CalendarCheck },
//   { name: "Review Upload", current: false, icon: ArchiveRestore },
//   { name: "Preview & Upload", current: false, icon: CalendarCheck },
// ];

export default function IntegrationStep({
  onNext,
  skipStep,
  connectXero,
  connectHubspot
} : {
  onNext: () => void
  skipStep: any
  connectXero: any
  connectHubspot: any
}) {
  // const [isBulkUpload, setIsBulkUpload] = useState(false);
  // const [bulkSteps, setBulkSteps] = useState(steps);
  // const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // const getIcon = (
  //   step: { name: string; current: boolean; icon: any },
  //   index: number
  // ) => {
  //   let Icon = step.icon;
  //   return (
  //     <Icon
  //       className={`h-6 w-6 text-[#4D4DFE] ${
  //         currentStepIndex < index ? "opacity-[.5]" : ""
  //       }`}
  //     />
  //   );
  // };

  // const handleFileSubmit = () => {
  //   // onNext();
  //   let currentSteps = [...bulkSteps];
  //   let nextStepIndex = currentStepIndex + 1;
  //   currentSteps[currentStepIndex].current = false;
  //   currentSteps[nextStepIndex].current = true;
  //   setBulkSteps(currentSteps);
  // };

  // const currentStepIndex = bulkSteps.findIndex((s) => s.current);

  return (
    <div className="bg-transparent overflow-y-scroll h-[77vh] p-8 pt-4 flex flex-col items-center justify-center">
      <div className="flex items-center justify-center">
        <div className="rounded-full border border-[#E2E4E9] border-b-0 border-l-0 p-4 bg-[linear-gradient(180deg,rgba(228,229,231,0.48)_0%,rgba(247,248,248,0)_100%,rgba(228,229,231,0)_100%)] rotate-[310deg]">
          <div className="p-3 rounded-[50%] bg-white border border-[#E2E4E9] rotate-[-310deg]">
            <img
              src="/assets/login/code.svg"
              alt="Integration icon"
              className="h-7"
            />
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-1 items-center">
        <h1 className="text-[18px]">Connect Your Tools & Auto-Import </h1>
        <span className="text-[#4A505D] text-[12px] font-[300] text-center">
          Connect your accounting tools to sync clients, services, and transactions automatically.
        </span>
      </div>

      <hr className="w-full border-t border-gray-200 my-6" />

      <div className="w-full flex flex-col">
        {/* <span className="text-[#0A0D14] font-[500]">
          Auto-Import via Integrations
        </span>
        <span className="text-[#525866] font-[300] text-[12px]">
          Connect your accounting tools to sync clients, services, and
          transactions automatically.
        </span> */}

        <div className="flex w-full justify-center mt-4 gap-2">
          <div className="flex flex-col border border-[#E2E4E9] p-4 gap-2 rounded-[12px] w-[50%] hover:shadow-[0px_0px_10px_0px_rgba(0,0,0,0.1)] hover:scale-[1.01] transition-transform duration-200 hover:border-[#4646E6]">
            <span className="flex justify-start">
              <img
                src="/assets/login/xero.svg"
                alt="Google icon"
                className="h-10"
              />
            </span>
              <span>Xero</span>
              <span className="font-[200] text-[12px]">Effortless import & real-time sync with your Xero accounting data.</span>
              <Button
                className="mt-2 bg-[#4646E6] rounded-[10px] hover:bg-[#3f3fd1] h-[38px] hover:scale-[1.02]"
                onClick={() => connectXero()}
              >
                Connect
              </Button>
          </div>
          <div className="flex flex-col border border-[#E2E4E9] p-4 gap-2 rounded-[12px] w-[50%] hover:shadow-[0px_0px_10px_0px_rgba(0,0,0,0.1)] hover:scale-[1.01] transition-transform duration-200 hover:border-[#4646E6]">
            <span className="flex justify-start">
              <img
                src="/assets/login/hubspot.png"
                alt="Google icon"
                className="h-10"
              />
            </span>
              <span>HubSpot</span>
              <span className="font-[200] text-[12px]">Effortless collaboration with auto-import of your HubSpot data.</span>
              <Button
                className="mt-2 bg-[#4646E6] rounded-[10px] h-[38px] hover:bg-[#3f3fd1] hover:scale-[1.02]"
                onClick={() => connectHubspot()}
              >
                Connect
              </Button>
          </div>
        </div>
      </div>

      {/* <div className="w-full flex flex-col mt-8">
        <span className="text-[#0A0D14] font-[500]">Bulk Upload Import</span>
        <div
          onClick={() => setIsBulkUpload(true)}
          className="cursor-pointer mt-2 flex items-center gap-2 p-3 border border-[#E2E4E9] rounded-[12px]"
        >
          <div className="p-3 rounded-[96px] border border-[#E2E4E9]">
            <img
              src={"/assets/login/excel.svg"}
              alt="Upload icon"
              className=""
            />
          </div>
          <div className="flex flex-col">
            <span>Upload an Excel file</span>
            <span className="text-[12px] font-[300] text-[#525866]">
              Upload your existing client list, services, or jobs. You can
              download our sample{" "}
            </span>
          </div>
        </div>
      </div> */}

      <Button onClick={skipStep} className="mt-8 h-[38px] hover:scale-[1.02] hover:bg-[#f4f4f4] hover:border-[#3f3fd1] hover:text-[#3f3fd1]" variant={"outline"}>
        Skip For Now
      </Button>
    </div>
    // <div className="p-[24px] mt-5 rounded-[16px] shadow-[0px_32px_48px_-8px_#0000001A,0px_0px_14px_-4px_#0000000D] backdrop-blur-[32px]">
    //   {/* Progress Stepper */}
    //   <div className="mb-16">
    //     <div className="flex items-center justify-center">
    //       {bulkSteps.map((step, index) => (
    //         <div key={step.name} className="flex items-center">
    //           <div className="flex items-center gap-2">
    //             <div
    //               className={cn(
    //                 "flex items-center justify-center rounded-full text-sm font-semibold transition-all"
    //               )}
    //             >
    //               {getIcon(step, index)}
    //             </div>
    //             <span
    //               className={cn(
    //                 "text-sm font-medium whitespace-nowrap text-[#4D4DFE]",
    //                 index > currentStepIndex ? "opacity-[.5]" : ""
    //               )}
    //             >
    //               {step.name}
    //             </span>
    //           </div>

    //           {/* Connector Line */}
    //           {index < steps.length - 1 && (
    //             <div className="mx-2">
    //               <ChevronRight
    //                 size={20}
    //                 className={`text-[#4D4DFE] ${
    //                   currentStepIndex < index ? "opacity-[.5]" : ""
    //                 }`}
    //               />
    //             </div>
    //           )}
    //         </div>
    //       ))}
    //     </div>
    //     <div>
    //       {currentStepIndex == 0 && (
    //         <UploadFile
    //           uploadedFile={uploadedFile}
    //           setUploadedFile={setUploadedFile}
    //           handleFileSubmit={handleFileSubmit}
    //         />
    //       )}
    //       {currentStepIndex == 1 && (
    //         <MapData
    //         />
    //       )}
    //     </div>
    //   </div>
    // </div>
  );
}
