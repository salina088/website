"use client";

import React from "react";
import { Search } from "lucide-react";
import type { EnrollItem, EnrollStatus } from "../../../lib/enrollmentsvalidators";

interface EnrollmentsTableProps {
  items: EnrollItem[];
  loading: boolean;
  search: string;
  statusFilter: "all" | EnrollStatus;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: "all" | EnrollStatus) => void;
  onQuickStatusChange: (id: string, status: EnrollStatus) => void;
  onSelectItem: (item: EnrollItem) => void;
}

const FILTER_TABS: Array<{ label: string; value: "all" | EnrollStatus }> = [
  { label: "All", value: "all" },
  { label: "New", value: "new" as EnrollStatus },
  { label: "Contacted", value: "contacted" as EnrollStatus },
  { label: "Enrolled", value: "enrolled" as EnrollStatus },
  { label: "Archived", value: "archived" as EnrollStatus },
];

const STATUS_OPTIONS: EnrollStatus[] = [
  "new" as EnrollStatus,
  "contacted" as EnrollStatus,
  "enrolled" as EnrollStatus,
  "archived" as EnrollStatus,
];

function statusBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case "enrolled":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "contacted":
      return "border-sky-200 bg-sky-50 text-sky-700";
    case "archived":
    case "rejected":
      return "border-slate-200 bg-slate-100 text-slate-600";
    default:
      return "border-amber-200 bg-amber-50 text-amber-700";
  }
}

function formatRowDate(iso?: string): string {
  if (!iso) return "Recent";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function EnrollmentsTable({
  items,
  loading,
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onQuickStatusChange,
  onSelectItem,
}: EnrollmentsTableProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, email, phone, course..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-10 text-xs text-[#10243d] placeholder:text-slate-400 focus:border-[#3569a6] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => onStatusFilterChange(tab.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#10243d] bg-[#10243d] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold tracking-wider text-[#10243d] uppercase">
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  Loading enrollments...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  No enrollments found.
                </td>
              </tr>
            ) : (
              items.map((row) => {
                const currentStatus = row.status || ("new" as EnrollStatus);
                return (
                  <tr
                    key={row._id}
                    onClick={() => onSelectItem(row)}
                    className="cursor-pointer transition hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#10243d]">
                        {row.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {row.email}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#10243d]">
                      {row.course}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.phone || "—"}
                    </td>
                    <td
                      className="px-4 py-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={currentStatus}
                        onChange={(e) =>
                          onQuickStatusChange(
                            row._id,
                            e.target.value as EnrollStatus
                          )
                        }
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold focus:outline-none ${statusBadgeClass(
                          currentStatus
                        )}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatRowDate(row.createdAt)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default EnrollmentsTable;