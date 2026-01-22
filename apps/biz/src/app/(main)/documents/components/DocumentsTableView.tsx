"use client";

import React from "react";
import { DataTablePagination } from "@spmfrontend/ui-components";
import {  ChevronUp, ChevronDown} from "lucide-react";

interface Pagination {
  page: number;
  limit: number;
  totalPage: number;
}

interface ListTableProps<T> {
  columns: string[];
  data: T[];
  renderRow: (item: T) => React.ReactNode;
  pagination: Pagination;
  onPageChange: (page: number) => void;

  sortDirection?: "asc" | "desc";
  onSortChange?: (dir: "asc" | "desc") => void;
}

export default function DocumentsTableView<T>({
  columns,
  data,
  renderRow,
  pagination,
  onPageChange,
  sortDirection,
  onSortChange,
}: ListTableProps<T>) {
  const SORTABLE_COLUMN = "Uploaded Date & Time";

  const totalColumns = columns.length 


  const handleSortClick = () => {
    if (!onSortChange) return;

    const next = sortDirection === "asc" ? "desc" : "asc";

    onSortChange(next);
  };

  return (
    <div className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-[#FAFAFA] border-b border-[#E5E5E5]">
          <tr>
            {columns.map((col) => {
              const isSortable = col === SORTABLE_COLUMN;

              return (
                <th
                  key={col}
                  className="px-4 py-3 text-left font-medium text-[12px] text-[#737373]"
                >
                  <div
                    className={`flex items-center gap-1 ${
                      isSortable && onSortChange
                        ? "cursor-pointer select-none"
                        : ""
                    }`}
                    onClick={isSortable ? handleSortClick : undefined}
                  >
                    <span>{col}</span>

                    {isSortable && (
                      <span className="flex flex-col ">
                        <ChevronUp
                          size={12}
                          className={ `cursor-pointer
                            ${sortDirection === "asc"
                              ? "text-[#0A0D14]"
                              : "text-[#C4C4C4]"}
                         ` }
                        />
                        <ChevronDown
                          size={12}
                          className={` cursor-pointer
                            ${sortDirection === "desc"
                              ? "text-[#0A0D14]"
                              : "text-[#C4C4C4]"}
                          `}
                        />
                      </span>
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={totalColumns}
                className="py-10 text-center text-[#8A8F98]"
              >
                No records found
              </td>
            </tr>
          ) : (
            data.map(renderRow)
          )}
        </tbody>
      </table>

      <DataTablePagination
        page={pagination.page || 1}
        totalPages={pagination.totalPage || 1}
        onChange={onPageChange}
      />
    </div>
  );
}
