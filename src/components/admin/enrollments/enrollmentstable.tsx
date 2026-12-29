"use client";

import React from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import type {
  EnrollItem,
  EnrollStatus,
} from "../../../lib/enrollmentsvalidators";

interface EnrollmentsTableProps {
  items: EnrollItem[];
  loading: boolean;
  saving?: boolean;
  search: string;
  statusFilter: "all" | EnrollStatus;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: "all" | EnrollStatus) => void;
  onQuickStatusChange: (id: string, status: EnrollStatus) => void;
  onSelectItem: (item: EnrollItem) => void;
  onEditItem?: (item: EnrollItem) => void;
  onDeleteItem?: (id: string) => void | Promise<void>;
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
  saving = false,
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onQuickStatusChange,
  onSelectItem,
  onEditItem,
  onDeleteItem,
}: EnrollmentsTableProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64758a]" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, email, phone, course..."
            className="w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] py-2 pr-3.5 pl-10 text-sm text-[#10243d] placeholder:text-[#64758a] focus:border-[#3569a6] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => onStatusFilterChange(tab.value)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                  active
                    ? "border-[#10243d] bg-[#10243d] text-white"
                    : "border-[#c6d8ec] bg-white text-[#10243d] hover:bg-[#eef4fc]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#dce6f2]">
        <table className="w-full min-w-[840px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#e5edf6] bg-[#f9fbfe] text-xs font-bold tracking-wider text-[#64758a] uppercase">
              <th className="px-5 py-3.5">Applicant</th>
              <th className="px-5 py-3.5">Course</th>
              <th className="px-5 py-3.5">Phone</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef3f9] bg-white">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-sm text-[#64758a]"
                >
                  Loading enrollments...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-sm text-[#64758a]"
                >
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
                    className="cursor-pointer transition hover:bg-[#f9fbfe]"
                  >
                    <td className="px-5 py-4">
                      <div className="text-sm font-bold text-[#10243d]">
                        {row.fullName}
                      </div>
                      <div className="text-xs text-[#64758a]">{row.email}</div>
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold text-[#10243d]">
                      {row.course}
                    </td>
                    <td className="px-5 py-4 text-sm text-[#64758a]">
                      {row.phone || "—"}
                    </td>
                    <td
                      className="px-5 py-4"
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
                        className={`rounded-full border px-3 py-1 text-xs font-semibold focus:outline-none ${statusBadgeClass(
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
                    <td className="px-5 py-4 text-sm text-[#64758a]">
                      {formatRowDate(row.createdAt)}
                    </td>
                    <td
                      className="px-5 py-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            onEditItem ? onEditItem(row) : onSelectItem(row)
                          }
                          title="Edit enrollment"
                          aria-label={`Edit ${row.fullName || "enrollment"}`}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#c6d8ec] bg-[#f4f8fd] text-[#3569a6] transition hover:border-[#9bc0e8] hover:bg-[#e6f0fa] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {onDeleteItem && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void onDeleteItem(row._id)}
                            title="Delete enrollment"
                            aria-label={`Delete ${row.fullName || "enrollment"}`}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 text-rose-500 transition hover:border-rose-300 hover:bg-rose-100 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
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