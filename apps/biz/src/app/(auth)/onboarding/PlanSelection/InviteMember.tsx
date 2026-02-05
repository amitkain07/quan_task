import { Check, Mail, Plus, X } from "lucide-react";
import { Button, Spinner } from "@spmfrontend/ui-components";

export default function InviteMember({
    inviteMemberIds,
    inviteMemberErrors,
    handleInviteMemberChange,
    handleAddNewMember,
    removeMemberId,
    handleInviteMembers,
    skipInvite,
    inviteMemberLoading
} : {
    inviteMemberIds: any
    inviteMemberErrors: any
    handleInviteMemberChange: any
    handleAddNewMember: any
    removeMemberId: any
    handleInviteMembers: any
    skipInvite: any
    inviteMemberLoading: any
}) {
    return (
        <div className="bg-transparent py-4 flex flex-col items-center">
            <div className="flex items-center justify-center">
                    <div className="rounded-full border border-b-0 border-l-0 border-[#E2E4E9] p-4 bg-[linear-gradient(180deg,rgba(228,229,231,0.48)_0%,rgba(247,248,248,0)_100%,rgba(228,229,231,0)_100%)] rotate-[310deg]">
                        <div className="p-2 rounded-[50%] bg-[#EFFAF6] rotate-[-310deg]">
                            <div className="rounded-[50%] bg-[#38C793] p-[4px]">
                                <Check size={20} strokeWidth={4} color="white" />
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-3 flex flex-col gap-1 items-center">
                    <h1 className="text-[22px]">Your Subscription is Active 🎉”</h1>
                    <span className="text-[#4A505D] text-[14px] font-[300]">Welcome to your new plan</span>
                </div>

                <hr className="w-[50%] border-t border-gray-200 my-6" />

                <div className="border border-[#EAEEF1] rounded-[20px] p-[16px]">
                    <div className="flex flex-col">
                        <span className="font-[500]">Invite Teammetes</span>
                        <span className="font-[300]">Add your team members now or do it later from your dashboard.</span>
                    </div>

                    <div className="mt-3 flex flex-col gap-3 max-h-[160px] overflow-y-auto p-3">
                        {inviteMemberIds?.map((id: any, index: any) => (
                            <div key={index} className="flex flex-col">
                                <div className="relative">
                                    <Mail size={15} color="#292D32" className="absolute top-1/2 left-3 -translate-y-1/2" />
                                    <input
                                        type="email"
                                        placeholder="Email Adress"
                                        className={`w-full rounded-[10px] border ps-[2.3rem] text-sm pe-4 py-2 pr-12 text-gray-900 placeholder-gray-400 border-[#E2E4E9] focus-visible:border-[#0A0D14] focus-visible:outline-[#E4E5E7] disabled:bg-[#F6F8FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                                            ${inviteMemberErrors[index] && inviteMemberErrors[index].showError ? 'border-red-500' : ''}`}
                                        value={id || ''}
                                        onChange={(e) => handleInviteMemberChange(e?.target.value, index)}
                                    />
                                    {inviteMemberIds?.length > 1 && <X onClick={() => removeMemberId(index)} color="#525866" size={16} className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer" />}
                                </div>
                                {inviteMemberErrors[index] && inviteMemberErrors[index].showError && <span className="text-red-500 text-sm">{inviteMemberErrors[index].message}</span>}
                            </div>
                        ))}
                    </div>
                    
                    <Button
                        disabled={inviteMemberLoading}
                        className="rounded-[10px] border border-[#E2E4E9] flex items-center justify-start gap-2 w-full bg-white text-black hover:bg-[#F6F8FA] mt-3 group"
                        onClick={handleAddNewMember}
                    >
                        <Plus className="transform duration-200 group-hover:-translate-x-1" color="#525866" />
                        Add Member
                    </Button>

                <div className="flex w-full gap-2 mt-8">
                    <Button
                        onClick={skipInvite}
                        disabled={inviteMemberLoading}
                        className="hover:scale-[1.02] duration-200 active:scale-[0.98] text-[#5E3EF4] py-[10px] rounded-xl shadow-[0_1px_2px_0_#1018280D]"
                        variant={'outline'}
                    >
                        Skip For Now
                    </Button>

                    <Button
                        disabled={inviteMemberLoading}
                        onClick={handleInviteMembers}
                        className="w-full flex items-center justify-center gap-3 bg-[#5E3EF4] hover:bg-[#3f3fd1] text-white py-[10px] rounded-xl shadow-[0_1px_2px_0_#1018280D] disabled:cursor-not-allowed"
                    >
                        {inviteMemberLoading && <Spinner color="white" />}
                        Add Member
                    </Button>
                </div>
                </div>
        </div>
    );
}