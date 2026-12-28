"use client";

import { Save, X } from "lucide-react";

export type ProjectEditDraft = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  details: string;
  status: string;
};

type Props = {
  draft: ProjectEditDraft;
  serviceOptions: string[];
  budgetOptions: string[];
  saving: boolean;
  onChange: (next: ProjectEditDraft) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
};

const fieldCls =
  "h-11 w-full rounded-xl border border-[#639CC5]/30 bg-[#F4F8FB] px-3.5 text-sm font-semibold text-[#03203D] outline-none focus:border-[#639CC5] focus:bg-white";

export function EditInquiryModal({
  draft,
  serviceOptions,
  budgetOptions,
  saving,
  onChange,
  onClose,
  onSubmit,
}: Props) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/20 p-4 backdrop-blur-[2px]"
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl space-y-4 rounded-3xl border border-[#639CC5]/30 bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-extrabold tracking-wider text-[#2B638E] uppercase">
              Edit Project Inquiry
            </p>
            <h3 className="text-xl font-black text-[#03203D]">
              {draft.fullName || "Project Inquiry"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
              Client Name
            </label>
            <input
              required
              value={draft.fullName}
              onChange={(e) => onChange({ ...draft, fullName: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
              Email
            </label>
            <input
              type="email"
              required
              value={draft.email}
              onChange={(e) => onChange({ ...draft, email: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
              Phone
            </label>
            <input
              value={draft.phone}
              onChange={(e) => onChange({ ...draft, phone: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
              Service (CMS)
            </label>
            <select
              value={draft.service}
              onChange={(e) => onChange({ ...draft, service: e.target.value })}
              className={fieldCls}
            >
              {serviceOptions.map((srv) => (
                <option key={srv} value={srv}>
                  {srv}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
              Budget (CMS)
            </label>
            <select
              value={draft.budget}
              onChange={(e) => onChange({ ...draft, budget: e.target.value })}
              className={fieldCls}
            >
              {budgetOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-extrabold text-[#03203D] uppercase">
              Project Brief
            </label>
            <textarea
              rows={4}
              required
              value={draft.details}
              onChange={(e) => onChange({ ...draft, details: e.target.value })}
              className="w-full rounded-xl border border-[#639CC5]/30 bg-[#F4F8FB] p-4 text-sm font-semibold text-[#03203D] outline-none focus:border-[#639CC5] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-extrabold text-[#03203D] hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#03203D] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#174673] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}