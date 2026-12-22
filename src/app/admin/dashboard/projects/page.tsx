"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderKanban,
  Inbox,
  Layers,
  Mail,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  DEFAULT_START_PROJECT_CMS,
  mergeStartProjectCms,
  type StartProjectCmsPayload,
} from "@/lib/startProjectCms";

interface ProjectSubmission {
  _id?: string;
  id?: string;
  fullName?: string;
  email?: string;
  service?: string;
  budget?: string;
  details?: string;
  status?: string;
  createdAt?: string;
}

type ActiveTab = "inquiries" | "cms";

export default function AdminProjectsPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("inquiries");

  const [submissions, setSubmissions] = useState<ProjectSubmission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [serviceFilter, setServiceFilter] = useState("ALL");
  const [selectedInquiry, setSelectedInquiry] =
    useState<ProjectSubmission | null>(null);

  const [cmsForm, setCmsForm] = useState<StartProjectCmsPayload>(
    DEFAULT_START_PROJECT_CMS
  );
  const [loadingCms, setLoadingCms] = useState(true);
  const [savingCms, setSavingCms] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function loadSubmissions() {
    setLoadingSubmissions(true);
    try {
      const res = await fetch("/api/admin/submissions", {
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);

      const rawList = Array.isArray(json?.data?.inquiries)
        ? json.data.inquiries
        : Array.isArray(json?.inquiries)
          ? json.inquiries
          : Array.isArray(json?.data?.projectInquiries)
            ? json.data.projectInquiries
            : Array.isArray(json?.data)
              ? json.data
              : [];

      setSubmissions(rawList);
    } catch {
      setBanner({
        type: "error",
        text: "Could not load project inquiries from /api/admin/submissions.",
      });
    } finally {
      setLoadingSubmissions(false);
    }
  }

  async function handleDeleteInquiry(item: ProjectSubmission) {
    const id = item._id || item.id;
    if (!id) {
      setBanner({
        type: "error",
        text: "Missing inquiry ID; cannot delete.",
      });
      return;
    }

    const ok = window.confirm(
      `Delete project inquiry from ${item.fullName || "this client"}?`
    );
    if (!ok) return;

    const previous = submissions;
    setDeletingId(id);
    setBanner(null);
    setSubmissions((prev) =>
      prev.filter((row) => (row._id || row.id) !== id)
    );

    try {
      const res = await fetch(`/api/admin/submissions/projects/${id}`, {
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);

      if (!res.ok) {
        setSubmissions(previous);
        setBanner({
          type: "error",
          text: json?.message || "Failed to delete project inquiry.",
        });
        return;
      }

      if (
        selectedInquiry &&
        (selectedInquiry._id || selectedInquiry.id) === id
      ) {
        setSelectedInquiry(null);
      }

      setBanner({
        type: "success",
        text: "Project inquiry deleted.",
      });
    } catch {
      setSubmissions(previous);
      setBanner({
        type: "error",
        text: "Network error while deleting project inquiry.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  async function loadCms() {
    setLoadingCms(true);
    try {
      const res = await fetch("/api/admin/content?key=start-project-page", {
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.data?.payload) {
        setCmsForm(mergeStartProjectCms(json.data.payload));
        if (typeof json.data.updatedAt === "string") {
          setLastUpdated(json.data.updatedAt);
        }
      }
    } catch {
      setBanner({
        type: "error",
        text: "Could not load Start Project CMS settings. Showing defaults.",
      });
    } finally {
      setLoadingCms(false);
    }
  }

  useEffect(() => {
    loadSubmissions();
    loadCms();
  }, []);

  const serviceOptions = useMemo(() => {
    const set = new Set<string>(cmsForm.services);
    submissions.forEach((s) => {
      if (s.service) set.add(s.service);
    });
    return Array.from(set);
  }, [cmsForm.services, submissions]);

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((item) => {
      const matchesService =
        serviceFilter === "ALL" || item.service === serviceFilter;
      if (!matchesService) return false;
      if (!q) return true;
      return (
        (item.fullName || "").toLowerCase().includes(q) ||
        (item.email || "").toLowerCase().includes(q) ||
        (item.service || "").toLowerCase().includes(q) ||
        (item.budget || "").toLowerCase().includes(q) ||
        (item.details || "").toLowerCase().includes(q)
      );
    });
  }, [submissions, searchQuery, serviceFilter]);

  function updateArrayItem(
    field: "services" | "budgets",
    index: number,
    value: string
  ) {
    setCmsForm((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }));
  }

  function addArrayItem(field: "services" | "budgets") {
    setCmsForm((prev) => ({
      ...prev,
      [field]: [...prev[field], ""],
    }));
  }

  function removeArrayItem(field: "services" | "budgets", index: number) {
    setCmsForm((prev) => {
      if (prev[field].length <= 1) return prev;
      return {
        ...prev,
        [field]: prev[field].filter((_, i) => i !== index),
      };
    });
  }

  async function handleSaveCms(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setSavingCms(true);
    setBanner(null);

    const payload: StartProjectCmsPayload = {
      ...cmsForm,
      badge: cmsForm.badge.trim() || DEFAULT_START_PROJECT_CMS.badge,
      title: cmsForm.title.trim() || DEFAULT_START_PROJECT_CMS.title,
      subtitle: cmsForm.subtitle.trim() || DEFAULT_START_PROJECT_CMS.subtitle,
      fullNameLabel:
        cmsForm.fullNameLabel.trim() || DEFAULT_START_PROJECT_CMS.fullNameLabel,
      fullNamePlaceholder: cmsForm.fullNamePlaceholder.trim(),
      emailLabel:
        cmsForm.emailLabel.trim() || DEFAULT_START_PROJECT_CMS.emailLabel,
      emailPlaceholder: cmsForm.emailPlaceholder.trim(),
      serviceLabel:
        cmsForm.serviceLabel.trim() || DEFAULT_START_PROJECT_CMS.serviceLabel,
      services: cmsForm.services.map((s) => s.trim()).filter(Boolean),
      budgetLabel:
        cmsForm.budgetLabel.trim() || DEFAULT_START_PROJECT_CMS.budgetLabel,
      budgets: cmsForm.budgets.map((b) => b.trim()).filter(Boolean),
      detailsLabel:
        cmsForm.detailsLabel.trim() || DEFAULT_START_PROJECT_CMS.detailsLabel,
      detailsPlaceholder: cmsForm.detailsPlaceholder.trim(),
      minDetailsChars: Math.max(
        1,
        Number(cmsForm.minDetailsChars) ||
          DEFAULT_START_PROJECT_CMS.minDetailsChars
      ),
      submitLabel:
        cmsForm.submitLabel.trim() || DEFAULT_START_PROJECT_CMS.submitLabel,
      submittingLabel:
        cmsForm.submittingLabel.trim() ||
        DEFAULT_START_PROJECT_CMS.submittingLabel,
      successMessage:
        cmsForm.successMessage.trim() ||
        DEFAULT_START_PROJECT_CMS.successMessage,
    };

    if (payload.services.length === 0) {
      payload.services = DEFAULT_START_PROJECT_CMS.services;
    }
    if (payload.budgets.length === 0) {
      payload.budgets = DEFAULT_START_PROJECT_CMS.budgets;
    }

    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "start-project-page",
          payload,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setBanner({
          type: "error",
          text: data?.message || "Failed to save Start Project CMS.",
        });
        return;
      }

      setCmsForm(mergeStartProjectCms(data?.data?.payload ?? payload));
      setLastUpdated(data?.data?.updatedAt || new Date().toISOString());
      setBanner({
        type: "success",
        text: "Start Project CMS saved and /start-project revalidated.",
      });
    } catch {
      setBanner({
        type: "error",
        text: "Network error while saving Start Project CMS.",
      });
    } finally {
      setSavingCms(false);
    }
  }

  return (
    <div className="w-full space-y-5 text-[#03203D]">
      {/* Compact Aesthetic Header Close to Sidebar */}
      <header className="rounded-3xl border border-[#639CC5]/25 bg-gradient-to-br from-white via-[#F9FCFF] to-[#EEF5FC] p-5 shadow-[0_14px_34px_-22px_rgba(3,32,61,0.22)] sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/admin/dashboard"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#639CC5]/30 bg-white px-3.5 text-xs font-bold text-[#03203D] transition hover:bg-[#E6EFF6]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Dashboard
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#639CC5]/35 bg-[#E6EFF6]/80 px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#03203D] uppercase">
                <FolderKanban className="h-3.5 w-3.5 text-[#2B638E]" />
                Projects Hub
              </span>
              {lastUpdated && (
                <span className="text-[11px] font-semibold text-[#2B638E]">
                  CMS synced: {new Date(lastUpdated).toLocaleDateString()}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#03203D] sm:text-[28px]">
              Project Inquiries &amp; Start Project CMS
            </h1>
            <p className="text-xs font-medium text-[#4c617a] sm:text-sm">
              Review incoming client briefs and manage{" "}
              <code className="rounded-md bg-[#E6EFF6] px-1.5 py-0.5 text-xs font-bold text-[#03203D]">
                /start-project
              </code>{" "}
              content. Shared Footer stays in Home CMS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/dashboard/home"
              className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[#639CC5]/35 bg-white px-4 text-xs font-extrabold text-[#03203D] transition hover:bg-[#E6EFF6]"
            >
              <Layers className="h-4 w-4 text-[#2B638E]" />
              Home / Footer
            </Link>
            <Link
              href="/start-project"
              target="_blank"
              className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[#639CC5]/35 bg-white px-4 text-xs font-extrabold text-[#03203D] transition hover:bg-[#E6EFF6]"
            >
              Preview
              <ExternalLink className="h-3.5 w-3.5 text-[#2B638E]" />
            </Link>
            {activeTab === "inquiries" ? (
              <button
                type="button"
                onClick={loadSubmissions}
                disabled={loadingSubmissions}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-5 text-xs font-extrabold text-white shadow-[0_10px_22px_-10px_rgba(3,32,61,0.65)] transition hover:brightness-110 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loadingSubmissions ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSaveCms()}
                disabled={savingCms || loadingCms}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-5 text-xs font-extrabold text-white shadow-[0_10px_22px_-10px_rgba(3,32,61,0.65)] transition hover:brightness-110 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingCms ? "Saving..." : "Save CMS"}
              </button>
            )}
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setActiveTab("inquiries")}
            className={`flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-2xl border px-5 text-sm font-extrabold transition ${
              activeTab === "inquiries"
                ? "border-[#03203D] bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] text-white shadow-[0_12px_24px_-12px_rgba(3,32,61,0.6)]"
                : "border-[#639CC5]/30 bg-white text-[#03203D] hover:bg-[#E6EFF6]"
            }`}
          >
            <Inbox className="h-4 w-4" />
            Project Inquiries ({submissions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("cms")}
            className={`flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-2xl border px-5 text-sm font-extrabold transition ${
              activeTab === "cms"
                ? "border-[#03203D] bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] text-white shadow-[0_12px_24px_-12px_rgba(3,32,61,0.6)]"
                : "border-[#639CC5]/30 bg-white text-[#03203D] hover:bg-[#E6EFF6]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Start Project CMS Editor
          </button>
        </div>
      </header>

      {/* Banner */}
      {banner && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-bold ${
            banner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss"
            className="cursor-pointer rounded-lg p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {activeTab === "inquiries" ? (
        <section className="space-y-4">
          {/* Filter Bar */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#639CC5]/25 bg-white p-3.5 shadow-[0_8px_24px_-18px_rgba(3,32,61,0.2)] sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#2B638E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by client name, email, budget, or brief..."
                className="h-11 w-full rounded-xl border border-[#639CC5]/25 bg-[#F4F8FB] pr-4 pl-10 text-sm font-medium text-[#03203D] outline-none transition focus:border-[#2B638E] focus:bg-white focus:ring-4 focus:ring-[#639CC5]/15"
              />
            </div>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="h-11 rounded-xl border border-[#639CC5]/25 bg-[#F4F8FB] px-3.5 text-sm font-bold text-[#03203D] outline-none transition focus:border-[#2B638E] focus:bg-white"
            >
              <option value="ALL">All Services</option>
              {serviceOptions.map((srv) => (
                <option key={srv} value={srv}>
                  {srv}
                </option>
              ))}
            </select>
          </div>

          {/* Inquiry Cards */}
          {loadingSubmissions ? (
            <div className="rounded-3xl border border-[#639CC5]/25 bg-white p-12 text-center text-sm font-semibold text-[#4c617a]">
              Loading project inquiries...
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="rounded-3xl border border-[#639CC5]/25 bg-white p-12 text-center">
              <FileText className="mx-auto h-9 w-9 text-[#639CC5]" />
              <h2 className="mt-3 text-base font-extrabold text-[#03203D]">
                No project inquiries found
              </h2>
              <p className="mt-1 text-sm text-[#52607a]">
                Submissions from /start-project appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredSubmissions.map((item, idx) => {
                const id = item._id || item.id;
                const key = id || String(idx);
                return (
                  <article
                    key={key}
                    onClick={() => setSelectedInquiry(item)}
                    className="group cursor-pointer rounded-2xl border border-[#639CC5]/25 border-l-4 border-l-[#2B638E] bg-white p-5 shadow-[0_12px_28px_-20px_rgba(3,32,61,0.28)] transition hover:-translate-y-0.5 hover:border-[#639CC5]/55 hover:shadow-[0_18px_34px_-18px_rgba(3,32,61,0.34)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-extrabold text-[#03203D] group-hover:text-[#174673]">
                          {item.fullName || "Unnamed Client"}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-medium text-[#52607a]">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-[#639CC5]" />
                          {item.email || "No email"}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="rounded-full border border-[#639CC5]/30 bg-[#E6EFF6] px-3 py-1 text-[11px] font-extrabold text-[#03203D]">
                          {item.service || "General"}
                        </span>
                        <button
                          type="button"
                          disabled={deletingId === id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteInquiry(item);
                          }}
                          aria-label={`Delete inquiry from ${item.fullName || "client"}`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-2 rounded-xl bg-[#F4F8FB] px-3.5 py-2.5 text-sm leading-relaxed text-[#2c425a]">
                      {item.details}
                    </p>

                    <div className="mt-3.5 flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="rounded-lg bg-[#03203D]/6 px-2.5 py-1 text-[#03203D]">
                        {item.budget || "Not specified"}
                      </span>
                      <span className="text-[#52607a]">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : "Recent"}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : loadingCms ? (
        <div className="rounded-3xl border border-[#639CC5]/25 bg-white p-12 text-center text-sm font-semibold text-[#4c617a]">
          Loading Start Project CMS...
        </div>
      ) : (
        <form onSubmit={handleSaveCms} className="space-y-5">
          <section className="rounded-3xl border border-[#639CC5]/25 bg-white p-6 shadow-[0_12px_28px_-22px_rgba(3,32,61,0.25)]">
            <h2 className="text-lg font-extrabold text-[#03203D]">
              Hero &amp; Form Copy
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#03203D] uppercase">
                  Badge
                </label>
                <input
                  type="text"
                  value={cmsForm.badge}
                  onChange={(e) =>
                    setCmsForm((p) => ({ ...p, badge: e.target.value }))
                  }
                  className="h-11 w-full rounded-xl border border-[#639CC5]/30 bg-[#F4F8FB] px-4 text-sm text-[#03203D] outline-none focus:border-[#2B638E] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#03203D] uppercase">
                  Min Details Characters
                </label>
                <input
                  type="number"
                  min={1}
                  value={cmsForm.minDetailsChars}
                  onChange={(e) =>
                    setCmsForm((p) => ({
                      ...p,
                      minDetailsChars: Number(e.target.value) || 20,
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#639CC5]/30 bg-[#F4F8FB] px-4 text-sm text-[#03203D] outline-none focus:border-[#2B638E] focus:bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-[#03203D] uppercase">
                  Heading
                </label>
                <input
                  type="text"
                  value={cmsForm.title}
                  onChange={(e) =>
                    setCmsForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="h-11 w-full rounded-xl border border-[#639CC5]/30 bg-[#F4F8FB] px-4 text-sm text-[#03203D] outline-none focus:border-[#2B638E] focus:bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-[#03203D] uppercase">
                  Subtitle
                </label>
                <textarea
                  rows={3}
                  value={cmsForm.subtitle}
                  onChange={(e) =>
                    setCmsForm((p) => ({ ...p, subtitle: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#639CC5]/30 bg-[#F4F8FB] p-4 text-sm text-[#03203D] outline-none focus:border-[#2B638E] focus:bg-white"
                />
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <section className="rounded-3xl border border-[#639CC5]/25 bg-white p-6 shadow-[0_12px_28px_-22px_rgba(3,32,61,0.25)]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-[#03203D]">
                  Service Options
                </h2>
                <button
                  type="button"
                  onClick={() => addArrayItem("services")}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#E6EFF6] px-3.5 text-xs font-extrabold text-[#03203D] hover:bg-[#d6e6f3]"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>
              <div className="mt-4 space-y-2.5">
                {cmsForm.services.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) =>
                        updateArrayItem("services", idx, e.target.value)
                      }
                      className="h-11 flex-1 rounded-xl border border-[#639CC5]/30 bg-[#F4F8FB] px-4 text-sm text-[#03203D] outline-none focus:border-[#2B638E] focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("services", idx)}
                      disabled={cmsForm.services.length <= 1}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-[#639CC5]/25 bg-white p-6 shadow-[0_12px_28px_-22px_rgba(3,32,61,0.25)]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-[#03203D]">
                  Budget Tiers
                </h2>
                <button
                  type="button"
                  onClick={() => addArrayItem("budgets")}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#E6EFF6] px-3.5 text-xs font-extrabold text-[#03203D] hover:bg-[#d6e6f3]"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>
              <div className="mt-4 space-y-2.5">
                {cmsForm.budgets.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) =>
                        updateArrayItem("budgets", idx, e.target.value)
                      }
                      className="h-11 flex-1 rounded-xl border border-[#639CC5]/30 bg-[#F4F8FB] px-4 text-sm text-[#03203D] outline-none focus:border-[#2B638E] focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("budgets", idx)}
                      disabled={cmsForm.budgets.length <= 1}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-[#639CC5]/30 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setCmsForm(DEFAULT_START_PROJECT_CMS)}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Defaults
            </button>
            <button
              type="submit"
              disabled={savingCms}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-6 text-xs font-extrabold text-white shadow-[0_10px_22px_-10px_rgba(3,32,61,0.65)] hover:brightness-110 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {savingCms ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <div
          onClick={() => setSelectedInquiry(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/45 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border border-[#639CC5]/30 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#03203D]">
                  {selectedInquiry.fullName || "Project Inquiry"}
                </h2>
                <p className="text-sm text-[#52607a]">{selectedInquiry.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={
                    deletingId ===
                    (selectedInquiry._id || selectedInquiry.id)
                  }
                  onClick={() => handleDeleteInquiry(selectedInquiry)}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInquiry(null)}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-[#E6EFF6] px-3 py-1 text-[#03203D]">
                {selectedInquiry.service || "General"}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                {selectedInquiry.budget || "Not specified"}
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-[#dce8f3] bg-[#F4F8FB] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#182033]">
              {selectedInquiry.details}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}