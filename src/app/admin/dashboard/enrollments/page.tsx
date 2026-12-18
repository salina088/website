"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { useAdmin } from "../../../../components/admin/context";
import type { EnrollItem, EnrollStatus } from "../../../../lib/enrollmentsvalidators";
import { EnrollmentsTable } from "../../../../components/admin/enrollments/enrollmentstable";
import { EnrollmentsDrawer } from "../../../../components/admin/enrollments/enrollmentsdrawer";

function formatAdminDate(iso?: string): string {
  if (!iso) return "Recent";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function extractEnrollments(payload: unknown): Array<Record<string, unknown>> {
  if (!payload || typeof payload !== "object") return [];
  const obj = payload as Record<string, unknown>;
  const dataObj =
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>)
      : null;

  const candidate = obj.enrollments ?? dataObj?.enrollments ?? [];
  return Array.isArray(candidate)
    ? (candidate as Array<Record<string, unknown>>)
    : [];
}

export default function EnrollmentsRoutePage() {
  const { submissions, searchQuery } = useAdmin();
  const [internOnly, setInternOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | EnrollStatus>("all");
  const [localSearch, setLocalSearch] = useState("");
  const [selected, setSelected] = useState<EnrollItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [overrides, setOverrides] = useState<
    Record<string, Partial<EnrollItem> & { deleted?: boolean }>
  >({});

  const [fetchedEnrollments, setFetchedEnrollments] = useState<
    Array<Record<string, unknown>> | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const loadEnrollments = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch("/api/enroll", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        setFetchError(
          (json as { message?: string })?.message ||
            `Failed to load enrollments (${res.status}).`
        );
        setFetchedEnrollments([]);
        return;
      }

      setFetchedEnrollments(extractEnrollments(json));
    } catch {
      setFetchError("Network error while loading /api/enroll.");
      setFetchedEnrollments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const effectiveSearch = (localSearch || searchQuery || "").trim().toLowerCase();

  const sourceList = useMemo<Array<Record<string, unknown>>>(() => {
    const contextList = Array.isArray(submissions?.enrollments)
      ? (submissions.enrollments as unknown as Array<Record<string, unknown>>)
      : [];

    if (fetchedEnrollments !== null && fetchedEnrollments.length > 0) {
      return fetchedEnrollments;
    }
    if (contextList.length > 0) {
      return contextList;
    }
    return fetchedEnrollments ?? [];
  }, [submissions, fetchedEnrollments]);

  const items = useMemo<EnrollItem[]>(() => {
    return sourceList
      .map((r) => {
        const id = String(r._id ?? "");
        const ov = overrides[id];
        if (ov?.deleted) return null;

        return {
          _id: id,
          fullName: String(r.fullName || r.name || "—"),
          email: String(r.email || ""),
          phone: String(r.phone || ""),
          address: r.address ? String(r.address) : undefined,
          course: String(r.course || "—"),
          programId: r.programId ? String(r.programId) : undefined,
          message: r.message ? String(r.message) : undefined,
          status: (ov?.status ||
            (r.status as EnrollStatus) ||
            "new") as EnrollStatus,
          adminNotes:
            ov?.adminNotes !== undefined
              ? ov.adminNotes
              : r.adminNotes
                ? String(r.adminNotes)
                : "",
          createdAt: r.createdAt ? String(r.createdAt) : undefined,
        } satisfies EnrollItem;
      })
      .filter((row): row is EnrollItem => {
        if (!row) return false;
        if (internOnly && !row.course.toLowerCase().includes("intern")) {
          return false;
        }
        if (statusFilter !== "all" && row.status !== statusFilter) {
          return false;
        }
        if (!effectiveSearch) return true;
        return [
          row.fullName,
          row.email,
          row.phone,
          row.address,
          row.course,
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(effectiveSearch));
      });
  }, [sourceList, overrides, internOnly, statusFilter, effectiveSearch]);

  async function patchEnrollment(
    id: string,
    payload: { status?: EnrollStatus; adminNotes?: string }
  ) {
    setSaving(true);
    try {
      setOverrides((prev) => ({
        ...prev,
        [id]: { ...prev[id], ...payload },
      }));

      await fetch(`/api/admin/enrollments/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => null);
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(
    id: string,
    payload: { status: EnrollStatus; adminNotes: string }
  ) {
    await patchEnrollment(id, payload);
    setSelected(null);
  }

  async function handleQuickStatus(id: string, status: EnrollStatus) {
    await patchEnrollment(id, { status });
  }

  async function handleDelete(id: string) {
    setSaving(true);
    try {
      setOverrides((prev) => ({
        ...prev,
        [id]: { ...prev[id], deleted: true },
      }));
      await fetch(`/api/admin/enrollments/${id}`, {
        method: "DELETE",
        credentials: "include",
      }).catch(() => null);
      setSelected(null);
    } finally {
      setSaving(false);
    }
  }

  function exportCsv() {
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Address",
      "Course",
      "Status",
      "Date",
    ];
    const lines = items.map((r) =>
      [
        r.fullName || "",
        r.email || "",
        r.phone || "",
        r.address || "",
        r.course || "",
        r.status || "new",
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

  const totalCount = sourceList.length;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#10243d]">
            Training &amp; Intern Enrollments
          </h1>
          <p className="text-xs text-slate-500">
            Showing {items.length} of {totalCount} enrollments
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadEnrollments}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 text-[#10243d] hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 text-[#10243d] hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {fetchError && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          {fetchError}
        </div>
      )}

      <EnrollmentsTable
        items={items}
        loading={loading}
        search={localSearch}
        statusFilter={statusFilter}
        onSearchChange={setLocalSearch}
        onStatusFilterChange={setStatusFilter}
        onQuickStatusChange={handleQuickStatus}
        onSelectItem={setSelected}
      />

      <EnrollmentsDrawer
        item={selected}
        saving={saving}
        onClose={() => setSelected(null)}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </section>
  );
}