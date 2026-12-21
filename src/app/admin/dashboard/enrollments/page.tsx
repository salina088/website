"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw, Sparkles } from "lucide-react";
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

const PRIMARY_PILL_BTN =
  "inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#082644] via-[#0f3d6b] to-[#276096] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(15,61,107,0.28)] transition hover:brightness-110 disabled:opacity-60";

const SECONDARY_PILL_BTN =
  "inline-flex items-center gap-1.5 rounded-full border border-[#b9d0ea] bg-white px-4 py-2 text-sm font-semibold text-[#0f2238] shadow-[0_2px_8px_rgba(15,56,99,0.06)] transition hover:border-[#7ea6d4] hover:bg-[#eef4fc] disabled:opacity-60";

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
    const result: EnrollItem[] = [];

    for (const r of sourceList) {
      const id = String(r._id ?? "");
      const ov = overrides[id];
      if (ov?.deleted) continue;

      const row: EnrollItem = {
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
      };

      if (internOnly && !row.course.toLowerCase().includes("intern")) {
        continue;
      }
      if (statusFilter !== "all" && row.status !== statusFilter) {
        continue;
      }
      if (effectiveSearch) {
        const matches = [
          row.fullName,
          row.email,
          row.phone,
          row.address,
          row.course,
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(effectiveSearch));
        if (!matches) continue;
      }

      result.push(row);
    }

    return result;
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
    <div className="w-full overflow-x-clip text-[#10243d]">
      <div className="w-full space-y-4">
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#83a9d7]/50 bg-white p-5 shadow-[0_12px_32px_rgba(16,36,61,0.06)] lg:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-[#f7fafe] px-3.5 py-1 font-mono text-xs font-semibold tracking-wider text-[#3569a6] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>CMS KEY: ENROLLMENTS-PAGE</span>
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#10243d] sm:text-3xl">
              Training &amp; Intern{" "}
              <span className="font-[Georgia,serif] font-normal italic text-[#3569a6]">
                Enrollments
              </span>
            </h1>
            <p className="mt-0.5 text-sm text-[#64758a]">
              Showing {items.length} of {totalCount} enrollments
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadEnrollments}
              disabled={loading}
              className={SECONDARY_PILL_BTN}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => setInternOnly((v) => !v)}
              className={internOnly ? PRIMARY_PILL_BTN : SECONDARY_PILL_BTN}
            >
              {internOnly ? "Show All" : "Intern Only"}
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className={PRIMARY_PILL_BTN}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </section>

        {fetchError && (
          <div className="rounded-2xl border border-amber-300/80 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-[0_4px_14px_rgba(16,36,61,0.03)]">
            {fetchError}
          </div>
        )}

        <section className="overflow-hidden rounded-3xl border border-[#83a9d7]/50 bg-white p-4 shadow-[0_12px_32px_rgba(16,36,61,0.05)] sm:p-5">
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
        </section>

        <EnrollmentsDrawer
          item={selected}
          saving={saving}
          onClose={() => setSelected(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}