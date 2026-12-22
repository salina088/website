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
} from "lucide-react";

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

const pill: Record<Status, string> = {
  unread: "bg-[#639CC5]/20 text-[#03203D] border-[#639CC5]/40",
  replied: "bg-emerald-100 text-emerald-800 border-emerald-200",
  archived: "bg-slate-200 text-slate-700 border-slate-300",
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
    : "";

const normalizeStatus = (s: unknown): Status =>
  s === "replied" || s === "archived" ? s : "unread";

export default function AdminContactPage() {
  const [tab, setTab] = useState<"inbox" | "cms">("inbox");
  const [cms, setCms] = useState<CMS>(INIT);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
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
          cache: "no-store",
          signal,
        }),
        fetch("/api/admin/submissions", {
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

  const setStatus = async (id: string, status: Status) => {
    const r = await fetch(`/api/admin/contact-messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (r.ok) {
      setMsgs((p) => p.map((m) => (m._id === id ? { ...m, status } : m)));
      note(true, `Marked ${status}.`);
    } else {
      note(false, "Failed to update message status.");
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this message permanently?")) return;
    const r = await fetch(`/api/admin/contact-messages/${id}`, {
      method: "DELETE",
    });
    if (r.ok) {
      setMsgs((p) => p.filter((m) => m._id !== id));
      note(true, "Message deleted.");
    } else {
      note(false, "Failed to delete message.");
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
          [m.fullName, m.email, m.subject, m.message].some((v) =>
            v?.toLowerCase().includes(s)
          ))
    );
  }, [msgs, filter, q]);

  const inp =
    "w-full rounded-2xl border border-[#639CC5]/30 bg-white/95 px-4 py-3 text-sm font-medium text-[#03203D] outline-none transition focus:border-[#03203D] focus:ring-4 focus:ring-[#639CC5]/20";

  return (
    <div className="min-h-screen space-y-6 bg-gradient-to-br from-[#d7e7f7] via-[#edf4fc] to-[#f9fbff] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/90 bg-white/85 p-6 shadow-[0_18px_45px_rgba(3,32,61,0.09)] backdrop-blur-2xl">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#639CC5]/15 px-3 py-1 text-xs font-bold text-[#03203D]">
            <Sparkles className="h-3.5 w-3.5 text-[#639CC5]" />
            Contact Management
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-[#03203D]">
            Contact Us &amp; Inbox
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => load()}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#03203D]/15 bg-white px-5 py-3 text-sm font-bold text-[#03203D] transition hover:-translate-y-0.5 hover:border-[#639CC5]"
          >
            <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <a
            href="/contact"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#03203D] to-[#639CC5] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:opacity-95"
          >
            <ExternalLink className="h-4 w-4" />
            Live Page
          </a>
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border px-5 py-3.5 text-sm font-semibold shadow-sm ${
            toast.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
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
            className="rounded-3xl border border-white/90 bg-white/85 p-5 shadow-[0_12px_32px_rgba(3,32,61,0.06)] backdrop-blur-xl transition hover:-translate-y-1 hover:border-[#639CC5]/40"
          >
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
              {k}
            </p>
            <p className="mt-1.5 text-3xl font-black text-[#03203D]">{v}</p>
          </div>
        ))}
      </div>

      <div className="inline-flex gap-2 rounded-2xl border border-white/90 bg-white/80 p-1.5 shadow-sm backdrop-blur-xl">
        <button
          onClick={() => setTab("inbox")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
            tab === "inbox"
              ? "bg-[#03203D] text-white shadow"
              : "text-[#03203D] hover:bg-white"
          }`}
        >
          <Inbox className="h-4 w-4" />
          Inbox ({counts.unread})
        </button>
        <button
          onClick={() => setTab("cms")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
            tab === "cms"
              ? "bg-[#03203D] text-white shadow"
              : "text-[#03203D] hover:bg-white"
          }`}
        >
          <Settings2 className="h-4 w-4" />
          Contact CMS
        </button>
      </div>

      {tab === "inbox" ? (
        <div className="space-y-4 rounded-3xl border border-white/90 bg-white/85 p-6 shadow-[0_18px_45px_rgba(3,32,61,0.08)] backdrop-blur-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name, email, subject..."
                className={`${inp} pl-11`}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(["all", "unread", "replied", "archived"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-bold capitalize transition hover:-translate-y-0.5 ${
                    filter === f
                      ? "bg-[#03203D] text-white shadow"
                      : "border border-slate-200 bg-white text-[#03203D] hover:border-[#639CC5]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {visible.map((m) => (
            <div
              key={m._id}
              className={`flex flex-col justify-between gap-5 rounded-3xl border border-[#639CC5]/25 bg-white/95 p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#03203D]/35 hover:shadow-[0_16px_36px_rgba(3,32,61,0.12)] xl:flex-row xl:items-center ${
                m.status === "unread" ? "border-l-4 border-l-[#639CC5]" : ""
              }`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-base font-extrabold text-[#03203D]">
                    {m.fullName}
                  </span>
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-bold capitalize ${
                      pill[m.status]
                    }`}
                  >
                    {m.status}
                  </span>
                  {fmt(m.createdAt) && (
                    <span className="text-xs font-medium text-slate-400">
                      {fmt(m.createdAt)}
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-[#03203D]/90">
                  {m.subject}
                </p>
                <p className="text-sm leading-relaxed text-slate-700">
                  {m.message}
                </p>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#639CC5]" />
                    {m.email}
                  </span>
                  {m.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#639CC5]" />
                      {m.phone}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={gmail(m.email, m.subject)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#639CC5]/35 bg-[#639CC5]/15 px-4 py-3 text-sm font-bold text-[#03203D] transition hover:-translate-y-0.5 hover:bg-[#639CC5] hover:text-white hover:shadow-md"
                >
                  <Reply className="h-4 w-4" />
                  Gmail
                </a>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(m.email);
                    note(true, `Copied ${m.email}`);
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-[#03203D] transition hover:-translate-y-0.5 hover:border-[#03203D]"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </button>
                <select
                  value={m.status}
                  onChange={(e) => setStatus(m._id, e.target.value as Status)}
                  className="rounded-2xl border-2 border-[#03203D]/15 bg-white px-4 py-3 text-sm font-bold text-[#03203D] outline-none transition hover:border-[#639CC5]"
                >
                  <option value="unread">Unread</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
                <button
                  onClick={() => remove(m._id)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700 transition hover:-translate-y-0.5 hover:bg-red-600 hover:text-white hover:shadow-md"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <form
          onSubmit={saveCms}
          className="grid gap-5 rounded-3xl border border-white/90 bg-white/85 p-6 shadow-[0_18px_45px_rgba(3,32,61,0.08)] backdrop-blur-2xl lg:grid-cols-12"
        >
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
                <label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#03203D] uppercase">
                  {k.includes("office") && (
                    <MapPin className="h-3.5 w-3.5 text-[#639CC5]" />
                  )}
                  {k.includes("Hours") && (
                    <Clock className="h-3.5 w-3.5 text-[#639CC5]" />
                  )}
                  {k.includes("map") && (
                    <Globe className="h-3.5 w-3.5 text-[#639CC5]" />
                  )}
                  {k}
                </label>
                <input
                  value={cms[k]}
                  onChange={(e) => setCms({ ...cms, [k]: e.target.value })}
                  className={inp}
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-extrabold text-[#03203D] uppercase">
                heroSubtitle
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
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#03203D] to-[#639CC5] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:opacity-95 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {busy ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}