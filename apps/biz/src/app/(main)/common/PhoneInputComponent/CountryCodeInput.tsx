import { FC, useState } from 'react';
import { CountryConfig, countryList } from './CountryList';
import { useCountryFilter } from './useCountryFilter';
import { useCountrySelect } from './useCountrySelect';
import { Check, ChevronDown } from 'lucide-react';
import { cn, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, Popover, PopoverContent, PopoverTrigger } from '@spmfrontend/ui-components';

export type Props = {
    value: CountryConfig['code'];
    onChange: (value?: CountryConfig['code']) => void;
    searchPlaceholder?: string;
    emptyOptionsMessage?: any
};

export const CountryCodeInput: FC<Props> = ({
    value,
    onChange,
    searchPlaceholder = 'Search...',
    emptyOptionsMessage = 'No options found.'
}) => {

    const [open, setOpen] = useState(false);
    const { filter, setFilter, filteredList } = useCountryFilter(countryList);
    const { selectedFlag, handleSelect, selected } = useCountrySelect({
        onChange,
        countryList,
        value,
    });

    return (
        <Popover onOpenChange={setOpen} open={open}>
            <PopoverTrigger asChild>
                <button
                    aria-expanded={open}
                    className={cn('flex border items-center px-3 justify-between h-[40px] rounded-s-[10px]', open ? 'outline-none border border-[#4D4DFF] shadow-[0px_0px_0px_4px_#4D4DFF33]' : 'border-[#E4E5E7]')}
                    role="combobox"
                >
                    <div className="flex items-center gap-2">
                        {selectedFlag && <span>{selectedFlag}</span>}
                        <span className={`truncate text-[12px] ${selected ? '' : 'text-[#868C98]'}`}>{selected}</span>
                    </div>
                    <ChevronDown className="ml-2 size-4 shrink-0 opacity-50" />
                </button>
            </PopoverTrigger>
            <PopoverContent onWheel={(e) => e.stopPropagation()} align="start" className="w-fit p-0">
                <Command>
                    <CommandInput placeholder={searchPlaceholder} value={filter} onValueChange={setFilter} />
                    <CommandList>
                        <CommandEmpty>{emptyOptionsMessage}</CommandEmpty>
                        <CommandGroup>
                            {filteredList?.map((option: any, index: any) => (
                                <CommandItem
                                    key={index}
                                    onSelect={() => {
                                        handleSelect(option.code);
                                        onChange(option);
                                        setOpen(false);
                                        setFilter("");
                                    }}
                                    className="py-2"
                                >
                                    <div className="flex items-center justify-between gap-2 w-full">
                                        <div className="rounded-full overflow-hidden flex items-center gap-2">
                                            <span>{option.flag}</span>
                                            <span className="text-sm">{option.code}</span>
                                            <span className='text-sm'>{option.name}</span>
                                        </div>
                                        <Check
                                            className={cn(
                                                "ml-auto h-4 w-4",
                                                (value === option.code ) ? "opacity-100" : "opacity-0"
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