import { FC, useState } from 'react';
import { currencyCodes } from './CurrencyList';
import { useCurrencySelect } from './useCurrencySelect';
import { Check, ChevronDown } from 'lucide-react';
import {
    Popover,
    PopoverTrigger,
    PopoverContent,
    Command,
    CommandList,
    CommandItem,
    CommandInput,
    CommandEmpty,
    cn,
} from '@spmfrontend/ui-components';
import { useCurrencyFilter } from './useCurrencyFilter';

type Props = {
    value: string;
    onChange: (value: string) => void;
    searchPlaceholder?: string
    emptyOptionsMessage?: any
};

export const CurrencySelectInput: FC<Props> = ({ 
    value, 
    onChange,
    searchPlaceholder = 'Search...',
    emptyOptionsMessage = 'No options found.' 
}) => {
    const [open, setOpen] = useState(false);
    const { filter, setFilter, filteredList } = useCurrencyFilter(currencyCodes);

    const { handleSelect } = useCurrencySelect({
        value,
        onChange,
        currencyCodes,
    });

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button className="flex items-center gap-2 border border-[#E2E4E9] px-3 h-[40px] rounded-r-[10px]">
                    <span className='text-[13px]'>{value || 'Select'}</span>
                    <ChevronDown size={16} />
                </button>
            </PopoverTrigger>

            <PopoverContent className="w-[200px] p-0">
                <Command>
                    <CommandInput placeholder= {searchPlaceholder} value={filter} onValueChange={setFilter} />
                    <CommandList>
                        <CommandEmpty>{emptyOptionsMessage}</CommandEmpty>
                        {filteredList.map((code) => (
                            <CommandItem
                                key={code}
                                value={code}
                                onSelect={(currentValue) => {
                                    handleSelect(currentValue);
                                    setOpen(false);
                                }}
                            >
                                <Check
                                    className={cn('mr-2 h-4 w-4', value === code ? 'opacity-100' : 'opacity-0')}
                                />
                                {code}
                            </CommandItem>
                        ))}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};