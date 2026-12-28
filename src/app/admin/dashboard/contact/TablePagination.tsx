"use client";

import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

export function TablePagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
}: Props) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const current = Math.min(page, totalPages);

  const pages = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    return Array.from(
      new Set([1, totalPages, current - 1, current, current + 1])
    )
      .filter((p) => p >= 1 && p <= totalPages)
      .sort((a, b) => a - b);
  }, [current, totalPages]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
      <div className="flex items-center gap-2.5 text-xs font-extrabold text-[#03203D]">
        <span>Rows per page</span>
        <select
          aria-label="Rows per page"
          value={pageSize}
          onChange={(e) => {
            onPageSizeChange(Number(e.target.value));
            onPageChange(1);
          }}
          className="rounded-xl border border-[#639CC5]/40 bg-[#f4f9ff] px-3 py-2 text-xs font-extrabold text-[#03203D] outline-none focus:border-[#03203D]"
        >
          {[5, 10, 20, 50].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={current <= 1}
          onClick={() => onPageChange(Math.max(1, current - 1))}
          className="inline-flex items-center gap-1 rounded-xl border border-[#639CC5]/40 bg-white px-3.5 py-2 text-xs font-extrabold text-[#03203D] transition hover:bg-[#edf5fc] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>

        {pages.map((num, idx) => {
          const prev = pages[idx - 1];
          return (
            <span key={num} className="inline-flex items-center gap-1.5">
              {prev && num - prev > 1 && (
                <span className="px-1.5 text-xs font-extrabold text-slate-400">
                  …
                </span>
              )}
              <button
                type="button"
                onClick={() => onPageChange(num)}
                className={`h-9 min-w-[2.25rem] rounded-xl px-3 text-xs font-black transition ${
                  current === num
                    ? "bg-[#03203D] text-white shadow-sm"
                    : "border border-slate-200 bg-white text-[#03203D] hover:border-[#639CC5] hover:bg-[#edf5fc]"
                }`}
              >
                {num}
              </button>
            </span>
          );
        })}

        <button
          type="button"
          disabled={current >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, current + 1))}
          className="inline-flex items-center gap-1 rounded-xl border border-[#639CC5]/40 bg-white px-3.5 py-2 text-xs font-extrabold text-[#03203D] transition hover:bg-[#edf5fc] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}