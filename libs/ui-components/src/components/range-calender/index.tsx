"use client";

import { Button } from "../ui/button";
import { Calendar } from "../ui/calender";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export function RangeCalender({
    calendarOpen,
    handleCalenderOpen,
    cancelDateRange,
    handleDateChange,
    applyDateRange,
    date,
    className,
    emptyPlaceholder = 'Select Date Range',
    isClearable = false,
}: {
    calendarOpen: any;
    handleCalenderOpen: any;
    cancelDateRange: any;
    handleDateChange: any;
    applyDateRange: any;
    date: any;
    className?: string;
    emptyPlaceholder?: string;
    isClearable?: boolean;
}) {

  return (
    <Popover open={calendarOpen} onOpenChange={handleCalenderOpen}>
        <PopoverTrigger asChild>
            <div className={cn('mt-1 w-full flex items-center gap-2 border border-[#E2E4E9] rounded-[10px] px-3 py-2 h-[40px] data-[state=open]:border-[#4D4DFF] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33]', className)}>
                <CalendarIcon className="mr-2 h-4 w-4" color="#868C98" />
                <div
                    className={cn(
                        "w-full text-left font-normal flex items-center text-sm",
                        !date && "text-muted-foreground"
                    )}
                >
                    <span className={`text-[12px] ${date?.from ? '' : 'text-[#868C98]'}`}>{date?.from ? format(date?.from, "d/MM/yyyy") : emptyPlaceholder}</span>
                    {date?.from && date?.to && <span className="mx-2 text-[12px]">to</span>}
                    <span className="text-[12px]">{date?.to ? format(date?.to, "d/MM/yyyy") : ''}</span>
                    {isClearable && date?.from && date?.to && <span onClick={(e) => { e.stopPropagation(); cancelDateRange()}}><X className="ml-6 h-4 w-4 cursor-pointer" strokeWidth={2} /></span>}
                </div>
            </div>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
                <div className="left-0 z-50 flex rounded-[10px] border border-[#E2E4E9] bg-white">
                    <div className="flex flex-col overflow-hidden bg-background rounded-[10px]">
                        <Calendar
                            captionLayout="dropdown"
                            mode="range"
                            numberOfMonths={1}
                            className="border-[#E2E4E9]"
                            onSelect={(value) => handleDateChange(value, "date")}
                            onMonthChange={(value) => handleDateChange(value, "month")}
                            selected={date}
                            month={date?.month || new Date()}
                        />
                        <div className="w-full flex gap-2 border-t border-[#E2E4E9] p-2">
                            <Button
                                variant="secondaryoutline"
                                className="w-full"
                                onClick={() => cancelDateRange()}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                className="w-full"
                                onClick={() => applyDateRange()}
                            >
                                Apply
                            </Button>
                        </div>
                    </div>
                </div>
            </PopoverContent>
    </Popover>
  );
};