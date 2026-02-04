"use client";

import { Minus } from "lucide-react";
import { Checkbox } from "../ui/checkbox";
import { DataTablePagination } from "./DataTablePagination";


interface DataTableProps<T> {
  columns: string[];
  showCheckBox?: boolean;
  data: T[];
  renderRow: (item: T) => React.ReactNode;
  showPagination?: boolean;
  pagination: { page: number; limit: number; totalPage: number };
  onPageChange: (page: number) => void;
  checkBox?: boolean;
  header?: boolean;
  headerText?: string;
  footer?: boolean;
  footerContent?: React.ReactNode;
  loading?: boolean;
  handleSelectAll?: any;
  allRowSelected?: boolean;
  selectedProposals?: any[];
  showAction?: boolean;
}

export function ListTable<T>({
  columns,
  showCheckBox = true,
  data,
  renderRow,
  showPagination = true,
  pagination,
  onPageChange,
  checkBox = true,
  header = false,
  headerText = "",
  footer = false,
  footerContent = "",
  loading = false,
  handleSelectAll,
  allRowSelected = false,
  selectedProposals = [],
  showAction = true
}: DataTableProps<T>) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden">
      <table className="w-full text-sm">
          {header && (
                    <thead className="bg-[#FAFAFA] border-b border-b-[#E5E5E5] text-[#525866]">

            <tr>
              <th
                colSpan={columns.length + 1}
                className="px-4 py-3 text-left font-[400] text-[12px] text-[#737373]"
              >
                {headerText}
              </th>
            </tr>
                    </thead>
          )}
        <thead className="bg-[#FAFAFA] border-b border-b-[#E5E5E5] text-[#525866]">
          <tr>
            {/* Checkbox */}
            {showCheckBox && <th className="px-4 py-3">
              {allRowSelected ? 
                <Checkbox checked={allRowSelected} onCheckedChange={handleSelectAll} />
              :
                selectedProposals.length > 0 ? 
                <div onClick={() => handleSelectAll(true)} className="bg-[#4D4DFF] flex items-center justify-center rounded-[4px] cursor-pointer w-[15px]">
                  <Minus className="text-white" size={14} />
                </div>
                : <Checkbox checked={allRowSelected} onCheckedChange={handleSelectAll} />
              }
            </th>}

            {columns.map((col) => (
              <th
                key={col}
                className="px-4 py-3 text-left font-[400] text-[12px] text-[#737373]"
              >
                {col}
              </th>
            ))}

            {/* Action column */}
            {showAction && <th className="px-4 py-3"></th>}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length + 2} className="text-center py-10 text-[#8A8F98]">
                Loading...
              </td>
            </tr>
          )
            :
            data?.length > 0 && (
              data.map(renderRow)
            )}
        </tbody>

        {footer && (
          <tfoot className="bg-[#F9FAFB] border-t border-[#E5E5E5]">
            <tr>
              {/* colSpan covers checkbox column + all data columns + action column */}
              <td colSpan={columns.length + (checkBox ? 2 : 1)}>
                {footerContent}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
      {showPagination && <DataTablePagination
        page={pagination.page || 1}
        totalPages={pagination.totalPage || 1}
        onChange={(p) => onPageChange(p)}
      />}
    </div>
  );
}
