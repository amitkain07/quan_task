"use client";

import { Check, ChevronDown, Plus, Search } from "lucide-react";
import { useState } from "react";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@spmfrontend/ui-components";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@spmfrontend/ui-components";
import { cn } from "@/lib/utils";
import { Button } from "@spmfrontend/ui-components";

const ClientSearchSelect = ({
    internalClientOptions,
    xeroClientOptions,
    hubspotClientOptions,
    value,
    onValueChange,
    onXeroValueChange,
    onHubspotValueChange,
    placeholder,
    selectClassName = '',
    showAsDropdown = false,
    emptyOptionsMessage = "No options found.",
    searchPlaceholder = "Search...",
    showFooter = false,
    showSearch = false,
    handleAddClientDrawer,
    handlePlatformModal
}: {
    internalClientOptions: { value: string; label: string }[];
    xeroClientOptions: { value: string; label: string }[];
    hubspotClientOptions: { value: string; label: string }[];
    value?: string;
    onValueChange: (value: string) => void;
    onXeroValueChange: (value: string) => void;
    onHubspotValueChange: (value: string) => void;
    placeholder?: string;
    selectClassName: any
    showAsDropdown?: boolean
    emptyOptionsMessage?: string;
    searchPlaceholder?: string;
    showFooter?: boolean;
    showSearch?: boolean;
    handleAddClientDrawer: any;
    handlePlatformModal: any;
}) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const options = [
        ...xeroClientOptions,
        ...hubspotClientOptions,
        ...internalClientOptions
    ];
    const selectedOptions = options.find((option) => option.value === value);
    const filteredXeroOptions = xeroClientOptions.filter((option) =>
        option.label.toLowerCase().includes(search.toLowerCase())
    );
    const filteredHubspotOptions = hubspotClientOptions.filter((option) =>
        option.label.toLowerCase().includes(search.toLowerCase())
    );

    const filteredInitialOptions = internalClientOptions.filter((option) =>
        option.label.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Popover onOpenChange={setOpen} open={open}>
            <PopoverTrigger asChild>
                <button
                    aria-expanded={open}
                    className={cn('flex border items-center px-3 justify-between h-[40px] rounded-[10px]', open ? 'outline-none border border-[#4D4DFF] shadow-[0px_0px_0px_4px_#4D4DFF33]' : 'border-[#E4E5E7]', selectClassName)}
                    role="combobox"
                >
                    <div className="flex items-center gap-2">
                        <span className={`truncate text-[12px] ${selectedOptions?.label ? '' : 'text-[#868C98]'}`}>{selectedOptions?.label || placeholder}</span>
                    </div>
                    {showAsDropdown ? <ChevronDown className="ml-2 size-4 shrink-0 opacity-50" /> : <Search className="ml-2 size-4 shrink-0 opacity-50" />}
                </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-[--radix-popover-trigger-width] p-0">
                <Command>
                    {showSearch &&<CommandInput placeholder={searchPlaceholder} value={search} onValueChange={setSearch} />}
                    <CommandList>
                        <CommandEmpty>{emptyOptionsMessage}</CommandEmpty>
                        <CommandGroup>
                            {filteredInitialOptions?.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    onSelect={() => {
                                        onValueChange(option.value);
                                        setOpen(false);
                                        setSearch("");
                                    }}
                                    value={option.label?.toLowerCase()}
                                    className="py-2"
                                >
                                    <div className="flex items-center justify-between gap-2 w-full">
                                        <span className="text-sm">{option.label}</span>
                                        <Check
                                            className={cn(
                                                "ml-auto h-4 w-4",
                                                value === option.value ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        <CommandGroup>
                            {filteredXeroOptions.length > 0 && <div className="text-[12px] text-[#999999] mx-3 mb-2">XERO CONTACTS</div>}
                            {filteredXeroOptions.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    onSelect={() => {
                                        onXeroValueChange(option.value);
                                        setOpen(false);
                                        setSearch("");
                                    }}
                                    value={option.label?.toLowerCase()}
                                    className="py-2"
                                >
                                    <div className="flex items-center justify-between gap-2 w-full">
                                        <span className="text-sm">{option.label}</span>
                                        <img
                                            src="/assets/login/xero.svg"
                                            alt="Xero logo"
                                            className="w-5"
                                        />
                                        {/* <Check
                                            className={cn(
                                                "ml-auto h-4 w-4",
                                                value === option.value ? "opacity-100" : "opacity-0"
                                            )}
                                        /> */}
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        <CommandGroup>
                            {filteredHubspotOptions.length > 0 && <div className="text-[12px] text-[#999999] mx-3 mb-2">HUBSPOT CONTACTS</div>}
                            {filteredHubspotOptions.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    onSelect={() => {
                                        onHubspotValueChange(option.value);
                                        setOpen(false);
                                        setSearch("");
                                    }}
                                    value={option.label?.toLowerCase()}
                                    className="py-2"
                                >
                                    <div className="flex items-center justify-between gap-2 w-full">
                                        <span className="text-sm">{option.label}</span>
                                        <img
                                            src="/assets/login/hubspot.png"
                                            alt="Hubspot logo"
                                            className="w-5"
                                        />
                                        {/* <Check
                                            className={cn(
                                                "ml-auto h-4 w-4",
                                                value === option.value ? "opacity-100" : "opacity-0"
                                            )}
                                        /> */}
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        {showFooter && <>
                            <CommandSeparator key={`command-separator`} />
                            <CommandGroup className="p-3">
                                <Button
                                    variant="secondaryoutline"
                                    className="w-full flex items-center gap-1 text-sm"
                                    onClick={() => {
                                        handleAddClientDrawer()
                                        setOpen(false);
                                    }}
                                >
                                    <Plus className="h-4 w-4" />
                                    Add Client
                                </Button>
                                <Button
                                    variant="secondaryoutline"
                                    className="w-full flex items-center gap-3 mt-2 h-[60px] group"
                                    onClick={handlePlatformModal}
                                >
                                    <div className="flex flex-col gap-1">
                                        <span className="font-[400] text-sm">Sync with third party apps</span>
                                        <span className="text-[11px] text-[#525866] font-[350] group-hover:text-[#2d4ed7]">Access from Xero or Hubspot</span>
                                    </div>
                                </Button>
                            </CommandGroup>
                        </>}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};

export { ClientSearchSelect };