"use client";

import type { EnrollStatus } from "@/lib/enrollmentsvalidators";

const STYLES: Record<EnrollStatus, string> = {
  new: "bg-[#eef4fc] text-[#3569a6] border-[#83a9d7]",
  contacted: "bg-amber-50 text-amber-800 border-amber-200",
  enrolled: "bg-emerald-50 text-emerald-800 border-emerald-200",
  archived: "bg-slate-100 text-slate-600 border-slate-200",
};

interface Props {
  value: EnrollStatus;
  disabled?: boolean;
  onChange: (next: EnrollStatus) => void;
}

export function EnrollmentsStatusSelect({
  value,
  disabled,
  onChange,
}: Props) {
  return (
    <select
      value={value}
      disabled={disabled}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => onChange(e.target.value as EnrollStatus)}
      className={`rounded-full border px-3 py-1 text-xs font-semibold outline-none transition disabled:opacity-60 ${STYLES[value]}`}
    >
      <option value="new">New</option>
      <option value="contacted">Contacted</option>
      <option value="enrolled">Enrolled</option>
      <option value="archived">Archived</option>
    </select>
  );
}