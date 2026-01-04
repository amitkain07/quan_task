export default function ThemeStep() {
    return (
        <div className="bg-[#F2F3F9] max-w-[80rem] mx-auto h-[78vh] m-3 rounded-[24px] p-4 flex items-center gap-4">
            <div className="bg-white w-[32%] h-full overflow-auto rounded-[20px] p-6">
                <div className="flex flex-col gap-2">
                    <span className="text-[15px] font-[500]">Theme</span>
                    <span className="text-[13px] text-[#525866] font-[350]">Review how your proposal and email will appear to the client before sending.</span>
                </div>
                <hr className="w-full border-[#E2E4E9] my-7"/>
                <div>
                    <span className="text-[15px] font-[500]">Template</span>
                    <div>
                        
                    </div>
                </div>
            </div>
            <div className="bg-white w-[68%] h-full overflow-auto rounded-[20px] p-6"></div>
        </div>
    );
}