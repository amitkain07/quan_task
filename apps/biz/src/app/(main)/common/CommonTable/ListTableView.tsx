"use client";

import React, { useState } from "react";
import { DataTablePagination, Checkbox } from "@spmfrontend/ui-components";
import { ChevronUp, ChevronDown, Minus } from "lucide-react";

interface Pagination {
  page: number;
  limit: number;
  totalPage: number;
}

interface ListTableProps<T extends { id: string }> {
  columns: string[];
  data: T[];
  checkbox: boolean;
  renderRow: (item: T) => React.ReactNode;
  pagination: Pagination;
  onPageChange: (page: number) => void;
  loading?: boolean;
  sortDirection?: "asc" | "desc";
  onSortChange?: (column: string, dir: "asc" | "desc") => void;
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function ListTableView<T extends { id: string }>({
  columns,
  data,
  renderRow,
  pagination,
  onPageChange,
  sortDirection,
  onSortChange,
  loading = false,
  selectedIds,
  setSelectedIds,
  checkbox,
}: ListTableProps<T>) {
  const SORTABLE_COLUMN = ["Uploaded Date & Time", "Start Date", "End Date"];
  const [activeSortColumn, setActiveSortColumn] = useState<string | null>(null);

  const allSelected =
    data.length > 0 && data.every((d) => selectedIds.includes(d.id));

  const partiallySelected = selectedIds.length > 0 && !allSelected;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? data.map((d) => d.id) : []);
  };

  const handleSortClick = (column: string) => {
    if (!onSortChange) return;

    const nextDir =
      activeSortColumn === column && sortDirection === "asc" ? "desc" : "asc";
    setActiveSortColumn(column);
    onSortChange(column, nextDir);
  };

  const totalColumns = columns.length + 2;

  return (
    <div className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-[#FAFAFA] border-b border-[#E5E5E5] text-[#525866]">
          <tr>
            {checkbox && (
              <th className="px-4 py-3 text-left">
                {partiallySelected ? (
                  <div
                    onClick={() => handleSelectAll(true)}
                    className="bg-[#4D4DFF] flex items-center justify-center rounded-[4px] cursor-pointer w-[15px] h-[15px]"
                  >
                    <Minus size={14} className="text-white" />
                  </div>
                ) : (
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={handleSelectAll}
                  />
                )}
              </th>
            )}

            {columns.map((col) => {
              const isSortable = SORTABLE_COLUMN.includes(col);
              const isActive = activeSortColumn === col;

              return (
                <th
                  key={col}
                  className="px-4 py-3 text-center font-[400] text-[12px] text-[#737373]"
                >
                  <div
                    className={`flex items-center justify-center gap-1 ${
                      isSortable && onSortChange
                        ? "cursor-pointer select-none"
                        : ""
                    }`}
                    onClick={
                      isSortable ? () => handleSortClick(col) : undefined
                    }
                  >
                    <span>{col}</span>

                    {isSortable && (
                      <span className="flex flex-col">
                        <ChevronUp
                          size={12}
                          className={
                           isActive && sortDirection === "asc"
                              ? "text-[#0A0D14]"
                              : "text-[#C4C4C4]"
                          }
                        />
                        <ChevronDown
                          size={12}
                          className={
                           isActive && sortDirection === "desc"
                              ? "text-[#0A0D14]"
                              : "text-[#C4C4C4]"
                          }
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
          {loading ? (
            <tr>
              <td
                colSpan={totalColumns}
                className="text-center py-10 text-[#8A8F98]"
              >
                Loading...
              </td>
            </tr>
          ) : data.length > 0 ? (
            data.map(renderRow)
          ) : (
            <tr>
              <td
                colSpan={totalColumns}
                className="text-center py-10 text-[#8A8F98]"
              >
                No data found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <DataTablePagination
        page={pagination.page}
        totalPages={pagination.totalPage}
        onChange={onPageChange}
      />
    </div>
  );
}
