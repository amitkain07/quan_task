"use client";

import { Checkbox } from "../ui/checkbox";
import { DataTablePagination } from "./DataTablePagination";

interface DataTableProps<T> {
  columns: string[];
  data: T[];
  renderRow: (item: T) => React.ReactNode;
  pagination: { page: number; limit: number; totalPage: number };
  onPageChange: (page: number) => void;
  checkbox?: boolean;
  actionColumn?: boolean;
}

export function ListTable<T>({
  columns,
  data,
  renderRow,
  pagination,
  onPageChange,
  checkbox = true,
  actionColumn = true,
}: DataTableProps<T>) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-[#FAFAFA] border-b border-b-[#E5E5E5] text-[#525866]">
          <tr>
            {/* Checkbox */}
            {checkbox && (
              <th className="px-4 py-3">
                <Checkbox />
              </th>
            )}

            {columns.map((col) => (
              <th
                key={col}
                className="px-4 py-3 text-left font-[500] text-[12px] text-[#737373]"
              >
                {col}
              </th>
            ))}

            {/* Action column */}
            {actionColumn && <th className="px-4 py-3"></th>}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + 2}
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
      <DataTablePagination
        page={pagination.page || 1}
        totalPages={pagination.totalPage || 1}
        onChange={(p) => onPageChange(p)}
      />
    </div>
  );
}
