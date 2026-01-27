"use client";

import { Minus } from "lucide-react";
import { Checkbox } from "../ui/checkbox";
import { DataTablePagination } from "./DataTablePagination";


interface DataTableProps<T> {
  columns: string[];
  showCheckBox?: boolean;
  data: T[];
  renderRow: (item: T) => React.ReactNode;
  pagination: { page: number; limit: number; totalPage: number };
  onPageChange: (page: number) => void;
  loading?: boolean;
  handleSelectAll?: any;
  allRowSelected?: boolean;
  selectedProposals?: any[];
}

export function ListTable<T>({
  columns,
  showCheckBox = true,
  data,
  renderRow,
  pagination,
  onPageChange,
  loading = false,
  handleSelectAll,
  allRowSelected = false,
  selectedProposals = [],
}: DataTableProps<T>) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden">
      <table className="w-full text-sm">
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
                className="px-4 py-3 text-left font-[500] text-[12px] text-[#737373]"
              >
                {col}
              </th>
            ))}

            {/* Action column */}
            <th className="px-4 py-3"></th>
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
      </table>
      <DataTablePagination
        page={pagination.page || 1}
        totalPages={pagination.totalPage || 1}
        onChange={(p) => onPageChange(p)}
      />
    </div>
  );
}
