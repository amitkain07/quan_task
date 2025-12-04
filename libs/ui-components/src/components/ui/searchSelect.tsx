"use client";

import { Check, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "../ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../ui/popover";
import { cn } from "@/lib/utils";
import Flag from "react-country-flag";

const SearchableSelect = ({
    options,
    value,
    onValueChange,
    placeholder,
    selectClassName = '',
    emptyOptionsMessage = "No options found.",
}: {
    options: { value: string; label: string, flagCode: string }[];
    value?: string;
    onValueChange: (value: string) => void;
    placeholder?: string;
    selectClassName: any
    emptyOptionsMessage?: string;
}) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const selectedCountry = options.find((option) => option.value === value);
    const filteredCountries = options.filter((option) =>
        option.label.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Popover onOpenChange={setOpen} open={open}>
            <PopoverTrigger asChild>
                <Button
                    aria-expanded={open}
                    className={cn('justify-between h-[40px] rounded-[10px] focus-visible:border-[#0A0D14] focus-visible:outline-[#E4E5E7]', selectClassName)}
                    role="combobox"
                    variant="outline"
                >
                    <div className="flex items-center gap-2">
                        {selectedCountry && (
                            <Flag
                                countryCode={selectedCountry.flagCode}
                                svg
                                style={{ width: '20px', height: '15px' }}
                            />
                        )}
                        <span className={`truncate text-[12px] ${selectedCountry?.label ? '' : 'text-[#868C98]'}`}>{selectedCountry?.label || placeholder}</span>
                    </div>
                    <Search className="ml-2 size-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="p-0">
                <Command>
                    <CommandInput placeholder="Search..." value={search} onValueChange={setSearch} />
                    <CommandList>
                        <CommandEmpty>{emptyOptionsMessage}</CommandEmpty>
                        <CommandGroup>
                            {filteredCountries.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    onSelect={() => {
                                        onValueChange(option.value);
                                        setOpen(false);
                                        setSearch("");
                                    }}
                                    value={option.label?.toLowerCase()}
                                >
                                    <div className="flex items-center justify-between gap-2 w-full">
                                        <div className="rounded-full overflow-hidden">
                                            <Flag
                                                countryCode={option.flagCode}
                                                svg
                                                style={{ width: '20px', height: '20px', objectFit: 'cover' }}
                                            />
                                        </div>
                                        <span>{option.label}</span>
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
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};

export { SearchableSelect };