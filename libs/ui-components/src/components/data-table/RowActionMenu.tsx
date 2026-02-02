"use client";
import React from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";

export type RowActionItem = {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "danger";
  separatorBefore?: boolean;
  visible?: boolean;
};

export function RowActionMenu({
  trigger,
  actions,
}: {
  trigger: React.ReactNode;
  actions: RowActionItem[];
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {trigger}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-44 rounded-xl p-2 shadow-lg border-[#E2E4E9]"
      >
        {actions?.filter((action) => action.visible)?.map((action, index) => (
          <React.Fragment key={index}>
            {action.separatorBefore && <DropdownMenuSeparator />}

            <DropdownMenuItem
              onClick={action.onClick}
              className={`gap-3 cursor-pointer ${
                action.variant === "danger"
                  ? "text-red-600 focus:text-red-600"
                  : ""
              }`}
            >
              {action.icon && <span className="w-5">{action.icon}</span>}
              {action.label}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
