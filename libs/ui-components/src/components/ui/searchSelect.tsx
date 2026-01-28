"use client";

import { Check, ChevronDown, Plus, Search, X } from "lucide-react";
import { useState } from "react";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "../ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../ui/popover";
import { cn } from "../../lib/utils";
import Flag from "react-country-flag";
import { Button } from "./button";

const SearchableSelect = ({
    options,
    value,
    onValueChange,
    placeholder,
    selectClassName = '',
    showAsDropdown = false,
    emptyOptionsMessage = "No options found.",
    searchPlaceholder = "Search...",
    showFooter = false,
    showSearch = false,
    showAvatar = false,
    showAddOwnerFooter = false,
    showSyncFooter = true,
    onAddOwnerClick,
    isClearable = false
}: {
    options: any;
    value?: string;
    onValueChange: (value: string) => void;
    placeholder?: string;
    selectClassName: any
    showAsDropdown?: boolean
    emptyOptionsMessage?: string;
    searchPlaceholder?: string;
    showFooter?: boolean;
    showSearch?: boolean;
    showAvatar?: boolean;
    showAddOwnerFooter?: boolean;
    showSyncFooter?: boolean;
    onAddOwnerClick?: () => void;
    isClearable?: boolean;
}) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const selectedOptions = options.find((option: any) => option.value === value);
    const filteredOptions = options.filter((option: any) =>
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
                        {selectedOptions && showAvatar && (
                            <div className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center text-[12px] font-semibold text-[#375DFB] shrink-0">
                                {selectedOptions.label?.charAt(0)?.toUpperCase()}
                            </div>
                        )}

                        {selectedOptions && !showAvatar && selectedOptions.flagCode && (
                            <div className="rounded-full overflow-hidden shrink-0">
                                <Flag
                                    countryCode={selectedOptions.flagCode}
                                    svg
                                    style={{
                                        width: "20px",
                                        height: "20px",
                                        objectFit: "cover",
                                    }}
                                />
                            </div>
                        )}
                        <span className={`truncate text-[12px] ${selectedOptions?.label ? '' : 'text-[#868C98]'}`}>{selectedOptions?.label || placeholder}</span>
                    </div>
                    {isClearable && value ? (
                        <div
                            onClick={(e) => {
                                e.stopPropagation();
                                onValueChange("");
                            }}
                            className="ml-2 size-4 shrink-0 opacity-50"
                        >
                            <X className="size-4" />
                        </div>
                    ) :
                    showAsDropdown ? <ChevronDown className="ml-2 size-4 shrink-0 opacity-50" /> : <Search className="ml-2 size-4 shrink-0 opacity-50" />}
                </button>
            </PopoverTrigger>
            <PopoverContent onWheel={(e) => e.stopPropagation()} align="start" className="w-[--radix-popover-trigger-width] p-0">
                <Command>
                    {showSearch && <CommandInput placeholder={searchPlaceholder} value={search} onValueChange={setSearch} />}
                    <CommandList>
                        <CommandEmpty>{emptyOptionsMessage}</CommandEmpty>
                        <CommandGroup>
                            {filteredOptions.map((option: any, index: any) => (
                                <CommandItem
                                    key={index}
                                    onSelect={() => {
                                        onValueChange(option.value);
                                        setOpen(false);
                                        setSearch("");
                                    }}
                                    value={option.label?.toLowerCase()}
                                    className="py-2"
                                >
                                    <div className="flex items-center gap-2 w-full">
                                        <div className="shrink-0">
                                            {showAvatar ? (
                                                <div className="w-8 h-8 rounded-full bg-[#EEF2FF] flex items-center justify-center text-[12px] font-semibold text-[#375DFB] shrink-0">
                                                    {option.label?.charAt(0)?.toUpperCase()}
                                                </div>
                                            ) : (
                                                option.flagCode && (
                                                    <div className="rounded-full overflow-hidden shrink-0">
                                                        <Flag
                                                            countryCode={option.flagCode}
                                                            svg
                                                            style={{
                                                                width: "20px",
                                                                height: "20px",
                                                                objectFit: "cover",
                                                            }}
                                                        />
                                                    </div>
                                                )
                                            )}

                                        </div>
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
                        {showFooter && !showAddOwnerFooter && <>
                            <CommandSeparator key={`command-separator`} />
                            <CommandGroup className="p-3">
                                <Button
                                    variant="secondaryoutline"
                                    className="w-full flex items-center gap-1 text-sm"
                                >
                                    <Plus className="h-4 w-4" />
                                    Add Client
                                </Button>
                                {showSyncFooter && (
                                    <Button
                                        variant="secondaryoutline"
                                        className="w-full flex items-center gap-3 mt-2 h-[60px] group"
                                    >
                                        <div className="flex flex-col gap-1">
                                            <span className="font-[400] text-sm">Sync with third party apps</span>
                                            <span className="text-[11px] text-[#525866] font-[350] group-hover:text-[#2d4ed7]">Access from Xero or Hubspot</span>
                                        </div>
                                    </Button>
                                )}
                            </CommandGroup>
                        </>}
                        {showFooter && showAddOwnerFooter && (
                            <>
                                <CommandSeparator />
                                <CommandGroup className="p-3">
                                    <Button
                                        variant="secondaryoutline"
                                        className="w-full flex items-center gap-1 text-sm"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setOpen(false);
                                            onAddOwnerClick?.();
                                        }}
                                    >
                                        <Plus className="h-4 w-4" />
                                        Add Owner
                                    </Button>
                                </CommandGroup>
                            </>
                        )}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};

export { SearchableSelect };