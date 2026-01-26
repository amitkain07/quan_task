"use client";

import { Button } from "../ui/button";
import { Calendar } from "../ui/calender";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export function RangeCalender({
    calendarOpen,
    handleCalenderOpen,
    cancelDateRange,
    handleDateChange,
    applyDateRange,
    date
}: {
    calendarOpen: any;
    handleCalenderOpen: any;
    cancelDateRange: any;
    handleDateChange: any;
    applyDateRange: any;
    date: any;
}) {

  return (
    <Popover open={calendarOpen} onOpenChange={handleCalenderOpen}>
        <PopoverTrigger asChild>
            <div className="mt-1 w-full flex items-center gap-2 border border-[#E2E4E9] rounded-[10px] px-3 py-2 h-[40px] data-[state=open]:border-[#4D4DFF] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33]">
                <CalendarIcon className="mr-2 h-4 w-4" />
                <div
                    className={cn(
                        "w-full justify-around text-left font-normal flex items-center text-sm",
                        !date && "text-muted-foreground"
                    )}
                >
                    {date?.from ? format(date?.from, "d/MM/yyyy") : <span>d/mm/yyyy</span>}
                    <span className="mx-2">to</span>
                    {date?.to ? format(date?.to, "d/MM/yyyy") : <span>d/mm/yyyy</span>}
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