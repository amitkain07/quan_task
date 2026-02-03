import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (data: any) => void;
}

export function DataTablePagination({
  page,
  totalPages,
  onChange,
}: PaginationProps) {
  const getPages = () => {
    const pages: (number | string)[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1, 2, 3);

    if (page > 4) pages.push("…");

    const start = Math.max(4, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    for (let i = start; i <= end; i++) {
      if (!pages.includes(i)) pages.push(i);
    }

    if (page < totalPages - 3) pages.push("…");

    pages.push(totalPages);
    return pages;
  };

  const pages = getPages();

  return (
    <div className="flex justify-between items-center p-3 text-sm">
      <span>
        Page {page} of {totalPages}
      </span>

      <div className="flex items-center gap-3">
        {/* Prev */}
        <button
          disabled={page === 1}
          onClick={() => onChange({ page: page - 1 })}
          className="h-10 w-10 flex items-center justify-center rounded-xl border border-[#E5E5E5]
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={18} />
        </button>

        {/* Page group */}
        <div className="flex border rounded-xl overflow-hidden bg-white border-[#E5E5E5]">
          {pages.map((p, index) =>
            p === "…" ? (
              <div
                key={`ellipsis-${index}`}
                className="h-10 w-10 flex items-center justify-center
                          border-r border-r-[#E5E5E5] last:border-r-0"
              >
                …
              </div>
            ) : (
              <button
                key={p}
                onClick={() => onChange({ page: p as number })}
                className={`h-10 w-10 flex items-center justify-center
                            border-r border-r-[#E5E5E5] last:border-r-0 text-sm font-medium
                  ${
                    page === p
                      ? "bg-[#4D4DFF] text-white"
                      : "bg-white text-[#525866] hover:bg-gray-50"
                  }`}
              >
                {p}
              </button>
            ),
          )}
        </div>

        {/* Next */}
        <button
          disabled={page === totalPages}
          onClick={() => onChange({ page: page + 1 })}
          className="h-10 w-10 flex items-center justify-center rounded-xl border border-[#E5E5E5]
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
