import { Button, Checkbox, Label, LabelInput, SearchableSelect } from "@spmfrontend/ui-components";
import Editor from "../common/LexicalEditor";
import { ChevronDown, Mail, Plus, Save, Trash2 } from "lucide-react";
import { PhoneNumberCodeInput } from "../common/PhoneInputComponent";

export default function NotificationStep({
    handleNotfiTemplateDrawer,
    handleNotificationChangeEditor,
    emailEditorValue,
    wtsappContentValue,
    smsContentValue,
    currentNotificationTab,
    sendNotification,
    handleSendNotifiCheck,
    setCurrentNotificationTab,
    recipientData,
    recipientError,
    handleRecipentCodeChange,
    handleRecipientPhoneChange,
    addedRecipientList,
    getAddRecipDisabled,
    handleChnageRecipData,
    handleAddNewRecipient,
    removeRecipient,
    notificationError,
    emailTempListOptions,
    loadedRef
}: {
    handleNotfiTemplateDrawer: any;
    handleNotificationChangeEditor: any;
    emailEditorValue: any;
    wtsappContentValue: any;
    smsContentValue: any;
    currentNotificationTab: any;
    sendNotification: any;
    handleSendNotifiCheck: any;
    setCurrentNotificationTab: any;
    recipientData: any;
    recipientError: any;
    handleRecipentCodeChange: any;
    handleRecipientPhoneChange: any;
    addedRecipientList: any;
    getAddRecipDisabled: any;
    handleChnageRecipData: any;
    handleAddNewRecipient: any;
    removeRecipient: any;
    notificationError: any;
    emailTempListOptions: any;
    loadedRef: any;
}) {

    return (
        <div className="bg-[#F2F3F9] max-w-[85rem] mx-auto h-[78vh] m-3 rounded-[24px] p-4">
            <div className="bg-white h-full overflow-auto rounded-[20px] p-6">
                <div className="border-b border-[#E2E4E9] flex flex-col gap-1 pb-5">
                    <h1 className="font-[500] text-[15px]">Notification & Email</h1>
                    <span className="text-[#525866] font-[350] text-[13px]">Review how your proposal and email will appear to the client before sending.</span>
                </div>

                <div className="flex flex-col gap-3 mt-4">
                    <div className={`border border-[#ced2e0] rounded-[4px] p-4 transform duration-200 ${currentNotificationTab === 'EMAIL' ? 'h-[690px] overflow-auto' : 'h-[75px] cursor-pointer overflow-hidden'}`}>
                        <div onClick={() => setCurrentNotificationTab(currentNotificationTab === 'EMAIL' ? '' : 'EMAIL')} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Checkbox onClick={(e) => {e.stopPropagation()}} checked={sendNotification.email} onCheckedChange={(e) => handleSendNotifiCheck('email', e)} />
                                <div className="flex flex-col gap-2">
                                    <Label className="text-[13px]">Email</Label>
                                    <span className="text-[#5a5b60] text-[12px] font-[350]">Review how your email will appear to the client before sending</span>
                                </div>
                            </div>
                            <ChevronDown size={16} className={`transform duration-200 ${currentNotificationTab === 'EMAIL' ? 'rotate-180' : ''}`} />
                        </div>
                        {currentNotificationTab === 'EMAIL' && <hr className="border-[#E2E4E9] mt-4" />}
                        <div className="mt-4 flex flex-col gap-1">
                            <Label className="text-[13px]">Template</Label>
                            <SearchableSelect
                                options={emailTempListOptions}
                                value={recipientData?.template_id}
                                onValueChange={(value) => handleChnageRecipData('template_id', value)}
                                placeholder="Select template"
                                selectClassName={`w-full`}
                                showAsDropdown={true}
                            />
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                            <div className="flex flex-col w-full">
                                <LabelInput
                                    type="email"
                                    placeholder="Enter email address"
                                    inputLabel="Recipients"
                                    inputClassName={`w-full ${recipientError?.email?.showError ? 'border-[#DF1C41]' : ''}`}
                                    labelClassName="text-[13px]"
                                    value={recipientData?.email}
                                    onChange={(e) => handleChnageRecipData('email', e?.target?.value)}
                                />
                                {recipientError?.email?.showError && <span className="text-[12px] text-[#DF1C41]">{recipientError?.email?.message}</span>}
                            </div>
                            <Button
                                variant="primary"
                                className={`flex items-center gap-2 ${recipientError?.email?.showError || recipientError?.wtsapp?.showError || recipientError?.sms?.showError ? 'cursor-not-allowed opacity-[0.5] mt-2' : 'mt-6'}`}
                                disabled={getAddRecipDisabled()}
                                onClick={handleAddNewRecipient}
                            >
                                <Plus size={14} />
                                Add
                            </Button>
                        </div>
                        <div>
                            {addedRecipientList?.[currentNotificationTab]?.map((item: any, index: number) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between gap-2 mt-3 bg-[#F6F8FA] rounded-[10px] p-2"
                                >
                                    <div className="flex items-center gap-2">
                                        <span>
                                            {currentNotificationTab == 'WHATSAPP'
                                                ? <img src="/assets/components/whatsapp.svg" alt="WHATSAPP" className="w-6 h-6" />
                                                : <Mail color="#868C98" size={14} />
                                            }
                                        </span>
                                        {currentNotificationTab === 'EMAIL'
                                            ? <span className="text-[13px]">{item}</span>
                                            : <span className="text-[13px]">{item?.countryCode} {item?.phoneNumber}</span>}
                                    </div>
                                    <Button
                                        variant="secondaryoutline"
                                        size='sm'
                                        className="flex items-center gap-2 text-[#525866] bg-white hover:bg-white"
                                        onClick={() => removeRecipient(index)}
                                    >
                                        <Trash2 size={14} />
                                        Remove
                                    </Button>
                                </div>
                            ))}
                        </div>
                        <div className="border border-[#E2E4E9] mt-4 rounded-[10px] h-[380px]">
                            <Editor
                                placeholder="Start typing..."
                                onChange={handleNotificationChangeEditor}
                                initialValue={emailEditorValue}
                                loadedRef={loadedRef}
                            />
                            {notificationError.emailEditor?.showError && <span className="text-[12px] text-[#DF1C41]">{notificationError.emailEditor?.message}</span>}
                        </div>
                        <div className="mt-6">
                            <Button
                                variant="primary"
                                className="flex items-center gap-2"
                                onClick={handleNotfiTemplateDrawer}
                            >
                                <Save size={14} />
                                Save As Template
                            </Button>
                        </div>
                    </div>

                    <div className={`border border-[#ced2e0] rounded-[4px] p-4 transform duration-200 ${currentNotificationTab === 'WHATSAPP' ? 'h-[360px] overflow-auto' : 'h-[75px] cursor-pointer overflow-hidden'}`}>
                        <div onClick={() => setCurrentNotificationTab(currentNotificationTab === 'WHATSAPP' ? '' : 'WHATSAPP')} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Checkbox checked={sendNotification.wtsapp} onCheckedChange={(e) => handleSendNotifiCheck('wtsapp', e)} />
                                <div className="flex flex-col gap-2">
                                    <Label className="text-[13px]">WhatsApp</Label>
                                    <span className="text-[#5a5b60] text-[12px] font-[350]">Review how your whatsapp message will appear to the client before sending</span>
                                </div>
                            </div>
                            <ChevronDown size={16} className={`transform duration-200 ${currentNotificationTab === 'WHATSAPP' ? 'rotate-180' : ''}`} />
                        </div>
                        {currentNotificationTab === 'WHATSAPP' && <hr className="border-[#E2E4E9] mt-4" />}
                        <div className="mt-3 flex items-center gap-3">
                            <div className="flex flex-col w-full">
                                <PhoneNumberCodeInput
                                    id="recipient_phone"
                                    label="Recipients"
                                    countryCode={recipientData?.wtsapp?.countryCode}
                                    handleCodeChange={(code: any) => handleRecipentCodeChange(code, 'wtsapp')}
                                    phoneNumber={recipientData?.wtsapp?.phoneNumber}
                                    handlePhoneChange={(value: any) => handleRecipientPhoneChange(value, 'wtsapp')}
                                />
                                {recipientError?.wtsapp?.showError && <span className="text-[12px] text-[#DF1C41]">{recipientError?.wtsapp?.message}</span>}
                            </div>
                            <Button
                                variant="primary"
                                className={`flex items-center gap-2 ${recipientError?.email?.showError || recipientError?.wtsapp?.showError || recipientError?.sms?.showError ? 'cursor-not-allowed opacity-[0.5] mt-2' : 'mt-6'}`}
                                disabled={getAddRecipDisabled()}
                                onClick={handleAddNewRecipient}
                            >
                                <Plus size={14} />
                                Add
                            </Button>
                        </div>
                        <div>
                            {addedRecipientList?.[currentNotificationTab]?.map((item: any, index: number) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between gap-2 mt-3 bg-[#F6F8FA] rounded-[10px] p-2"
                                >
                                    <div className="flex items-center gap-2">
                                        <span>
                                            {currentNotificationTab == 'WHATSAPP'
                                                ? <img src="/assets/components/whatsapp.svg" alt="WHATSAPP" className="w-6 h-6" />
                                                : <Mail color="#868C98" size={14} />
                                            }
                                        </span>
                                        {currentNotificationTab === 'EMAIL'
                                            ? <span className="text-[13px]">{item}</span>
                                            : <span className="text-[13px]">{item?.countryCode} {item?.phoneNumber}</span>}
                                    </div>
                                    <Button
                                        variant="secondaryoutline"
                                        size='sm'
                                        className="flex items-center gap-2 text-[#525866] bg-white hover:bg-white"
                                        onClick={() => removeRecipient(index)}
                                    >
                                        <Trash2 size={14} />
                                        Remove
                                    </Button>
                                </div>
                            ))}
                        </div>
                        <div className="border border-[#E2E4E9] mt-4 rounded-[10px] h-[180px]">
                            <textarea
                                className="w-full h-full p-4 border-none outline-none resize-none rounded-[10px]"
                                placeholder="Start typing..."
                                value={wtsappContentValue}
                                onChange={(e) => handleNotificationChangeEditor(e.target.value)}
                            />
                            {notificationError.wtsappEditor?.showError && <span className="text-[12px] text-[#DF1C41]">{notificationError.wtsappEditor?.message}</span>}
                        </div>
                    </div>

                    <div className={`cursor-pointer border border-[#ced2e0] rounded-[4px] p-4 transform duration-200 ${currentNotificationTab === 'SMS' ? 'h-[360px] overflow-auto' : 'h-[75px] overflow-hidden'}`}>
                        <div onClick={() => setCurrentNotificationTab(currentNotificationTab === 'SMS' ? '' : 'SMS')} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Checkbox checked={sendNotification.sms} onCheckedChange={(e) => handleSendNotifiCheck('sms', e)} />
                                <div className="flex flex-col gap-2">
                                    <Label className="text-[13px]">SMS</Label>
                                    <span className="text-[#5a5b60] text-[12px] font-[350]">Review how your SMS will appear to the client before sending</span>
                                </div>
                            </div>
                            <ChevronDown size={16} className={`transform duration-200 ${currentNotificationTab === 'SMS' ? 'rotate-180' : ''}`} />
                        </div>
                        {currentNotificationTab === 'SMS' && <hr className="border-[#E2E4E9] mt-4" />}
                        <div className="mt-3 flex items-center gap-3">
                            <div className="flex flex-col w-full">
                                <PhoneNumberCodeInput
                                    id="recipient_phone"
                                    label="Recipients"
                                    countryCode={recipientData?.sms?.countryCode}
                                    handleCodeChange={(code: any) => handleRecipentCodeChange(code, 'sms')}
                                    phoneNumber={recipientData?.sms?.phoneNumber}
                                    handlePhoneChange={(value: any) => handleRecipientPhoneChange(value, 'sms')}
                                />
                                {recipientError?.wtsapp?.showError && <span className="text-[12px] text-[#DF1C41]">{recipientError?.wtsapp?.message}</span>}
                            </div>
                            <Button
                                variant="primary"
                                className={`flex items-center gap-2 ${recipientError?.email?.showError || recipientError?.wtsapp?.showError || recipientError?.sms?.showError ? 'cursor-not-allowed opacity-[0.5] mt-2' : 'mt-6'}`}
                                disabled={getAddRecipDisabled()}
                                onClick={handleAddNewRecipient}
                            >
                                <Plus size={14} />
                                Add
                            </Button>
                        </div>
                        <div>
                            {addedRecipientList?.[currentNotificationTab]?.map((item: any, index: number) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between gap-2 mt-3 bg-[#F6F8FA] rounded-[10px] p-2"
                                >
                                    <div className="flex items-center gap-2">
                                        <span>
                                            {currentNotificationTab == 'WHATSAPP'
                                                ? <img src="/assets/components/whatsapp.svg" alt="WHATSAPP" className="w-6 h-6" />
                                                : <Mail color="#868C98" size={14} />
                                            }
                                        </span>
                                        {currentNotificationTab === 'EMAIL'
                                            ? <span className="text-[13px]">{item}</span>
                                            : <span className="text-[13px]">{item?.countryCode} {item?.phoneNumber}</span>}
                                    </div>
                                    <Button
                                        variant="secondaryoutline"
                                        size='sm'
                                        className="flex items-center gap-2 text-[#525866] bg-white hover:bg-white"
                                        onClick={() => removeRecipient(index)}
                                    >
                                        <Trash2 size={14} />
                                        Remove
                                    </Button>
                                </div>
                            ))}
                        </div>
                        <div className="border border-[#E2E4E9] mt-4 rounded-[10px] h-[180px]">
                            <textarea
                                className="w-full h-full p-4 border-none outline-none resize-none rounded-[10px]"
                                placeholder="Start typing..."
                                value={smsContentValue}
                                onChange={(e) => handleNotificationChangeEditor(e.target.value)}
                            />
                            {notificationError.smsEditor?.showError && <span className="text-[12px] text-[#DF1C41]">{notificationError.smsEditor?.message}</span>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}