"use client";

import {
    Button,
    Checkbox,
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    Input,
    Label,
    LabelInput,
    SearchableSelect,
    Textarea
} from "@spmfrontend/ui-components";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { PhoneNumberCodeInput } from "../PhoneInputComponent";

const monthNames = [
    { label: "January", value: "1" },
    { label: "February", value: "2" },
    { label: "March", value: "3" },
    { label: "April", value: "4" },
    { label: "May", value: "5" },
    { label: "June", value: "6" },
    { label: "July", value: "7" },
    { label: "August", value: "8" },
    { label: "September", value: "9" },
    { label: "October", value: "10" },
    { label: "November", value: "11" },
    { label: "December", value: "12" },
]

const AddClientDrawer = ({
    clientData,
    open,
    setOpen,
    clientCurrentTab,
    showClientMoreDetails,
    setShowClientMoreDetails,
    handleClientTabChange,
    handleClintDataChange,
    clientContactList,
    handleCodeChange,
    handleComCodeChange,
    handlePhoneChange,
    handleComPhoneChange,
    handleContactChange,
    handleAddNewContact,
    handleConMoreDetToggle,
    removeContact,
    countryOptions,
    handlePostalAddress,
    cancelAddClient,
    saveClient
}: {
    clientData: any;
    open: boolean;
    setOpen: any;
    clientCurrentTab: 'details' | 'company';
    showClientMoreDetails: any;
    setShowClientMoreDetails: any;
    handleClientTabChange: any;
    handleClintDataChange: any;
    clientContactList: any;
    handleCodeChange: any;
    handleComCodeChange: any;
    handlePhoneChange: any;
    handleComPhoneChange: any;
    handleContactChange: any;
    handleAddNewContact: any;
    handleConMoreDetToggle: any;
    removeContact: any;
    countryOptions: any;
    handlePostalAddress: any;
    cancelAddClient: any;
    saveClient: any;
}) => {

    const monthDays = Array.from({ length: 31 }, (_, index) => {
        return {
            label: (index + 1).toString(),
            value: (index + 1).toString(),
        };
    });

    return (
        <Drawer direction="right" open={open} onOpenChange={setOpen}>
            <DrawerContent>
                <div className="relative bg-[#F6F8FA] h-full rounded-[10px]">
                    <DrawerHeader className="p-0 bg-white rounded-t-[10px]">
                        <DrawerTitle>
                            <div className="px-4 py-3 flex justify-between items-center border-b border-[#E2E4E9]">
                                <span>Add Client</span>
                                <div className="flex gap-2 items-center">
                                    <Button
                                        variant="secondaryoutline"
                                        onClick={cancelAddClient}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="primary"
                                        onClick={saveClient}
                                    >
                                        Save
                                    </Button>
                                </div>
                            </div>
                        </DrawerTitle>
                    </DrawerHeader>
                    <div className="p-4 bg-[#F6F8FA] h-[87vh] overflow-auto">
                        <div className="flex items-center gap-6 border-b border-[#E2E4E9]">
                            <span onClick={() => handleClientTabChange('details')} className={`border-b-2 py-2 cursor-pointer ${clientCurrentTab === 'details' ? 'border-[#375DFB]' : 'border-transparent text-[#525866]'}`}>Details</span>
                            <span onClick={() => handleClientTabChange('company')} className={`border-b-2 py-2 cursor-pointer ${clientCurrentTab === 'company' ? 'border-[#375DFB]' : 'border-transparent text-[#525866]'}`}>Company</span>
                        </div>

                        {clientCurrentTab === 'details' && (
                            <>
                                <div className="mt-4 p-4 bg-white border border-[#E2E4E9] rounded-[10px]">
                                    <h1 className="font-semibold border-b border-[#E2E4E9] pb-4 pt-1 text-[15px] mb-3">Client Details</h1>
                                    <LabelInput
                                        onChange={(e) => handleClintDataChange('client_name', e.target.value)}
                                        value={clientData?.client_name}
                                        id="client_name"
                                        placeholder="Enter client name"
                                        inputLabel="Client Name"
                                        inputClassName="w-full"
                                        fieldClassName=""
                                        labelClassName="text-[13px]"
                                    />
                                    <div className="flex w-full justify-end mt-5 cursor-pointer">
                                        <span onClick={() => setShowClientMoreDetails(!showClientMoreDetails)} className="flex gap-2 items-center text-[#375DFB]">More Details <ChevronDown className={`transition-all duration-200 ${showClientMoreDetails ? 'rotate-180' : ''}`} size={16} /></span>
                                    </div>
                                    <div className={`transition-all px-2 duration-200 ease-in-out overflow-hidden ${showClientMoreDetails ? 'h-[62vh]' : 'h-0'}`}>
                                        <hr className="w-full my-3 border-[#EBEEF4]" />
                                        <div className="flex items-center gap-2 w-full justify-between">
                                            <div className="flex flex-col gap-1 w-full">
                                                <Label className="text-[14px]">Partner</Label>
                                                <SearchableSelect
                                                    options={[]}
                                                    value={''}
                                                    onValueChange={() => { }}
                                                    placeholder="Select user"
                                                    selectClassName={`w-full`}
                                                    showAsDropdown={true}
                                                    emptyOptionsMessage="No Users Found"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-1 w-full">
                                                <Label className="text-[14px]">Manager</Label>
                                                <SearchableSelect
                                                    options={[]}
                                                    value={''}
                                                    onValueChange={() => { }}
                                                    placeholder="Select user"
                                                    selectClassName={`w-full`}
                                                    showAsDropdown={true}
                                                    emptyOptionsMessage="No Users Found"
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-4 flex flex-col">
                                            <Label className="text-[14px] mb-1">Financial year end</Label>
                                            <span className="text-[#525866] text-sm font-[300]">Annual fiscal or reporting period end date</span>
                                            <div className="flex gap-2 mt-2">
                                                <SearchableSelect
                                                    options={monthDays}
                                                    value={clientData?.fy_end_day}
                                                    onValueChange={(e) => handleClintDataChange('fy_end_day', e)}
                                                    placeholder="Select Day"
                                                    selectClassName={`w-25`}
                                                    showAsDropdown={true}
                                                />

                                                <SearchableSelect
                                                    options={monthNames}
                                                    value={clientData?.fy_end_month}
                                                    onValueChange={(e) => handleClintDataChange('fy_end_month', e)}
                                                    placeholder="Select Month"
                                                    selectClassName={`w-[50%]`}
                                                    showAsDropdown={true}
                                                    showSearch={true}
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-4 flex flex-col gap-1">
                                            <Label className="text-[14px]">Group <span className="text-[#525866] font-[400]">(Optional)</span></Label>
                                            <SearchableSelect
                                                options={[]}
                                                value={''}
                                                onValueChange={() => { }}
                                                placeholder="Select group"
                                                selectClassName={`w-full`}
                                                showAsDropdown={true}
                                                emptyOptionsMessage="No Groups Found"
                                            />
                                        </div>

                                        <div className="mt-4 flex flex-col gap-1">
                                            <Label className="text-[14px]">Tags</Label>
                                            <SearchableSelect
                                                options={[]}
                                                value={''}
                                                onValueChange={() => { }}
                                                placeholder="Select tags"
                                                selectClassName={`w-full`}
                                                showAsDropdown={true}
                                                emptyOptionsMessage="No Tags Found"
                                            />
                                        </div>

                                        <div className="mt-4">
                                            <Label className="text-[14px]">Notes</Label>
                                            <Textarea
                                                placeholder="Enter notes"
                                                className="mt-1"
                                                rows={3}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 flex flex-col gap-4">
                                    {clientContactList?.map((contact: any, index: number) => (
                                        <div className="bg-white border border-[#E2E4E9] rounded-[10px] p-4" key={index}>    
                                            <div className="flex items-center justify-between w-full border-b border-[#E2E4E9] pb-4 pt-1">
                                                <div className="flex gap-2 items-center">
                                                    <h1 className="font-semibold text-[15px]">Contacts</h1>
                                                    {contact?.is_primary && <span className="bg-[#EFFEFA] text-[#287F6E] border border-[#C6EDE5] rounded-[99px] px-3 py-1 text-[12px]">Primary Contact</span>}
                                                </div>
                                                {clientContactList?.length > 1 && <span onClick={() => removeContact(index)} className={`text-[#DF1C41] flex items-center gap-1 cursor-pointer`}><Minus size={16} /> Remove</span>}
                                            </div>

                                            <div className="mt-4">
                                                <LabelInput
                                                    onChange={(e) => handleContactChange(e.target.value, 'contact_name', index)}
                                                    value={contact.contact_name}
                                                    id="contact_name"
                                                    placeholder="Enter contact name"
                                                    inputLabel="Contact Name"
                                                    inputClassName="w-full"
                                                    fieldClassName=""
                                                    labelClassName="text-[13px]"
                                                />
                                            </div>

                                            <div className="mt-4">
                                                <LabelInput
                                                    onChange={(e) => handleContactChange(e.target.value, 'contact_email', index)}
                                                    value={contact.contact_email}
                                                    id="contact_email"
                                                    placeholder="eg., john.doe@example.com"
                                                    inputLabel="Contact Email"
                                                    inputClassName="w-full"
                                                    fieldClassName=""
                                                    labelClassName="text-[13px]"
                                                />
                                            </div>

                                            <div className="flex w-full justify-end mt-5 cursor-pointer">
                                                <span onClick={() => handleConMoreDetToggle(index)} className="flex gap-2 items-center text-[#375DFB]">More Details <ChevronDown className={`transition-all duration-200 ${contact?.is_expended ? 'rotate-180' : ''}`} size={16} /></span>
                                            </div>
                                            <div className={`transition-all px-2 duration-200 overflow-hidden ${contact?.is_expended ? 'h-[26vh]' : 'h-0'}`}>
                                                <hr className="w-full my-3 border-[#EBEEF4]" />

                                                <div className="w-full flex items-center gap-2">
                                                    <div className="w-full">
                                                        <LabelInput
                                                            onChange={(e) => handleContactChange(e.target.value, 'salutation', index)}
                                                            value={contact.salutation}
                                                            id="salutation"
                                                            placeholder="Enter salutation"
                                                            inputLabel="Salutation"
                                                            inputClassName="w-full"
                                                            fieldClassName=""
                                                            labelClassName="text-[13px]"
                                                        />
                                                    </div>
                                                    <div className="w-full">
                                                        <PhoneNumberCodeInput
                                                            id="contact_phone"
                                                            label="Phone Number"
                                                            countryCode={contact.phone_code}
                                                            handleCodeChange={handleCodeChange}
                                                            phoneNumber={contact.phone}
                                                            handlePhoneChange={handlePhoneChange}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="mt-4">
                                                    <Label className="text-[14px]">Addressee</Label>
                                                    <Textarea
                                                        placeholder="Enter addressee"
                                                        className="mt-1"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div>
                                    <Button
                                        variant="secondaryoutline"
                                        className="flex items-center gap-2 bg-white hover:bg-white mt-4"
                                        onClick={handleAddNewContact}
                                    >
                                        <Plus size={16} />
                                        Add Contact
                                    </Button>
                                </div>
                            </>
                        )}

                        {clientCurrentTab === 'company' && (
                            <>
                                <div className="mt-4 p-4 bg-white border border-[#E2E4E9] rounded-[10px]">
                                    <h1 className="font-semibold border-b border-[#E2E4E9] pb-4 pt-1 text-[15px] mb-3">Company Information</h1>
                                    <div className="flex items-center gap-2 w-full">
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('business_structure', e.target.value)}
                                                value={''}
                                                id="business_structure"
                                                placeholder="eg., Sole Trader"
                                                inputLabel="Business Structure"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('gst_registered', e.target.value)}
                                                value={''}
                                                id="gst_registered"
                                                placeholder="Enter GST"
                                                inputLabel="GST Registered"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 w-full mt-3">
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('tax_number', e.target.value)}
                                                value={''}
                                                id="tax_number"
                                                placeholder="eg., 123 456 789"
                                                inputLabel="Tax number"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('company_number', e.target.value)}
                                                value={''}
                                                id="company_number"
                                                placeholder="Enter company number"
                                                inputLabel="Company  number"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                    </div>

                                    <div className="w-full flex items-center gap-2 mt-3">
                                        <div className="w-full">
                                            <PhoneNumberCodeInput
                                                id="contact_company_phone"
                                                label={'Phone Number'}
                                                countryCode={clientData?.company_info?.phone_code}
                                                handleCodeChange={handleComCodeChange}
                                                phoneNumber={clientData?.company_info?.phone}
                                                handlePhoneChange={handleComPhoneChange}
                                            />
                                        </div>
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={() => { }}
                                                value={''}
                                                id="fax"
                                                placeholder="Enter fax"
                                                inputLabel="Fax"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-3 w-full">
                                        <Label className="text-[13px] mb-2">Website</Label>
                                        <div className="w-full flex items-center gap-0">
                                            <Input
                                                readOnly
                                                value="https://"
                                                className="w-[15%] rounded-e-[0px] focus-visible:border-[#E2E4E9] focus-visible:shadow-none"
                                            />
                                            <Input
                                                onChange={() => { }}
                                                value={''}
                                                placeholder="www.example.com"
                                                className="w-full rounded-s-[0px]"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 p-4 bg-white border border-[#E2E4E9] rounded-[10px]">
                                    <h1 className="font-semibold border-b border-[#E2E4E9] pb-4 pt-1 text-[15px] mb-3">Client address</h1>

                                    <div className="flex flex-col w-full">
                                        <label className="text-[13px] font-medium mb-2">Select an option</label>
                                        <SearchableSelect
                                            options={countryOptions}
                                            value={clientData.country}
                                            onValueChange={(value) => handleClintDataChange('country', value)}
                                            placeholder="Select country"
                                            selectClassName={`w-full`}
                                            emptyOptionsMessage="No countries found."
                                            showSearch={true}
                                            showAsDropdown={true}
                                        />
                                    </div>

                                    <div className="mt-3 flex gap-2 w-full">
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('city', e.target.value)}
                                                value={''}
                                                id="city"
                                                placeholder="Enter city"
                                                inputLabel="City"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('state', e.target.value)}
                                                value={''}
                                                id="state"
                                                placeholder="Enter state"
                                                inputLabel="State"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('zip', e.target.value)}
                                                value={''}
                                                id="zip"
                                                placeholder="Enter postal code"
                                                inputLabel="ZIP / Post Code"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                    </div>

                                    <div className="my-3">
                                        <Label className="text-[13px]">Address</Label>
                                        <Textarea
                                            onChange={(e) => handleClintDataChange('address', e.target.value)}
                                            value={clientData.address}
                                            placeholder="Enter address"
                                            rows={4}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {clientData.is_postal_address && <div className="mt-4 p-4 bg-white border border-[#E2E4E9] rounded-[10px]">
                                    <div className="font-semibold border-b border-[#E2E4E9] pb-4 pt-1 text-[15px] mb-3 flex items-center justify-between">
                                        <h1 className="font-semibold text-[15px]">Postal address</h1>
                                        <span onClick={handlePostalAddress} className="cursor-pointer flex items-center gap-2 text-[#DF1C41]">
                                            <Minus size={16} />
                                            Remove
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 my-4">
                                        <Checkbox
                                            onCheckedChange={(e) => handleClintDataChange('same_as_client', e)}
                                            id="same_as_client"
                                            checked={clientData.same_as_client}
                                        />
                                        <Label className="cursor-pointer text-[13px] text-[#525866]" htmlFor="same_as_client">Same as client address</Label>
                                    </div>

                                    <div className="flex flex-col w-full">
                                        <label className="text-[13px] font-medium mb-2">Select an option</label>
                                        <SearchableSelect
                                            options={countryOptions}
                                            value={clientData.country}
                                            onValueChange={(value) => handleClintDataChange('postal_country', value)}
                                            placeholder="Select country"
                                            selectClassName={`w-full`}
                                            emptyOptionsMessage="No countries found."
                                            showSearch={true}
                                            showAsDropdown={true}
                                        />
                                    </div>

                                    <div className="mt-3 flex gap-2 w-full">
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('postal_city', e.target.value)}
                                                value={''}
                                                id="city"
                                                placeholder="Enter city"
                                                inputLabel="City"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('postal_state', e.target.value)}
                                                value={''}
                                                id="state"
                                                placeholder="Enter state"
                                                inputLabel="State"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                        <div className="w-full">
                                            <LabelInput
                                                onChange={(e) => handleClintDataChange('postal_zip', e.target.value)}
                                                value={''}
                                                id="zip"
                                                placeholder="Enter postal code"
                                                inputLabel="ZIP / Post Code"
                                                inputClassName="w-full"
                                                fieldClassName=""
                                                labelClassName="text-[13px]"
                                            />
                                        </div>
                                    </div>

                                    <div className="my-3">
                                        <Label className="text-[13px]">Address</Label>
                                        <Textarea
                                            onChange={(e) => handleClintDataChange('postal_address', e.target.value)}
                                            value={clientData.address}
                                            placeholder="Enter address"
                                            rows={4}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>}

                                {!clientData.is_postal_address && <div>
                                    <Button
                                        variant="secondaryoutline"
                                        className="flex items-center gap-2 bg-white hover:bg-white mt-3"
                                        onClick={handlePostalAddress}

                                    >
                                        <Plus size={16} />
                                        Postal address
                                    </Button>
                                </div>}
                            </>
                        )}
                    </div>
                </div>
            </DrawerContent>
        </Drawer>
    );
}

export default AddClientDrawer;