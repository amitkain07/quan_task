"use client";

import { CalendarIcon } from "lucide-react";
import { Button } from "./button";
import { Calendar } from "./calender";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { ScrollArea } from "./scroll-area";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export const title = "Calendar with Natural Language";

export function CustomCalender({
    shortcuts,
    date,
    handleDateChange,
    handleApplySelectedDate,
    handleCancelSelectedDate,
    calendarOpen,
    setCalendarOpen,
    className
}: {
    shortcuts: any;
    date: any;
    handleDateChange: any;
    handleApplySelectedDate: any;
    handleCancelSelectedDate: any;
    calendarOpen: any;
    setCalendarOpen: any;
    className?: string;
}) {

    return (
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
                <div
                    className={cn(
                        "w-[280px] justify-start text-left font-normal flex items-center text-sm border border-[#E2E4E9] rounded-[10px] px-3 py-2 h-[40px] data-[state=open]:border-[#4D4DFF] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33]",
                        !date && "text-muted-foreground",
                        className
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "d/MM/yyyy") : <span>d/mm/yyyy</span>}
                </div>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
                <div className="left-0 z-50 flex rounded-[10px] border border-[#E2E4E9] bg-white">
                    <div className="w-[150px] border-r border-[#E2E4E9] overflow-hidden p-2">
                        <div className="inset-0 grid gap-4">
                            <ScrollArea className="h-full overflow-y-auto">
                                <div className="flex flex-col gap-2">
                                    {shortcuts.map((shortcut: any) => (
                                        <span
                                            key={shortcut.label}
                                            className="text-[12px] py-[5px] px-2 cursor-pointer hover:bg-[#F6F8FA] rounded-[8px]"
                                            onClick={() => handleDateChange(new Date(shortcut.date))}
                                        >
                                            {shortcut.label}
                                        </span>
                                    ))}
                                </div>
                            </ScrollArea>
                        </div>
                    </div>
                    <div className="flex flex-col overflow-hidden bg-background rounded-[10px]">
                        <Calendar
                            mode="single"
                            className="border-[#E2E4E9]"
                            onSelect={handleDateChange}
                            onMonthChange={handleDateChange}
                            selected={date}
                            month={date}
                        />
                        <div className="w-full flex gap-2 border-t border-[#E2E4E9] p-2">
                            <Button
                                variant="secondaryoutline"
                                className="w-full"
                                onClick={() => handleCancelSelectedDate()}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                className="w-full"
                                onClick={() => handleApplySelectedDate()}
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