"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Download,
  Eye,
  FileText,
  Pencil,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { CareersPageStudioTab } from "@/components/admin/careers/CareersPageStudioTab";
import { RoleIconBadge } from "@/components/careers/RoleIconBadge";

type ApplicationStatus =
  | "new"
  | "reviewing"
  | "shortlisted"
  | "hired"
  | "rejected";
type CareersAdminTab = "applications" | "studio";

interface CareerApplication {
  _id: string;
  id?: string;
  roleId?: string;
  roleCode: string;
  roleTitle: string;
  department?: string;
  appliedDate?: string;
  fullName: string;
  email: string;
  phone: string;
  portfolioUrl?: string;
  coverNote?: string;
  status: ApplicationStatus;
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface EditApplicationDraft {
  fullName: string;
  email: string;
  phone: string;
  roleCode: string;
  roleTitle: string;
  department: string;
  portfolioUrl: string;
  coverNote: string;
  status: ApplicationStatus;
  adminNotes: string;
}

const STATUS_OPTIONS: Array<{ value: ApplicationStatus; label: string }> = [
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "hired", label: "Hired" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_BADGE_STYLES: Record<ApplicationStatus, string> = {
  new: "border-sky-200 bg-sky-50 text-sky-700",
  reviewing: "border-amber-200 bg-amber-50 text-amber-700",
  shortlisted: "border-indigo-200 bg-indigo-50 text-indigo-700",
  hired: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
};

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null;
}

function readString(
  rec: Record<string, unknown>,
  key: string,
  fallback = ""
): string {
  const v = rec[key];
  return typeof v === "string" ? v : fallback;
}

function getAppId(app: Pick<CareerApplication, "_id" | "id">): string {
  return String(app._id || app.id || "").trim();
}

function normalizeStatus(raw: unknown): ApplicationStatus {
  const s = String(raw ?? "new").toLowerCase();
  if (
    s === "new" ||
    s === "reviewing" ||
    s === "shortlisted" ||
    s === "hired" ||
    s === "rejected"
  ) {
    return s;
  }
  return "new";
}

function parseApplication(
  raw: unknown,
  fallbackId = ""
): CareerApplication | null {
  if (!isRecord(raw)) return null;
  const id = String(raw._id ?? raw.id ?? fallbackId).trim();
  return {
    _id: id,
    id: typeof raw.id === "string" ? raw.id : undefined,
    roleId: typeof raw.roleId === "string" ? raw.roleId : undefined,
    roleCode: readString(raw, "roleCode", "ROLE"),
    roleTitle: readString(raw, "roleTitle"),
    department: typeof raw.department === "string" ? raw.department : undefined,
    appliedDate:
      typeof raw.appliedDate === "string" ? raw.appliedDate : undefined,
    fullName: readString(raw, "fullName"),
    email: readString(raw, "email"),
    phone: readString(raw, "phone"),
    portfolioUrl:
      typeof raw.portfolioUrl === "string" ? raw.portfolioUrl : undefined,
    coverNote: typeof raw.coverNote === "string" ? raw.coverNote : undefined,
    status: normalizeStatus(raw.status),
    adminNotes: readString(raw, "adminNotes", ""),
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : undefined,
  };
}

function mergeApplication(
  base: CareerApplication,
  patch: Partial<CareerApplication>,
  targetId: string
): CareerApplication {
  return {
    ...base,
    ...patch,
    _id: targetId,
    status: normalizeStatus(patch.status ?? base.status),
    adminNotes: patch.adminNotes ?? base.adminNotes ?? "",
  };
}

function formatDate(app: CareerApplication): string {
  if (app.appliedDate) return app.appliedDate;
  if (!app.createdAt) return "—";
  const d = new Date(app.createdAt);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export default function AdminCareersDashboardPage() {
  const [activeTab, setActiveTab] = useState<CareersAdminTab>("applications");
  const [applications, setApplications] = useState<CareerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [internOnly, setInternOnly] = useState(false);
  const [selected, setSelected] = useState<CareerApplication | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const [editingApp, setEditingApp] = useState<CareerApplication | null>(null);
  const [editDraft, setEditDraft] = useState<EditApplicationDraft | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/careers/apply", {
        credentials: "include",
        cache: "no-store",
      });
      const data: unknown = await res.json().catch(() => ({}));
      const record = isRecord(data) ? data : {};
      if (!res.ok || record.success === false) {
        setError(
          typeof record.message === "string"
            ? record.message
            : `Failed to load applications (${res.status}).`
        );
        return;
      }

      const rawList = Array.isArray(record.applications)
        ? record.applications
        : Array.isArray(record.data)
          ? record.data
          : [];

      const parsed: CareerApplication[] = [];
      rawList.forEach((item, idx) => {
        const app = parseApplication(item, `row-${idx}`);
        if (app) parsed.push(app);
      });

      setApplications(parsed);
    } catch {
      setError("Network error while loading applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  const counts = useMemo(() => {
    const map: Record<ApplicationStatus, number> = {
      new: 0,
      reviewing: 0,
      shortlisted: 0,
      hired: 0,
      rejected: 0,
    };
    for (const app of applications) {
      map[normalizeStatus(app.status)] += 1;
    }
    return { total: applications.length, ...map };
  }, [applications]);

  const roleOptions = useMemo(() => {
    const titles = new Set<string>();
    for (const app of applications) {
      if (app.roleTitle) titles.add(app.roleTitle);
    }
    return Array.from(titles);
  }, [applications]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      if (roleFilter !== "ALL" && app.roleTitle !== roleFilter) return false;
      if (
        internOnly &&
        !/intern/i.test(
          `${app.roleTitle} ${app.roleCode} ${app.department ?? ""}`
        )
      ) {
        return false;
      }
      if (!q) return true;
      return [app.fullName, app.email, app.phone, app.roleTitle, app.roleCode]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [applications, search, roleFilter, internOnly]);

  const hasUnsavedChanges = useMemo(() => {
    if (!editingApp || !editDraft) return false;
    return (
      editDraft.fullName !== (editingApp.fullName ?? "") ||
      editDraft.email !== (editingApp.email ?? "") ||
      editDraft.phone !== (editingApp.phone ?? "") ||
      editDraft.roleCode !== (editingApp.roleCode ?? "") ||
      editDraft.roleTitle !== (editingApp.roleTitle ?? "") ||
      editDraft.department !== (editingApp.department ?? "") ||
      editDraft.portfolioUrl !== (editingApp.portfolioUrl ?? "") ||
      editDraft.coverNote !== (editingApp.coverNote ?? "") ||
      editDraft.status !== normalizeStatus(editingApp.status) ||
      editDraft.adminNotes !== (editingApp.adminNotes ?? "")
    );
  }, [editingApp, editDraft]);

  const openEditModal = (app: CareerApplication) => {
    setEditError(null);
    setEditingApp(app);
    setEditDraft({
      fullName: app.fullName ?? "",
      email: app.email ?? "",
      phone: app.phone ?? "",
      roleCode: app.roleCode ?? "",
      roleTitle: app.roleTitle ?? "",
      department: app.department ?? "",
      portfolioUrl: app.portfolioUrl ?? "",
      coverNote: app.coverNote ?? "",
      status: normalizeStatus(app.status),
      adminNotes: app.adminNotes ?? "",
    });
  };

  const closeEditModal = () => {
    setEditingApp(null);
    setEditDraft(null);
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApp || !editDraft) return;

    const targetId = getAppId(editingApp);
    if (!targetId || targetId.startsWith("row-")) {
      setEditError("Missing valid application ID.");
      return;
    }

    setSavingEdit(true);
    setEditError(null);
    setError(null);

    const payload: EditApplicationDraft = {
      fullName: editDraft.fullName.trim(),
      email: editDraft.email.trim(),
      phone: editDraft.phone.trim(),
      roleCode: editDraft.roleCode.trim() || "ROLE",
      roleTitle: editDraft.roleTitle.trim(),
      department: editDraft.department.trim(),
      portfolioUrl: editDraft.portfolioUrl.trim(),
      coverNote: editDraft.coverNote.trim(),
      status: normalizeStatus(editDraft.status),
      adminNotes: editDraft.adminNotes,
    };

    try {
      const res = await fetch(
        `/api/careers/apply/${encodeURIComponent(targetId)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify(payload),
        }
      );

      const data: unknown = await res.json().catch(() => ({}));
      const record = isRecord(data) ? data : {};
      if (!res.ok || record.success === false) {
        const msg =
          typeof record.message === "string"
            ? record.message
            : `Update failed (${res.status}). Check field values.`;
        setEditError(msg);
        setError(msg);
        return;
      }

      const rawDoc =
        record.application ?? record.enrollment ?? record.data ?? null;
      const serverPatch = parseApplication(rawDoc, targetId);
      const updated = mergeApplication(
        editingApp,
        serverPatch ?? payload,
        targetId
      );

      setApplications((list) =>
        list.map((a) => (getAppId(a) === targetId ? updated : a))
      );
      setSelected((cur) =>
        cur && getAppId(cur) === targetId ? updated : cur
      );
      closeEditModal();
    } catch {
      const msg = "Network error while updating application.";
      setEditError(msg);
      setError(msg);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleStatusChange = async (
    id: string,
    nextStatus: ApplicationStatus
  ) => {
    if (!id || id.startsWith("row-")) {
      setError("Missing valid application ID.");
      return;
    }

    const prev = applications;
    setError(null);
    setApplications((list) =>
      list.map((a) => (getAppId(a) === id ? { ...a, status: nextStatus } : a))
    );
    setSelected((cur) =>
      cur && getAppId(cur) === id ? { ...cur, status: nextStatus } : cur
    );

    try {
      const res = await fetch(
        `/api/careers/apply/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const data: unknown = await res.json().catch(() => ({}));
      const record = isRecord(data) ? data : {};
      if (!res.ok || record.success === false) {
        setApplications(prev);
        setError(
          typeof record.message === "string"
            ? record.message
            : "Failed to update application status."
        );
        return;
      }

      const serverPatch = parseApplication(
        record.application ?? record.data,
        id
      );
      if (serverPatch) {
        setApplications((list) =>
          list.map((a) =>
            getAppId(a) === id ? mergeApplication(a, serverPatch, id) : a
          )
        );
        setSelected((cur) =>
          cur && getAppId(cur) === id
            ? mergeApplication(cur, serverPatch, id)
            : cur
        );
      }
    } catch {
      setApplications(prev);
      setError("Network error while updating status.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!id || id.startsWith("row-")) {
      setError("Missing valid application ID.");
      return;
    }

    const prev = applications;
    const prevSelected = selected;
    setError(null);
    setApplications((list) => list.filter((a) => getAppId(a) !== id));
    if (selected && getAppId(selected) === id) setSelected(null);

    try {
      const res = await fetch(
        `/api/careers/apply/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          credentials: "include",
          cache: "no-store",
        }
      );
      const data: unknown = await res.json().catch(() => ({}));
      const record = isRecord(data) ? data : {};
      if (!res.ok || record.success === false) {
        setApplications(prev);
        setSelected(prevSelected);
        setError(
          typeof record.message === "string"
            ? record.message
            : "Failed to delete application."
        );
      }
    } catch {
      setApplications(prev);
      setSelected(prevSelected);
      setError("Network error while deleting application.");
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    const targetId = getAppId(selected);
    if (!targetId || targetId.startsWith("row-")) {
      setError("Missing valid application ID.");
      return;
    }

    setSavingNotes(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/careers/apply/${encodeURIComponent(targetId)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ adminNotes: notesDraft }),
        }
      );
      const data: unknown = await res.json().catch(() => ({}));
      const record = isRecord(data) ? data : {};
      if (!res.ok || record.success === false) {
        setError(
          typeof record.message === "string"
            ? record.message
            : "Failed to save admin notes."
        );
        return;
      }

      const serverPatch = parseApplication(
        record.application ?? record.data,
        targetId
      );
      const savedNotes = serverPatch?.adminNotes ?? notesDraft;

      setApplications((prev) =>
        prev.map((a) =>
          getAppId(a) === targetId ? { ...a, adminNotes: savedNotes } : a
        )
      );
      setSelected((prev) =>
        prev ? { ...prev, adminNotes: savedNotes } : null
      );
    } catch {
      setError("Network error while saving notes.");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Role Code",
      "Role Title",
      "Department",
      "Applicant Name",
      "Email",
      "Phone",
      "Portfolio / GitHub",
      "Why Great Fit",
      "Status",
      "Applied Date",
      "Admin Notes",
    ];
    const rows = filtered.map((a) =>
      [
        a.roleCode,
        a.roleTitle,
        a.department ?? "",
        a.fullName,
        a.email,
        a.phone,
        a.portfolioUrl ?? "",
        a.coverNote ?? "",
        a.status,
        formatDate(a),
        a.adminNotes ?? "",
      ]
        .map(escapeCsvCell)
        .join(",")
    );
    const csv = [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = internOnly
      ? "synthbit-intern-applications.csv"
      : "synthbit-career-applications.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full overflow-x-clip text-[#10243d]">
      <div className="w-full space-y-4">
        <header className="flex flex-col gap-4 rounded-3xl border border-[#83a9d7]/50 bg-white p-5 shadow-[0_12px_32px_rgba(16,36,61,0.06)] lg:flex-row lg:items-center lg:justify-between lg:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-[#f7fafe] px-3.5 py-1 font-mono text-xs font-semibold tracking-wider text-[#3569a6] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>CMS KEY: CAREERS-PAGE</span>
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Career &amp; Intern{" "}
              <span className="font-[Georgia,serif] font-normal italic text-[#3569a6]">
                Applications
              </span>
            </h1>
            <p className="mt-0.5 text-sm text-[#64758a]">
              Review incoming applicants, update hiring stages, record notes,
              and manage Careers page sections.
            </p>
          </div>

          {activeTab === "applications" && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void loadApplications()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc] sm:text-sm"
              >
                <RefreshCw
                  className={`h-4 w-4 text-[#3569a6] ${
                    loading ? "animate-spin" : ""
                  }`}
                />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white shadow-[0_10px_20px_rgba(16,36,61,0.16)] hover:bg-[#0d2038] sm:text-sm"
              >
                <Download className="h-4 w-4" />
                <span>Export CSV</span>
              </button>
            </div>
          )}
        </header>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#dce6f2] bg-white p-2 shadow-[0_6px_20px_rgba(16,36,61,0.04)]">
          <button
            type="button"
            onClick={() => setActiveTab("applications")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === "applications"
                ? "bg-[#10243d] text-white shadow-sm"
                : "text-[#4c617a] hover:bg-[#eef4fc] hover:text-[#10243d]"
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Applications ({counts.total})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("studio")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === "studio"
                ? "bg-[#10243d] text-white shadow-sm"
                : "text-[#4c617a] hover:bg-[#eef4fc] hover:text-[#10243d]"
            }`}
          >
            <Briefcase className="h-4 w-4" />
            <span>Careers Page Studio</span>
          </button>
        </div>

        {activeTab === "studio" ? (
          <div id="careers-page-studio" className="scroll-mt-6">
            <CareersPageStudioTab />
          </div>
        ) : (
          <>
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <KpiCard label="TOTAL" value={counts.total} dark />
              <KpiCard label="NEW" value={counts.new} />
              <KpiCard label="REVIEWING" value={counts.reviewing} />
              <KpiCard label="SHORTLISTED" value={counts.shortlisted} />
              <KpiCard label="HIRED" value={counts.hired} />
              <KpiCard label="REJECTED" value={counts.rejected} />
            </section>

            <section className="flex flex-col gap-3 rounded-2xl border border-[#83a9d7]/45 bg-white p-3.5 shadow-[0_6px_20px_rgba(16,36,61,0.04)] md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64758a]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email, phone, or role..."
                  className="w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] py-2 pr-3.5 pl-10 text-sm outline-none focus:border-[#3569a6]"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-sm font-medium text-[#10243d] outline-none focus:border-[#3569a6]"
              >
                <option value="ALL">All Roles</option>
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setInternOnly((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                  internOnly
                    ? "border-[#10243d] bg-[#10243d] text-white"
                    : "border-[#c6d8ec] bg-white text-[#10243d] hover:bg-[#eef4fc]"
                }`}
              >
                <Briefcase className="h-4 w-4" />
                <span>Intern Only</span>
              </button>
            </section>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            <section className="overflow-hidden rounded-3xl border border-[#83a9d7]/45 bg-white shadow-[0_12px_32px_rgba(16,36,61,0.05)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e5edf6] bg-[#f9fbfe] text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                      <th className="px-5 py-3.5">Applicant</th>
                      <th className="px-5 py-3.5">Role</th>
                      <th className="px-5 py-3.5">Applied</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef3f9]">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-sm text-[#64758a]"
                        >
                          Loading applications...
                        </td>
                      </tr>
                    ) : filtered.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-sm text-[#64758a]"
                        >
                          No applications match your filters.
                        </td>
                      </tr>
                    ) : (
                      filtered.map((app, idx) => {
                        const appId = getAppId(app);
                        const rowKey = appId || `fallback-${idx}`;
                        const status = normalizeStatus(app.status);
                        const isSelected =
                          selected && getAppId(selected) === appId;
                        return (
                          <tr key={rowKey} className="group hover:bg-[#f9fbfe]">
                            <td className="px-5 py-4">
                              <div className="font-bold text-[#10243d]">
                                {app.fullName}
                              </div>
                              <div className="text-xs text-[#64758a]">
                                {app.email}
                                {app.phone ? ` · ${app.phone}` : ""}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <RoleIconBadge
                                  title={app.roleTitle}
                                  department={app.department}
                                  active={Boolean(isSelected)}
                                />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-[#0B2239] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                                      {app.roleCode || "ROLE"}
                                    </span>
                                    <span className="font-semibold text-[#10243d]">
                                      {app.roleTitle}
                                    </span>
                                  </div>
                                  {app.department && (
                                    <div className="mt-0.5 text-xs text-[#64758a]">
                                      {app.department}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-xs text-[#64758a]">
                              {formatDate(app)}
                            </td>
                            <td className="px-5 py-4">
                              <select
                                value={status}
                                onChange={(e) =>
                                  void handleStatusChange(
                                    appId,
                                    normalizeStatus(e.target.value)
                                  )
                                }
                                className={`rounded-full border px-3 py-1 text-xs font-semibold outline-none ${STATUS_BADGE_STYLES[status]}`}
                              >
                                {STATUS_OPTIONS.map((st) => (
                                  <option key={st.value} value={st.value}>
                                    {st.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelected(app);
                                    setNotesDraft(app.adminNotes ?? "");
                                  }}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#c6d8ec] bg-white px-3 py-1.5 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc]"
                                >
                                  <Eye className="h-3.5 w-3.5 text-[#3569a6]" />
                                  <span>Review</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(app)}
                                  className="cursor-pointer rounded-lg border border-[#c6d8ec] bg-[#f4f8fd] p-1.5 text-[#3569a6] hover:bg-[#e6f0fa]"
                                  title="Edit application"
                                  aria-label={`Edit ${app.fullName}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDelete(appId)}
                                  className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                                  title="Delete application"
                                  aria-label={`Delete ${app.fullName}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>

      {editingApp && editDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4 backdrop-blur-[1px]">
          <form
            onSubmit={(e) => void handleSaveEdit(e)}
            className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-3xl border border-[#dce6f2] bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#e5edf6] px-6 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    {editingApp.roleCode} · EDIT APPLICATION
                  </span>
                  {hasUnsavedChanges && (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-amber-600 uppercase">
                      UNSAVED CHANGES
                    </span>
                  )}
                </div>
                <h2 className="mt-0.5 text-xl font-extrabold text-[#10243d]">
                  {editDraft.fullName || editingApp.fullName}
                </h2>
                <p className="text-xs text-[#64758a]">
                  {editDraft.roleTitle || editingApp.roleTitle}
                  {editDraft.roleCode ? ` (${editDraft.roleCode})` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                className="cursor-pointer rounded-full border border-[#dce6f2] p-2 text-[#64758a] hover:bg-[#f4f7fb]"
                aria-label="Close edit modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-6 py-4">
              {editError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {editError}
                </div>
              )}

              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Full Name
                  </span>
                  <input
                    required
                    value={editDraft.fullName}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d ? { ...d, fullName: e.target.value } : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Email
                  </span>
                  <input
                    type="email"
                    required
                    value={editDraft.email}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d ? { ...d, email: e.target.value } : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Phone
                  </span>
                  <input
                    value={editDraft.phone}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d ? { ...d, phone: e.target.value } : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Status
                  </span>
                  <select
                    value={editDraft.status}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d
                          ? { ...d, status: normalizeStatus(e.target.value) }
                          : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Role Code
                  </span>
                  <input
                    value={editDraft.roleCode}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d ? { ...d, roleCode: e.target.value } : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Role Title
                  </span>
                  <input
                    required
                    value={editDraft.roleTitle}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d ? { ...d, roleTitle: e.target.value } : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Department
                  </span>
                  <input
                    value={editDraft.department}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d ? { ...d, department: e.target.value } : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Portfolio / GitHub
                  </span>
                  <input
                    value={editDraft.portfolioUrl}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d ? { ...d, portfolioUrl: e.target.value } : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Why Great Fit
                  </span>
                  <textarea
                    rows={2}
                    value={editDraft.coverNote}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d ? { ...d, coverNote: e.target.value } : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                    Admin Notes
                  </span>
                  <textarea
                    rows={3}
                    value={editDraft.adminNotes}
                    onChange={(e) =>
                      setEditDraft((d) =>
                        d ? { ...d, adminNotes: e.target.value } : d
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3">
                <div>
                  <div className="text-xs font-bold text-rose-800">
                    Delete application
                  </div>
                  <div className="text-[11px] text-rose-600">
                    Permanently removes this record from the database
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const id = getAppId(editingApp);
                    closeEditModal();
                    if (id) void handleDelete(id);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#e5edf6] px-6 py-4">
              <button
                type="button"
                onClick={closeEditModal}
                className="cursor-pointer rounded-xl border border-[#c6d8ec] bg-white px-4 py-2 text-sm font-semibold text-[#10243d] hover:bg-[#f4f7fb]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="cursor-pointer rounded-xl bg-[#10243d] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0d2038] disabled:opacity-50"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#10243d]/40 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-lg flex-col justify-between bg-white p-6 shadow-2xl">
            <div className="space-y-4 overflow-y-auto pr-1">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <RoleIconBadge
                    title={selected.roleTitle}
                    department={selected.department}
                    active
                  />
                  <div>
                    <span className="font-mono text-xs font-semibold text-[#3569a6]">
                      {selected.roleCode} · {selected.roleTitle}
                    </span>
                    <h2 className="text-xl font-extrabold text-[#10243d]">
                      {selected.fullName}
                    </h2>
                    <p className="text-sm text-[#64758a]">
                      {selected.email}
                      {selected.phone ? ` · ${selected.phone}` : ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="cursor-pointer rounded-lg border border-[#dce6f2] p-1.5 text-[#64758a] hover:bg-[#f4f7fb]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {selected.portfolioUrl && (
                <div className="flex flex-wrap gap-2">
                  <a
                    href={selected.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-[#c6d8ec] bg-[#f7fafe] px-3 py-1.5 text-xs font-semibold text-[#3569a6] hover:bg-[#eef4fc]"
                  >
                    Portfolio / GitHub
                  </a>
                </div>
              )}

              {selected.coverNote && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#537ca9]">
                    Why Great Fit
                  </label>
                  <p className="mt-1.5 rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-3.5 text-sm text-[#10243d]">
                    {selected.coverNote}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-[#537ca9]">
                  Admin Notes
                </label>
                <textarea
                  rows={4}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] p-3 text-sm outline-none focus:border-[#3569a6]"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#e5edf6] pt-4">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="cursor-pointer rounded-xl border border-[#c6d8ec] px-4 py-2 text-sm font-semibold text-[#10243d]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => void handleSaveNotes()}
                disabled={savingNotes}
                className="cursor-pointer rounded-xl bg-[#10243d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d2038] disabled:opacity-50"
              >
                {savingNotes ? "Saving..." : "Save Notes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  dark = false,
}: {
  label: string;
  value: number;
  dark?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        dark
          ? "border-[#10243d] bg-[#10243d] text-white"
          : "border-[#83a9d7]/45 bg-white text-[#10243d]"
      }`}
    >
      <div
        className={`text-[11px] font-bold tracking-wider uppercase ${
          dark ? "text-[#a9c4e3]" : "text-[#64758a]"
        }`}
      >
        {label}
      </div>
      <div className="mt-1 text-2xl font-extrabold">{value}</div>
    </div>
  );
}