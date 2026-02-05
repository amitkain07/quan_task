"use client";

import { Check, ChevronDown, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "../ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { cn } from "@/lib/utils";

export function MultiSelect({
  selectList,
  searchPlaceholder = "Search...",
  showSearch = true,
  listPlaceholder = "Select...",
  emptyOptionsMessage = "No options found.",
  selectedValues = [],
  updatedSelectedValues,
  className = "",
  countLabel,
}: {
  selectList: any;
  searchPlaceholder?: string;
  showSearch?: boolean;
  listPlaceholder: string;
  emptyOptionsMessage?: string;
  selectedValues?: string[];
  updatedSelectedValues: (values: string[]) => void;
  className?: string;
  /** When provided and multiple items selected, show count (e.g. "2 proposals") instead of individual names */
  countLabel?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger asChild>
        <div
          aria-expanded={open}
          className={cn(
            "w-full justify-between items-center flex border border-[#E2E4E9] rounded-[10px] px-3 py-2 data-[state=open]:border-[#4D4DFF] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33]",
            className
          )}
          role="combobox"
        >
          <div className="flex flex-wrap gap-1 w-full h-max">
            {selectedValues.length > 0 ? (
              countLabel && selectedValues.length > 1 ? (
                <Badge className="mr-1" variant="secondary">
                  {selectedValues.length} {countLabel}
                  <div
                    className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      updatedSelectedValues([]);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        updatedSelectedValues([]);
                      }
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <X className="size-3 text-muted-foreground hover:text-foreground" />
                  </div>
                </Badge>
              ) : (
                selectedValues.map((value) => (
                  <Badge className="mr-1" key={value} variant="secondary">
                    {selectList.find((tag: any) => tag.value === value)?.label}
                    <div
                      className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        updatedSelectedValues(
                          selectedValues.filter((v) => v !== value)
                        );
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          updatedSelectedValues(
                            selectedValues.filter((v) => v !== value)
                          );
                        }
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      <X className="size-3 text-muted-foreground hover:text-foreground" />
                    </div>
                  </Badge>
                ))
              )
            ) : (
              <span className="text-muted-foreground text-[13px]">
                {listPlaceholder}
              </span>
            )}
          </div>
          <ChevronDown className="ml-2 size-4 shrink-0 opacity-50" />
        </div>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-[--radix-popover-trigger-width]">
        <Command>
          {showSearch && <CommandInput placeholder={searchPlaceholder} />}
          <CommandList>
            <CommandEmpty>{emptyOptionsMessage}</CommandEmpty>
            <CommandGroup>
              {selectList.map((tag: any) => (
                <CommandItem
                  key={tag.value}
                  onSelect={(currentValue) => {
                    updatedSelectedValues(
                      selectedValues.includes(currentValue)
                        ? selectedValues.filter((v) => v !== currentValue)
                        : [...selectedValues, currentValue]
                    );
                  }}
                  value={tag.value}
                >
                  <Check
                    className={cn(
                      "mr-2 size-4",
                      selectedValues.includes(tag.value)
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  {tag.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
