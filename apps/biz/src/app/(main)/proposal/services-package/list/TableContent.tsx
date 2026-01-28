"use client";

import React from "react";
import { Checkbox } from "@radix-ui/react-checkbox";
import { DataTablePagination } from "@spmfrontend/ui-components";

interface DataTableProps<T> {
  columns: string[];
  data: T[];
  renderRow: (item: T) => React.ReactNode;
  enablePagination?: boolean;
  draggable?: boolean;
  pagination: { page: number; limit: number; totalPage: number };
  onPageChange: (page: number) => void;
  checkBox?: boolean;
  headerContent?: React.ReactNode; // Pass the Title + Badge here
  footerContent?: React.ReactNode; // Pass the Total bar here
  containerClass?: string; // Pass the container class here
  headClass?: string; // Pass the row class here
  headCellClass?: (col: string) => string; // Pass the header cell class here
  footerContainerClass?: string; // Pass the footer container class here
  headerContainerClass?: string; // Pass the header container class here
}

export function TableContent<T>({
  columns,
  data,
  renderRow,
  pagination,
  draggable,
  onPageChange,
  checkBox = false,
  enablePagination = true,
  headerContent,
  footerContent,
  containerClass,
  footerContainerClass,
  headerContainerClass,
  headClass,
  headCellClass,
}: DataTableProps<T>) {
  const totalCols = columns.length + (checkBox ? 1 : 0) + 1; // +1 for Action column

  return (
    <div className={containerClass}>
      {/* Header Section */}
      {headerContent && (
        <div className={headerContainerClass}>{headerContent}</div>
      )}
      <div className="bg-white border border-[#E5E5E5] shadow-md overflow-hidden w-full rounded-b-md">
      <table className="w-full text-sm  ">
        <thead className="bg-[#FAFAFA]  border-b  border-[#E5E5E5]">
          <tr>
            {checkBox && (
              <th className="px-5 py-3 w-10">
                <Checkbox />
              </th>
            )}
            {draggable && (
              <th
                key="drag"
                className={`${headClass ?? ""}`}
              >
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col}
                className={`${headClass ?? ""} ${headCellClass?.(col) ?? ""}`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={totalCols}
                className="text-center py-10 text-[#8A8F98]"
              >
                No records found
              </td>
            </tr>
          ) : (
            data.map(renderRow)
          )}
        </tbody>
      </table>
              {footerContent && (
          <div className={footerContainerClass}>
            {footerContent}
          </div>
        )}
      </div>

      {/* Pagination - Simplified to match Modal view */}
      {enablePagination && (
        <div className="border-t border-[#E5E5E5] px-2 py-2">
          <DataTablePagination
            page={pagination.page || 1}
            totalPages={pagination.totalPage || 1}
            onChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
