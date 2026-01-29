"use client";

import React from "react";
import { DataTablePagination } from "@spmfrontend/ui-components";
import { ChevronUp, ChevronDown } from "lucide-react";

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
  loading?: boolean;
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
  loading = false,
}: ListTableProps<T>) {
  const SORTABLE_COLUMN = "Uploaded Date & Time";

  const handleSortClick = () => {
    if (!onSortChange) return;

    const next = sortDirection === "asc" ? "desc" : "asc";

    onSortChange(next);
  };

  return (
    <div className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden">
      <table className="w-full">
        <thead className="bg-[#FAFAFA] border-b border-[#E5E5E5]">
          <tr>
            {columns?.map((col) => {
              const isSortable = col === SORTABLE_COLUMN;

              return (
                <th
                  key={col}
                  className="px-2 py-2 text-center  font-medium   text-xs! text-[#737373]"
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
                          className={`cursor-pointer
                            ${
                              sortDirection === "asc"
                                ? "text-[#0A0D14]"
                                : "text-[#C4C4C4]"
                            }
                         `}
                        />
                        <ChevronDown
                          size={12}
                          className={` cursor-pointer
                            ${
                              sortDirection === "desc"
                                ? "text-[#0A0D14]"
                                : "text-[#C4C4C4]"
                            }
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
          {loading ? (
            <tr>
              <td
                colSpan={columns.length + 2}
                className="text-center py-10 text-[#8A8F98]"
              >
                Loading...
              </td>
            </tr>
          ) : data?.length > 0 ? (
            data.map(renderRow)
          ) : (
            <tr>
              <td
                colSpan={columns.length + 2}
                className="text-center py-10 text-[#8A8F98]"
              >
                No data found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <DataTablePagination
        page={pagination?.page || 1}
        totalPages={pagination?.totalPage || 1}
        onChange={onPageChange}
      />
    </div>
  );
}
