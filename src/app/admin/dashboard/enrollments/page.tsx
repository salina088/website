"use client";

import React, { useMemo, useState } from "react";
import { useAdmin } from "../../../../components/admin/context";
function formatAdminDate(iso?: string): string {
  if (!iso) return "Recent";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function EnrollmentsRoutePage() {
  const { submissions, searchQuery } = useAdmin();
  const [internOnly, setInternOnly] = useState(false);

  const rows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.enrollments.filter((r) => {
      if (internOnly && !String(r.course || "").toLowerCase().includes("intern")) return false;
      if (!q) return true;
      return [r.fullName, r.name, r.email, r.phone, r.course]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [submissions.enrollments, searchQuery, internOnly]);

  function exportCsv() {
    const headers = ["Name", "Email", "Phone", "Course", "Date"];
    const lines = rows.map((r) =>
      [
        r.fullName || r.name || "",
        r.email || "",
        r.phone || "",
        r.course || "",
        formatAdminDate(r.createdAt),
      ]
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(",")
    );
    const blob = new Blob([[headers.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "synthbit-enrollments.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#10243d]">Training & Intern Enrollments</h1>
          <p className="text-xs text-slate-500">
            Showing {rows.length} of {submissions.enrollments.length} enrollments
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInternOnly((v) => !v)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#10243d] text-white"
          >
            {internOnly ? "Show All" : "Intern Only"}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 text-[#10243d] hover:bg-slate-50"
          >
            Export CSV
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">No matching enrollments found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
              <tr>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Phone</th>
                <th className="py-2.5 pr-4">Course</th>
                <th className="py-2.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row._id}>
                  <td className="py-3 pr-4 font-medium text-[#10243d]">
                    {row.fullName || row.name || "—"}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{row.email || "—"}</td>
                  <td className="py-3 pr-4 text-slate-600">{row.phone || "—"}</td>
                  <td className="py-3 pr-4 text-slate-600">{row.course || "—"}</td>
                  <td className="py-3 text-slate-400 whitespace-nowrap">
                    {formatAdminDate(row.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}