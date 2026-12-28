"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Mail,
  Trash2,
  Save,
  RefreshCw,
  Copy,
  Reply,
  ExternalLink,
  Phone,
  Search,
  Inbox,
  Settings2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MapPin,
  Clock,
  Globe,
  Pencil,
  X,
} from "lucide-react";
import { TablePagination } from "./TablePagination";

type Status = "unread" | "replied" | "archived";

type Msg = {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: Status;
  createdAt?: string;
};

type CMS = {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  officeLabel: string;
  officeAddress: string;
  emailLabel: string;
  email: string;
  workingHoursLabel: string;
  workingHours: string;
  mapTitle: string;
  mapSubtitle: string;
  mapOpenUrl: string;
  mapEmbedUrl: string;
};

type EditDraft = {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: Status;
};

const INIT: CMS = {
  heroBadge: "CONTACT US",
  heroTitle: "Get in Touch With SynthBit",
  heroSubtitle:
    "Have a question about our services, partnerships, or support? Send us a message.",
  officeLabel: "Our Office",
  officeAddress: "Butwal-06, Amarpath, Rupandehi, Nepal",
  emailLabel: "Email Us",
  email: "info@synthbitgroup.com",
  workingHoursLabel: "Working Hours",
  workingHours: "Sunday - Friday: 10:00 AM - 6:00 PM",
  mapTitle: "SynthBit Technologies Pvt. Ltd.",
  mapSubtitle: "6 Amarpath, Butwal, Lumbini Province",
  mapOpenUrl:
    "https://www.google.com/maps/search/?api=1&query=Butwal+Amarpath+Rupandehi+Nepal",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Amarpath,Butwal,Rupandehi,Nepal&output=embed",
};

const CMS_LABELS: Record<keyof CMS, string> = {
  heroBadge: "Hero Badge",
  heroTitle: "Hero Title",
  heroSubtitle: "Hero Subtitle",
  officeLabel: "Office Label",
  officeAddress: "Office Address",
  emailLabel: "Email Label",
  email: "Contact Email",
  workingHoursLabel: "Working Hours Label",
  workingHours: "Working Hours",
  mapTitle: "Map Title",
  mapSubtitle: "Map Subtitle",
  mapOpenUrl: "Map Open URL",
  mapEmbedUrl: "Map Embed URL",
};

const pill: Record<Status, string> = {
  unread: "bg-[#e6f0f8] text-[#03203D] border-[#639CC5]/50",
  replied: "bg-emerald-50 text-emerald-900 border-emerald-200",
  archived: "bg-[#f4f9fe] text-slate-700 border-slate-200",
};

const gmail = (to: string, sub: string) =>
  `https://mail.google.com/mail/?${new URLSearchParams({
    view: "cm",
    fs: "1",
    to,
    su: `Re: ${sub}`,
  })}`;

const fmt = (d?: string) =>
  d && !Number.isNaN(Date.parse(d))
    ? new Date(d).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "?";

const normalizeStatus = (s: unknown): Status =>
  s === "replied" || s === "archived" ? s : "unread";

export default function AdminContactPage() {
  const [tab, setTab] = useState<"inbox" | "cms">("inbox");
  const [cms, setCms] = useState<CMS>(INIT);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [busy, setBusy] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditDraft | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const note = (ok: boolean, text: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ ok, text });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  const load = async (signal?: AbortSignal) => {
    setBusy(true);
    try {
      const [cmsRes, subRes] = await Promise.all([
        fetch("/api/admin/content?key=contact-page", {
          credentials: "include",
          cache: "no-store",
          signal,
        }),
        fetch("/api/admin/submissions", {
          credentials: "include",
          cache: "no-store",
          signal,
        }),
      ]);

      if (cmsRes.ok) {
        const j = await cmsRes.json();
        const payload = j?.data?.payload ?? j?.payload ?? null;
        if (payload && typeof payload === "object") {
          setCms((prev) => ({ ...INIT, ...prev, ...payload }));
        }
      }

      if (subRes.ok) {
        const j = await subRes.json();
        const rawList =
          j?.data?.contactMessages ??
          j?.data?.messages ??
          j?.contactMessages ??
          j?.messages ??
          [];
        const normalized: Msg[] = Array.isArray(rawList)
          ? rawList.map((m: Record<string, unknown>) => ({
              _id: String(m._id ?? m.id ?? ""),
              fullName: String(m.fullName ?? m.name ?? "Unnamed"),
              email: String(m.email ?? ""),
              phone: m.phone ? String(m.phone) : undefined,
              subject: String(m.subject ?? ""),
              message: String(m.message ?? ""),
              status: normalizeStatus(m.status),
              createdAt: m.createdAt ? String(m.createdAt) : undefined,
            }))
          : [];
        setMsgs(normalized);
      } else {
        const err = await subRes.json().catch(() => ({}));
        note(false, err?.message || `Failed to load inbox (${subRes.status}).`);
      }
    } catch (error) {
      if ((error as { name?: string })?.name !== "AbortError") {
        note(false, "Network error loading Contact Inbox.");
      }
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => {
      controller.abort();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const saveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await fetch("/api/admin/content", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "contact-page", payload: cms }),
      });
      const j = await r.json().catch(() => ({}));
      note(
        r.ok,
        r.ok ? "Contact CMS saved & live!" : j?.message || "Failed to save CMS."
      );
    } finally {
      setBusy(false);
    }
  };

  const openEdit = (m: Msg) => {
    setEditing({
      _id: m._id,
      fullName: m.fullName,
      email: m.email,
      phone: m.phone ?? "",
      subject: m.subject,
      message: m.message,
      status: m.status,
    });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const payload = {
        fullName: editing.fullName.trim(),
        email: editing.email.trim(),
        phone: editing.phone.trim() || undefined,
        subject: editing.subject.trim(),
        message: editing.message.trim(),
        status: editing.status,
      };
      const r = await fetch(`/api/admin/contact-messages/${editing._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        const updated = j?.data ?? j?.message ?? payload;
        setMsgs((prev) =>
          prev.map((item) =>
            item._id === editing._id
              ? {
                  ...item,
                  fullName: String(updated.fullName ?? payload.fullName),
                  email: String(updated.email ?? payload.email),
                  phone: updated.phone ? String(updated.phone) : payload.phone,
                  subject: String(updated.subject ?? payload.subject),
                  message: String(updated.message ?? payload.message),
                  status: normalizeStatus(updated.status ?? payload.status),
                }
              : item
          )
        );
        setEditing(null);
        note(true, "Inquiry updated in database.");
      } else {
        note(false, j?.message || "Failed to update inquiry.");
      }
    } catch {
      note(false, "Network error updating inquiry.");
    } finally {
      setSavingEdit(false);
    }
  };

  const setStatus = async (id: string, status: Status) => {
    setRowBusyId(id);
    try {
      const r = await fetch(`/api/admin/contact-messages/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (r.ok) {
        setMsgs((p) => p.map((m) => (m._id === id ? { ...m, status } : m)));
        note(true, `Marked ${status}.`);
      } else {
        note(false, "Failed to update message status.");
      }
    } finally {
      setRowBusyId(null);
    }
  };

  const copyEmail = async (email: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const ta = document.createElement("textarea");
        ta.value = email;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      note(true, `Copied ${email}`);
    } catch {
      note(false, "Could not copy email.");
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this message permanently?")) return;
    setRowBusyId(id);
    try {
      const r = await fetch(`/api/admin/contact-messages/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (r.ok) {
        setMsgs((p) => p.filter((m) => m._id !== id));
        note(true, "Message deleted.");
      } else {
        note(false, "Failed to delete message.");
      }
    } finally {
      setRowBusyId(null);
    }
  };

  const counts = useMemo(
    () => ({
      total: msgs.length,
      unread: msgs.filter((m) => m.status === "unread").length,
      replied: msgs.filter((m) => m.status === "replied").length,
      archived: msgs.filter((m) => m.status === "archived").length,
    }),
    [msgs]
  );

  const visible = useMemo(() => {
    const s = q.trim().toLowerCase();
    return msgs.filter(
      (m) =>
        (filter === "all" || m.status === filter) &&
        (!s ||
          [m.fullName, m.email, m.phone ?? "", m.subject, m.message].some((v) =>
            v?.toLowerCase().includes(s)
          ))
    );
  }, [msgs, filter, q]);

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * pageSize;
  const paginated = useMemo(
    () => visible.slice(pageStart, pageStart + pageSize),
    [visible, pageStart, pageSize]
  );

  const inp =
    "w-full rounded-2xl border border-[#639CC5]/35 bg-white px-4 py-3 text-sm font-semibold text-[#03203D] outline-none transition focus:border-[#639CC5] focus:ring-4 focus:ring-[#639CC5]/15";

  return (
    <div className="min-h-screen space-y-6 bg-gradient-to-br from-[#e7f1fa] via-[#f4f9fe] to-white p-5 sm:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#639CC5]/25 bg-white p-6 shadow-[0_12px_32px_rgba(3,32,61,0.05)]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f0f8] px-3.5 py-1 text-xs font-extrabold tracking-wide text-[#03203D] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#639CC5]" />
            Contact Management
          </span>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#03203D]">
            Contact Us &amp; Inbox
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => load()}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#639CC5]/35 bg-white px-5 py-3 text-sm font-bold text-[#03203D] transition hover:bg-[#edf5fc]"
          >
            <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <a
            href="/contact"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#03203D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#174673]"
          >
            <ExternalLink className="h-4 w-4" />
            Live Page
          </a>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border px-5 py-3.5 text-sm font-bold shadow-sm ${
            toast.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {toast.ok ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {toast.text}
        </div>
      )}

      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {(
          [
            ["Total Inquiries", counts.total],
            ["Unread", counts.unread],
            ["Replied", counts.replied],
            ["Archived", counts.archived],
          ] as const
        ).map(([k, v]) => (
          <div
            key={k}
            className="rounded-3xl border border-[#639CC5]/25 bg-white p-5 shadow-[0_10px_28px_rgba(3,32,61,0.05)] transition hover:border-[#639CC5]/45"
          >
            <p className="text-xs font-extrabold tracking-wider text-[#2b638e] uppercase">
              {k}
            </p>
            <p className="mt-1.5 text-3xl font-black text-[#03203D]">{v}</p>
          </div>
        ))}
      </div>

      {/* Mode Switcher */}
      <div className="inline-flex gap-2 rounded-2xl border border-[#639CC5]/25 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setTab("inbox")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold transition ${
            tab === "inbox"
              ? "bg-[#03203D] text-white"
              : "text-[#03203D] hover:bg-[#edf5fc]"
          }`}
        >
          <Inbox className="h-4 w-4" />
          Inbox ({counts.unread})
        </button>
        <button
          type="button"
          onClick={() => setTab("cms")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold transition ${
            tab === "cms"
              ? "bg-[#03203D] text-white"
              : "text-[#03203D] hover:bg-[#edf5fc]"
          }`}
        >
          <Settings2 className="h-4 w-4" />
          Contact CMS
        </button>
      </div>

      {tab === "inbox" ? (
        <div className="space-y-5 rounded-3xl border border-[#639CC5]/25 bg-white p-6 shadow-[0_12px_32px_rgba(3,32,61,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-[#03203D]">
                Submissions Directory
              </h2>
              <p className="mt-0.5 text-sm font-semibold text-slate-600">
                Showing{" "}
                <span className="font-extrabold text-[#03203D]">
                  {visible.length === 0 ? 0 : pageStart + 1}–
                  {Math.min(pageStart + pageSize, visible.length)}
                </span>{" "}
                of{" "}
                <span className="font-extrabold text-[#03203D]">
                  {visible.length}
                </span>{" "}
                filtered ({msgs.length} total)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full min-w-[250px] sm:w-80">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#639CC5]" />
                <input
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name, email, subject..."
                  className={`${inp} pl-11`}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(["all", "unread", "replied", "archived"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      setFilter(f);
                      setPage(1);
                    }}
                    className={`rounded-2xl px-4 py-2.5 text-sm font-extrabold capitalize transition ${
                      filter === f
                        ? "bg-[#03203D] text-white"
                        : "border border-[#639CC5]/30 bg-[#f4f9fe] text-[#03203D] hover:bg-[#e6f0f8]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#639CC5]/30 bg-white">
            <table className="w-full min-w-[1060px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#639CC5]/30 bg-[#eef5fc] text-xs font-black tracking-widest text-[#03203D] uppercase">
                  <th className="px-5 py-4">Sender</th>
                  <th className="px-5 py-4">Subject &amp; Message</th>
                  <th className="px-5 py-4">Contact Info</th>
                  <th className="px-5 py-4">Received</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-sm">
                {paginated.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-14 text-center text-base font-bold text-slate-500"
                    >
                      {busy
                        ? "Loading inquiries..."
                        : "No inquiries match your current filter."}
                    </td>
                  </tr>
                ) : (
                  paginated.map((m) => {
                    const isRowBusy = rowBusyId === m._id;
                    return (
                      <tr
                        key={m._id}
                        className={`align-top transition-colors hover:bg-[#eef5fc] ${
                          m.status === "unread"
                            ? "border-l-4 border-l-[#639CC5]/75 bg-[#f8fbff]"
                            : "bg-white"
                        }`}
                      >
                        <td className="w-52 px-5 py-5">
                          <div className="flex items-start gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#639CC5]/40 bg-[#e6f0f8] text-xs font-black text-[#03203D]">
                              {initials(m.fullName)}
                            </span>
                            <div>
                              <h3 className="text-base font-black leading-snug text-[#03203D]">
                                {m.fullName}
                              </h3>
                              <span
                                className={`mt-1.5 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold capitalize ${
                                  pill[m.status]
                                }`}
                              >
                                {m.status}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="max-w-md px-5 py-5">
                          <h4 className="text-sm font-black tracking-tight text-[#03203D]">
                            {m.subject || "(No Subject)"}
                          </h4>
                          <p className="mt-1.5 whitespace-pre-line text-sm font-medium leading-relaxed text-slate-700">
                            {m.message}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <div className="space-y-2 text-xs font-bold text-[#03203D]">
                            <a
                              href={`mailto:${m.email}`}
                              className="flex items-center gap-2 rounded-lg bg-[#f3f8fd] px-2.5 py-1.5 transition hover:bg-[#e6f0f8]"
                            >
                              <Mail className="h-3.5 w-3.5 shrink-0 text-[#2b638e]" />
                              <span className="break-all">{m.email}</span>
                            </a>
                            {m.phone && (
                              <a
                                href={`tel:${m.phone}`}
                                className="flex items-center gap-2 rounded-lg bg-[#f6f9fd] px-2.5 py-1.5 text-slate-700 transition hover:bg-[#eef5fc]"
                              >
                                <Phone className="h-3.5 w-3.5 shrink-0 text-[#639CC5]" />
                                <span className="whitespace-nowrap">{m.phone}</span>
                              </a>
                            )}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-xs font-extrabold text-slate-600">
                          {fmt(m.createdAt)}
                        </td>

                        <td className="px-5 py-5">
                          <select
                            disabled={isRowBusy}
                            aria-label={`Status for ${m.fullName}`}
                            value={m.status}
                            onChange={(e) =>
                              setStatus(m._id, e.target.value as Status)
                            }
                            className="rounded-xl border border-[#639CC5]/35 bg-[#f4f9fe] px-3 py-2 text-xs font-extrabold text-[#03203D] outline-none transition hover:border-[#639CC5] disabled:opacity-60"
                          >
                            <option value="unread">Unread</option>
                            <option value="replied">Replied</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isRowBusy}
                              onClick={() => openEdit(m)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/50 bg-[#e6f0f8] px-3 py-2 text-xs font-extrabold text-[#03203D] transition hover:bg-[#03203D] hover:text-white disabled:opacity-60"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <a
                              href={gmail(m.email, m.subject)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/40 bg-white px-3 py-2 text-xs font-extrabold text-[#03203D] transition hover:bg-[#edf5fc]"
                            >
                              <Reply className="h-3.5 w-3.5" />
                              Gmail
                            </a>
                            <button
                              type="button"
                              disabled={isRowBusy}
                              onClick={() => copyEmail(m.email)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-[#03203D] transition hover:bg-slate-50 disabled:opacity-60"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </button>
                            <button
                              type="button"
                              disabled={isRowBusy}
                              onClick={() => remove(m._id)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-extrabold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-60"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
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

          <TablePagination
            page={currentPage}
            pageSize={pageSize}
            totalItems={visible.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      ) : (
        <form
          onSubmit={saveCms}
          className="grid gap-5 rounded-3xl border border-[#639CC5]/25 bg-white p-6 shadow-[0_12px_32px_rgba(3,32,61,0.05)] lg:grid-cols-12"
        >
          <div className="lg:col-span-12">
            <h2 className="text-2xl font-black text-[#03203D]">
              Public Contact Page Content
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Updates the live <code className="font-bold">/contact</code> page
              via <code className="font-bold">contact-page</code> CMS payload.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {(
              [
                "heroBadge",
                "heroTitle",
                "officeLabel",
                "officeAddress",
                "emailLabel",
                "email",
                "workingHoursLabel",
                "workingHours",
                "mapTitle",
                "mapSubtitle",
                "mapOpenUrl",
                "mapEmbedUrl",
              ] as (keyof CMS)[]
            ).map((k) => (
              <div key={k}>
                <label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-[#03203D] uppercase">
                  {k.toLowerCase().includes("office") && (
                    <MapPin className="h-3.5 w-3.5 text-[#639CC5]" />
                  )}
                  {k.includes("Hours") && (
                    <Clock className="h-3.5 w-3.5 text-[#639CC5]" />
                  )}
                  {k.includes("map") && (
                    <Globe className="h-3.5 w-3.5 text-[#639CC5]" />
                  )}
                  {CMS_LABELS[k]}
                </label>
                <input
                  value={cms[k]}
                  onChange={(e) => setCms({ ...cms, [k]: e.target.value })}
                  className={inp}
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-extrabold tracking-wide text-[#03203D] uppercase">
                {CMS_LABELS.heroSubtitle}
              </label>
              <textarea
                rows={3}
                value={cms.heroSubtitle}
                onChange={(e) => setCms({ ...cms, heroSubtitle: e.target.value })}
                className={inp}
              />
            </div>
          </div>
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#639CC5]/30 bg-white shadow-sm">
              <iframe
                title="Map Preview"
                src={cms.mapEmbedUrl}
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#03203D] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#174673] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {busy ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {/* Edit Inquiry Modal */}
      {editing && (
        <div
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/20 p-4 backdrop-blur-[2px]"
        >
          <form
            onSubmit={saveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl space-y-4 rounded-3xl border border-[#639CC5]/30 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-extrabold tracking-wider text-[#2b638e] uppercase">
                  Edit Submission
                </p>
                <h3 className="text-xl font-black text-[#03203D]">
                  {editing.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#03203D]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
                  Full Name
                </label>
                <input
                  required
                  value={editing.fullName}
                  onChange={(e) =>
                    setEditing({ ...editing, fullName: e.target.value })
                  }
                  className={inp}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={editing.email}
                  onChange={(e) =>
                    setEditing({ ...editing, email: e.target.value })
                  }
                  className={inp}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
                  Phone
                </label>
                <input
                  value={editing.phone}
                  onChange={(e) =>
                    setEditing({ ...editing, phone: e.target.value })
                  }
                  className={inp}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
                  Status
                </label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as Status,
                    })
                  }
                  className={inp}
                >
                  <option value="unread">Unread</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
                  Subject
                </label>
                <input
                  required
                  value={editing.subject}
                  onChange={(e) =>
                    setEditing({ ...editing, subject: e.target.value })
                  }
                  className={inp}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={editing.message}
                  onChange={(e) =>
                    setEditing({ ...editing, message: e.target.value })
                  }
                  className={inp}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-2xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#03203D] hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#03203D] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#174673] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}