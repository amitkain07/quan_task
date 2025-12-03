"use client";

import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { cn } from "@/lib/utils";

const DataTable = ({
  className,
  columns,
  data,
  headerRowClassName,
  headerCellClassName,
  bodyRowClassName,
  bodyCellClassName
}: {
  className?: string
  columns: ColumnDef<any, any>[];
  data: any[];
  headerRowClassName?: string
  headerCellClassName?: string
  bodyRowClassName?: string
  bodyCellClassName?: string
}) => {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className={cn("w-full", className)}>
      <div className="rounded-md overflow-hidden border border-[#E5E5E5] bg-background">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow className={headerRowClassName} key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead className={headerCellClassName} key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow className={bodyRowClassName} key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell className={bodyCellClassName} key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  className="h-24 text-center"
                  colSpan={columns.length}
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default DataTable;
