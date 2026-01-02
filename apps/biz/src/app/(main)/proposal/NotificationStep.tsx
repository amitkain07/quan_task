import { Button, Label, LabelInput, SearchableSelect, Tabs, TabsList, TabsTrigger } from "@spmfrontend/ui-components";
import Editor from "../common/LexicalEditor";
import { Mail, Plus, Save, Trash2 } from "lucide-react";
import { PhoneNumberCodeInput } from "../common/PhoneInputComponent";

export default function NotificationStep({
    handleNotfiTemplateDrawer,
    handleNotificationChangeEditor,
    emailEditorValue,
    wtsappEditorValue,
    smsEditorValue,
    currentNotificationTab,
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
    notificationError
}: {
    handleNotfiTemplateDrawer: any;
    handleNotificationChangeEditor: any;
    emailEditorValue: any;
    wtsappEditorValue: any;
    smsEditorValue: any;
    currentNotificationTab: any;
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
}) {

    return (
        <div className="bg-[#F2F3F9] max-w-[65rem] mx-auto h-[78vh] m-3 rounded-[24px] p-4">
            <div className="bg-white h-full overflow-auto rounded-[20px] p-6">
                <div className="border-b border-[#E2E4E9] flex flex-col gap-1 pb-5">
                    <h1 className="font-[500] text-[15px]">Notification & Email</h1>
                    <span className="text-[#525866] font-[350] text-[13px]">Review how your proposal and email will appear to the client before sending.</span>
                </div>

                <div className="my-6">
                    <Tabs defaultValue={currentNotificationTab} className="w-[400px] mt-1">
                        <TabsList className="border border-[#E5E5E5] bg-[#F5F5F5] rounded-[10px] p-0 h-11">
                            <TabsTrigger
                                onClick={() => setCurrentNotificationTab('EMAIL')}
                                className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                value="EMAIL"
                            >
                                Email
                            </TabsTrigger>
                            <TabsTrigger
                                onClick={() => setCurrentNotificationTab('WHATSAPP')}
                                className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                value="WHATSAPP"
                            >
                                WhatsApp
                            </TabsTrigger>
                            <TabsTrigger
                                onClick={() => setCurrentNotificationTab('SMS')}
                                className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                value="SMS"
                            >
                                SMS
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                <div className="mt-4 flex flex-col gap-1">
                    <Label className="text-[13px]">Template</Label>
                    <SearchableSelect
                        options={[]}
                        value={recipientData?.template_id}
                        onValueChange={(value) => handleChnageRecipData('template_id', value)}
                        placeholder="Select template"
                        selectClassName={`w-full`}
                        showAsDropdown={true}
                    />
                </div>

                <div className="mt-3 flex items-center gap-3">
                    {currentNotificationTab === 'EMAIL' ?
                        <div className="flex flex-col w-full">
                            <LabelInput
                                type="email"
                                placeholder="Enter email address"
                                inputLabel="Recipients"
                                labelClassName="text-[13px]"
                                value={recipientData?.email}
                                onChange={(e) => handleChnageRecipData('email', e?.target?.value)}
                            />
                            {recipientError?.email?.showError && <span className="text-[12px] text-[#DF1C41]">{recipientError?.email?.message}</span>}
                        </div>
                        :
                        <div className="flex flex-col w-full">
                            <PhoneNumberCodeInput
                                id="recipient_phone"
                                label="Recipients"
                                countryCode={recipientData?.countryCode}
                                handleCodeChange={handleRecipentCodeChange}
                                phoneNumber={recipientData?.phoneNumber}
                                handlePhoneChange={handleRecipientPhoneChange}
                            />
                            {currentNotificationTab === 'WHATSAPP' && recipientError?.wtsapp?.showError && <span className="text-[12px] text-[#DF1C41]">{recipientError?.wtsapp?.message}</span>}
                            {currentNotificationTab === 'SMS' && recipientError?.sms?.showError && <span className="text-[12px] text-[#DF1C41]">{recipientError?.sms?.message}</span>}
                        </div>
                    }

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
                    {currentNotificationTab === 'EMAIL' && 
                    <>
                        <Editor
                            placeholder="Start typing..."
                            onChange={handleNotificationChangeEditor}
                            initialValue={emailEditorValue}
                        />
                        {notificationError.emailEditor?.showError && <span className="text-[12px] text-[#DF1C41]">{notificationError.emailEditor?.message}</span>}
                    </>
                    }
                    {currentNotificationTab === 'WHATSAPP' && 
                    <>
                        <Editor
                            placeholder="Start typing..."
                            onChange={handleNotificationChangeEditor}
                            initialValue={wtsappEditorValue}
                        />
                        {notificationError.wtsappEditor?.showError && <span className="text-[12px] text-[#DF1C41]">{notificationError.wtsappEditor?.message}</span>}
                    </>
                    }
                    {currentNotificationTab === 'SMS' && 
                    <>
                        <Editor
                            placeholder="Start typing..."
                            onChange={handleNotificationChangeEditor}
                            initialValue={smsEditorValue}
                        />
                        {notificationError.smsEditor?.showError && <span className="text-[12px] text-[#DF1C41]">{notificationError.smsEditor?.message}</span>}
                    </>
                    }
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
        </div>
    )
}