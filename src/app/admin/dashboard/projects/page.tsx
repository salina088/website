"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Mail, Trash2, Save, RefreshCw, Copy, Reply, ExternalLink, FolderKanban, Settings2, Pencil, X, Phone, Layers } from "lucide-react";
import { TablePagination } from "../contact/TablePagination";

type Inquiry = { _id: string; clientName: string; email: string; phone?: string; service: string; budget: string; brief: string; createdAt?: string };
type CMS = { heroBadge: string; heroTitle: string; heroSubtitle: string; submitLabel: string; successMessage: string; minDetailsChars: number; servicesCsv: string; budgetsCsv: string };
type Draft = Omit<Inquiry, "createdAt"> & { phone: string };
type Errs = Record<string, string>;

const DEF_SERVICES = ["Web Development", "Mobile App Development", "UI/UX Design", "Digital Marketing", "Others"];
const DEF_BUDGETS = ["NPR 5,000 - 10,000", "NPR 10,000 - 25,000", "NPR 25,000 - 50,000", "NPR 50,000+", "Not Sure Yet"];
const INIT_CMS: CMS = {
  heroBadge: "START A PROJECT", heroTitle: "Let's Build Something Scalable Together",
  heroSubtitle: "Share your project requirements, timeline, and goals—our engineering team will get back to you.",
  submitLabel: "Submit Project Inquiry", successMessage: "Thanks! We received your project inquiry.", minDetailsChars: 20,
  servicesCsv: DEF_SERVICES.join(" | "), budgetsCsv: DEF_BUDGETS.join(" | "),
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inp = "w-full rounded-xl border border-[#639CC5]/35 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#03203D] outline-none focus:border-[#639CC5]";

const parseList = (v: unknown, fb: string[]) => {
  const arr = (Array.isArray(v) ? v.map(String) : typeof v === "string" ? [v] : [])
    .flatMap((s) => s.split(/\s*(?:\||;|\n)\s*|,(?=\s*[A-Za-z])/).map((x) => x.trim()))
    .filter(Boolean);
  return arr.length ? Array.from(new Set(arr)) : fb;
};
const withNotSure = (b: string[]) => (b.some((x) => x.toLowerCase() === "not sure yet") ? b : [...b, "Not Sure Yet"]);
const reqInquiry = (id: string, init: RequestInit) =>
  fetch(`/api/admin/project-inquiries/${id}`, init).then((r) => (r.status === 404 || r.status === 405 ? fetch(`/api/admin/submissions/projects/${id}`, init) : r));
const gmail = (to: string, svc: string) => `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to, su: `Re: ${svc} Inquiry` })}`;
const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";

export default function AdminProjectsPage() {
  const [tab, setTab] = useState<"inquiries" | "cms">("inquiries");
  const [cms, setCms] = useState<CMS>(INIT_CMS);
  const [cmsErr, setCmsErr] = useState<Errs>({});
  const [items, setItems] = useState<Inquiry[]>([]);
  const [svcFilter, setSvcFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftErr, setDraftErr] = useState<Errs>({});
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = (ok: boolean, text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ ok, text });
    timer.current = setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    setBusy(true);
    try {
      const [cRes, sRes] = await Promise.all([
        fetch("/api/admin/content?key=start-project-page", { credentials: "include", cache: "no-store" }),
        fetch("/api/admin/submissions", { credentials: "include", cache: "no-store" }),
      ]);
      if (cRes.ok) {
        const p = (await cRes.json())?.data?.payload;
        if (p) {
          setCms({
            heroBadge: String(p.heroBadge ?? p.badge ?? INIT_CMS.heroBadge),
            heroTitle: String(p.heroTitle ?? p.title ?? INIT_CMS.heroTitle),
            heroSubtitle: String(p.heroSubtitle ?? p.subtitle ?? INIT_CMS.heroSubtitle),
            submitLabel: String(p.submitLabel ?? INIT_CMS.submitLabel),
            successMessage: String(p.successMessage ?? INIT_CMS.successMessage),
            minDetailsChars: Math.max(1, Number(p.minDetailsChars) || 20),
            servicesCsv: parseList(p.services ?? p.servicesCsv, DEF_SERVICES).join(" | "),
            budgetsCsv: withNotSure(parseList(p.budgets ?? p.budgetsCsv, DEF_BUDGETS)).join(" | "),
          });
        }
      }
      if (sRes.ok) {
        const j = await sRes.json();
        const raw = j?.data?.projectInquiries ?? j?.data?.projects ?? j?.data?.inquiries ?? [];
        setItems(Array.isArray(raw) ? raw.map((r: Record<string, unknown>) => ({
          _id: String(r._id ?? r.id ?? ""),
          clientName: String(r.clientName ?? r.fullName ?? r.name ?? "Unnamed"),
          email: String(r.email ?? ""),
          phone: r.phone ? String(r.phone) : undefined,
          service: String(r.service ?? DEF_SERVICES[0]),
          budget: String(r.budget ?? "Not Sure Yet"),
          brief: String(r.brief ?? r.details ?? r.message ?? ""),
          createdAt: r.createdAt ? String(r.createdAt) : undefined,
        })) : []);
      }
    } finally { setBusy(false); }
  };

  useEffect(() => {
    load();
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []);

  const services = useMemo(() => parseList(cms.servicesCsv, DEF_SERVICES), [cms.servicesCsv]);
  const budgets = useMemo(() => withNotSure(parseList(cms.budgetsCsv, DEF_BUDGETS)), [cms.budgetsCsv]);
  const filterServices = useMemo(() => Array.from(new Set([...services, ...items.map((i) => i.service).filter(Boolean)])), [services, items]);
  const visible = useMemo(() => items.filter((i) => svcFilter === "all" || i.service === svcFilter), [items, svcFilter]);
  const paginated = useMemo(() => visible.slice((page - 1) * pageSize, page * pageSize), [visible, page, pageSize]);

  const saveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errs = {};
    if (!cms.heroBadge.trim()) errs.heroBadge = "Required";
    if (!cms.heroTitle.trim()) errs.heroTitle = "Required";
    if (!cms.heroSubtitle.trim()) errs.heroSubtitle = "Required";
    if (!cms.submitLabel.trim()) errs.submitLabel = "Required";
    if (!cms.successMessage.trim()) errs.successMessage = "Required";
    if (cms.minDetailsChars < 1) errs.minDetailsChars = "Min 1";
    if (!services.length) errs.servicesCsv = "Add 1+ service";
    if (!budgets.length) errs.budgetsCsv = "Add 1+ budget";
    setCmsErr(errs);
    if (Object.keys(errs).length) return notify(false, "Fix CMS fields.");

    setBusy(true);
    const payload = { ...cms, badge: cms.heroBadge.trim(), title: cms.heroTitle.trim(), subtitle: cms.heroSubtitle.trim(), services, budgets };
    const r = await fetch("/api/admin/content", {
      method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "start-project-page", payload }),
    });
    setBusy(false);
    notify(r.ok, r.ok ? "CMS saved & synced!" : "Failed to save CMS.");
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const errs: Errs = {};
    if (draft.clientName.trim().length < 2) errs.clientName = "Min 2 chars";
    if (!EMAIL_RE.test(draft.email.trim())) errs.email = "Invalid email";
    if (draft.phone.trim() && draft.phone.trim().length < 7) errs.phone = "Min 7 digits";
    if (!draft.service.trim()) errs.service = "Required";
    if (!draft.budget.trim()) errs.budget = "Required";
    if (draft.brief.trim().length < Math.min(cms.minDetailsChars, 20)) errs.brief = "Brief too short";
    setDraftErr(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    const body = { ...draft, clientName: draft.clientName.trim(), fullName: draft.clientName.trim(), email: draft.email.trim(), brief: draft.brief.trim(), details: draft.brief.trim(), phone: draft.phone.trim() || undefined };
    const r = await reqInquiry(draft._id, { method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false);
    if (!r.ok) return notify(false, "Update failed.");
    setItems((prev) => prev.map((x) => (x._id === draft._id ? { ...x, ...body } : x)));
    setDraft(null);
    notify(true, "Inquiry updated.");
  };

  const copyEmail = async (email: string) => {
    try { await navigator.clipboard?.writeText(email); notify(true, `Copied ${email}`); }
    catch { notify(false, "Copy failed."); }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete permanently?")) return;
    setBusy(true);
    const r = await reqInquiry(id, { method: "DELETE", credentials: "include" });
    setBusy(false);
    if (r.ok) { setItems((prev) => prev.filter((x) => x._id !== id)); notify(true, "Deleted."); }
    else notify(false, "Delete failed.");
  };

  const errTxt = (k: string, map: Errs) => map[k] && <p className="mt-1 text-xs font-bold text-red-600">{map[k]}</p>;

  return (
    <div className="min-h-screen space-y-5 bg-gradient-to-br from-[#e7f1fa] via-[#f4f9fe] to-white p-5 sm:p-7">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#639CC5]/25 bg-white p-6">
        <div>
          <h1 className="text-2xl font-black text-[#03203D]">Project Inquiries &amp; Start Project CMS</h1>
          <p className="text-sm text-slate-600">Synced with <code className="font-bold text-[#03203D]">/start-project</code>.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" disabled={busy} onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-[#639CC5]/35 bg-white px-4 py-2.5 text-sm font-bold text-[#03203D] disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> Refresh
          </button>
          <a href="/start-project" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#03203D] px-4 py-2.5 text-sm font-bold text-white">
            <ExternalLink className="h-4 w-4" /> Preview
          </a>
        </div>
      </header>

      {toast && <div className={`rounded-2xl border px-4 py-3 text-sm font-bold ${toast.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-800"}`}>{toast.text}</div>}

      <div className="inline-flex gap-2 rounded-2xl border border-[#639CC5]/25 bg-white p-1.5">
        <button type="button" onClick={() => setTab("inquiries")} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold ${tab === "inquiries" ? "bg-[#03203D] text-white" : "text-[#03203D]"}`}><FolderKanban className="h-4 w-4" /> Inquiries ({items.length})</button>
        <button type="button" onClick={() => setTab("cms")} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold ${tab === "cms" ? "bg-[#03203D] text-white" : "text-[#03203D]"}`}><Settings2 className="h-4 w-4" /> CMS Editor</button>
      </div>

      {tab === "inquiries" ? (
        <section className="space-y-4 rounded-3xl border border-[#639CC5]/25 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-[#03203D]">Client Briefs</h2>
            <select value={svcFilter} onChange={(e) => { setSvcFilter(e.target.value); setPage(1); }} className="rounded-xl border border-[#639CC5]/35 bg-[#f4f9fe] px-3.5 py-2 text-sm font-bold text-[#03203D]">
              <option value="all">All Services</option>
              {filterServices.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#639CC5]/30">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="bg-[#eef5fc] text-xs font-black text-[#03203D] uppercase">
                <tr><th className="px-4 py-3">Client</th><th className="px-4 py-3">Service &amp; Brief</th><th className="px-4 py-3">Budget</th><th className="px-4 py-3">Date</th><th className="px-4 py-3 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginated.map((row) => (
                  <tr key={row._id} className="align-top hover:bg-[#f4f9fe]">
                    <td className="px-4 py-4">
                      <div className="flex items-start gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e6f0f8] text-xs font-black text-[#03203D]">{initials(row.clientName)}</span>
                        <div>
                          <div className="font-black text-[#03203D]">{row.clientName}</div>
                          <a href={`mailto:${row.email}`} className="flex items-center gap-1 text-xs text-slate-600 hover:text-[#03203D]"><Mail className="h-3 w-3 text-[#639CC5]" />{row.email}</a>
                          {row.phone && <div className="flex items-center gap-1 text-xs text-slate-500"><Phone className="h-3 w-3 text-[#639CC5]" />{row.phone}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="max-w-md px-4 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#edf5fc] px-2.5 py-0.5 text-xs font-extrabold text-[#03203D]"><Layers className="h-3 w-3" />{row.service}</span>
                      <p className="mt-1.5 whitespace-pre-line text-slate-700">{row.brief}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-bold text-[#03203D]">{row.budget}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs font-bold text-slate-500">{row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <div className="inline-flex gap-1.5">
                        <button type="button" disabled={busy} onClick={() => { setDraftErr({}); setDraft({ ...row, phone: row.phone ?? "" }); }} className="inline-flex items-center gap-1 rounded-lg bg-[#e6f0f8] px-2.5 py-1.5 text-xs font-extrabold text-[#03203D] hover:bg-[#03203D] hover:text-white disabled:opacity-60"><Pencil className="h-3.5 w-3.5" />Edit</button>
                        <a href={gmail(row.email, row.service)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#03203D]"><Reply className="h-3.5 w-3.5" />Gmail</a>
                        <button type="button" onClick={() => copyEmail(row.email)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#03203D]"><Copy className="h-3.5 w-3.5" />Copy</button>
                        <button type="button" disabled={busy} onClick={() => remove(row._id)} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-600 hover:text-white disabled:opacity-60"><Trash2 className="h-3.5 w-3.5" />Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination page={page} pageSize={pageSize} totalItems={visible.length} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </section>
      ) : (
        <form onSubmit={saveCms} noValidate className="grid gap-4 rounded-3xl border border-[#639CC5]/25 bg-white p-6 sm:grid-cols-2">
          {(["heroBadge", "heroTitle", "submitLabel", "successMessage", "servicesCsv", "budgetsCsv"] as const).map((k) => (
            <div key={k}>
              <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">{k}</label>
              <input value={cms[k]} onChange={(e) => setCms({ ...cms, [k]: e.target.value })} className={inp} />
              {errTxt(k, cmsErr)}
            </div>
          ))}
          <div>
            <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">Min Details Chars</label>
            <input type="number" min={1} value={cms.minDetailsChars} onChange={(e) => setCms({ ...cms, minDetailsChars: Number(e.target.value) || 1 })} className={inp} />
            {errTxt("minDetailsChars", cmsErr)}
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">Hero Subtitle</label>
            <textarea rows={3} value={cms.heroSubtitle} onChange={(e) => setCms({ ...cms, heroSubtitle: e.target.value })} className={inp} />
            {errTxt("heroSubtitle", cmsErr)}
          </div>
          <div className="flex justify-end sm:col-span-2">
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#03203D] px-5 py-3 text-sm font-extrabold text-white disabled:opacity-60"><Save className="h-4 w-4" />Save CMS</button>
          </div>
        </form>
      )}

      {draft && (
        <div onClick={() => setDraft(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/20 p-4 backdrop-blur-[2px]">
          <form onSubmit={saveEdit} noValidate onClick={(e) => e.stopPropagation()} className="w-full max-w-lg space-y-3.5 rounded-3xl border border-[#639CC5]/30 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b pb-2.5">
              <h3 className="text-lg font-black text-[#03203D]">Edit {draft.clientName}</h3>
              <button type="button" onClick={() => setDraft(null)}><X className="h-5 w-5 text-slate-500" /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="text-xs font-bold uppercase">Client</label><input value={draft.clientName} onChange={(e) => setDraft({ ...draft, clientName: e.target.value })} className={inp} />{errTxt("clientName", draftErr)}</div>
              <div><label className="text-xs font-bold uppercase">Email</label><input value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className={inp} />{errTxt("email", draftErr)}</div>
              <div><label className="text-xs font-bold uppercase">Phone</label><input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className={inp} />{errTxt("phone", draftErr)}</div>
              <div><label className="text-xs font-bold uppercase">Service</label><select value={draft.service} onChange={(e) => setDraft({ ...draft, service: e.target.value })} className={inp}>{Array.from(new Set([...services, draft.service])).map((s) => <option key={s}>{s}</option>)}</select>{errTxt("service", draftErr)}</div>
              <div className="sm:col-span-2"><label className="text-xs font-bold uppercase">Budget</label><select value={draft.budget} onChange={(e) => setDraft({ ...draft, budget: e.target.value })} className={inp}>{Array.from(new Set([...budgets, draft.budget])).map((b) => <option key={b}>{b}</option>)}</select>{errTxt("budget", draftErr)}</div>
              <div className="sm:col-span-2"><label className="text-xs font-bold uppercase">Brief</label><textarea rows={4} value={draft.brief} onChange={(e) => setDraft({ ...draft, brief: e.target.value })} className={inp} />{errTxt("brief", draftErr)}</div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setDraft(null)} className="rounded-xl border px-4 py-2 text-sm font-bold text-[#03203D]">Cancel</button>
              <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#03203D] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"><Save className="h-4 w-4" />Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}