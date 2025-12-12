import { Minus, User } from "lucide-react";

export default function MapData() {
  return (
    <div>
      <div>
        <div className="bg-white pt-3">
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-semibold text-gray-900 flex items-center gap-3">Map Data</h1>
          </div>
        </div>
        <div className="border border-[#E2E4E9] rounded-[10px] p-[14px] shadow-[0px_32px_48px_-8px_#0000001A,0px_0px_14px_-4px_#0000000D] backdrop-blur-[32px]">
            <div className="flex justify-between items-center">
                <div className="flex gap-2 items-center">
                    <span><User size={16} /></span>
                    <span>Client List (Customers)</span>
                </div>
                <span><Minus size={16} /></span>
            </div>

            <div className="flex justify-between mt-4">
                <div className="w-[50%]">
                    <span className="text-sm">Columns in your file</span>
                </div>

                <div className="w-[50%]">
                    <span className="text-start text-sm">Properties in Sole</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}