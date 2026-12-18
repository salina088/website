"use client";

import React, { useEffect, useState } from "react";
import { Trash2, X } from "lucide-react";
import type { EnrollItem, EnrollStatus } from "../../../lib/enrollmentsvalidators";

interface EnrollmentsDrawerProps {
  item: EnrollItem | null;
  saving: boolean;
  onClose: () => void;
  onSave: (
    id: string,
    payload: { status: EnrollStatus; adminNotes: string }
  ) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
}

const FALLBACK_STATUS_OPTIONS = ["new", "contacted", "enrolled", "archived"] as const;

export function EnrollmentsDrawer({
  item,
  saving,
  onClose,
  onSave,
  onDelete,
}: EnrollmentsDrawerProps) {
  const [status, setStatus] = useState<EnrollStatus>("new" as EnrollStatus);
  const [adminNotes, setAdminNotes] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!item) return;
    setStatus((item.status || "new") as EnrollStatus);
    setAdminNotes(item.adminNotes || "");
    setConfirmDelete(false);
  }, [item]);

  if (!item) return null;

  const statusOptions: EnrollStatus[] = Array.from(
    new Set<EnrollStatus>([
      ...(FALLBACK_STATUS_OPTIONS as unknown as EnrollStatus[]),
      ...(item.status ? [item.status] : []),
    ])
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!item || saving) return;
    await onSave(item._id, { status, adminNotes });
  }

  async function handleConfirmDelete() {
    if (!item || saving) return;
    await onDelete(item._id);
    setConfirmDelete(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#10243d]/45 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-5 overflow-y-auto pr-1">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-bold text-[#10243d]">
                {item.fullName}
              </h2>
              <p className="text-xs text-slate-500">{item.course}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-[#10243d]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <dl className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <div>
              <dt className="font-semibold text-slate-500">Email</dt>
              <dd className="text-[#10243d]">{item.email || "—"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Phone</dt>
              <dd className="text-[#10243d]">{item.phone || "—"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Address</dt>
              <dd className="text-[#10243d]">{item.address || "—"}</dd>
            </div>
            {item.message && (
              <div>
                <dt className="font-semibold text-slate-500">Message</dt>
                <dd className="text-[#10243d]">{item.message}</dd>
              </div>
            )}
          </dl>

          <form id="enrollment-drawer-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#10243d]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EnrollStatus)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#10243d] focus:border-[#3569a6] focus:outline-none"
              >
                {statusOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243d]">
                Admin Notes
              </label>
              <textarea
                rows={4}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add internal notes..."
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#10243d] focus:border-[#3569a6] focus:outline-none"
              />
            </div>
          </form>

          {/* Delete Section */}
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
            {!confirmDelete ? (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-red-900">
                    Delete enrollment
                  </p>
                  <p className="text-[11px] text-red-700">
                    Permanently removes this record from the database.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-red-900">
                  Confirm delete for {item.fullName}?
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleConfirmDelete}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {saving ? "Deleting..." : "Confirm Delete"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-[#10243d] hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="enrollment-drawer-form"
            disabled={saving}
            className="rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d2038] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </aside>
    </div>
  );
}

export default EnrollmentsDrawer;