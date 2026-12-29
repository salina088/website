"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Trash2, X } from "lucide-react";
import type { EnrollItem, EnrollStatus } from "../../../lib/enrollmentsvalidators";

export interface EnrollmentUpdatePayload {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  course: string;
  message: string;
  status: EnrollStatus;
  adminNotes: string;
}

interface EnrollmentsDrawerProps {
  item: EnrollItem | null;
  saving: boolean;
  onClose: () => void;
  onSave: (id: string, payload: EnrollmentUpdatePayload) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
}

const FALLBACK_STATUS_OPTIONS: EnrollStatus[] = [
  "new" as EnrollStatus,
  "contacted" as EnrollStatus,
  "enrolled" as EnrollStatus,
  "archived" as EnrollStatus,
];

function normalizeSnapshot(source: {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  course?: string;
  message?: string;
  status?: EnrollStatus;
  adminNotes?: string;
}): EnrollmentUpdatePayload {
  return {
    fullName: (source.fullName || "").trim(),
    email: (source.email || "").trim(),
    phone: (source.phone || "").trim(),
    address: (source.address || "").trim(),
    course: (source.course || "").trim(),
    message: (source.message || "").trim(),
    status: (source.status || "new") as EnrollStatus,
    adminNotes: source.adminNotes || "",
  };
}

export function EnrollmentsDrawer({
  item,
  saving,
  onClose,
  onSave,
  onDelete,
}: EnrollmentsDrawerProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [course, setCourse] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<EnrollStatus>("new" as EnrollStatus);
  const [adminNotes, setAdminNotes] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!item) return;
    setFullName(item.fullName || "");
    setEmail(item.email || "");
    setPhone(item.phone || "");
    setAddress(item.address || "");
    setCourse(item.course || "");
    setMessage(item.message || "");
    setStatus((item.status || "new") as EnrollStatus);
    setAdminNotes(item.adminNotes || "");
    setConfirmDelete(false);
  }, [item]);

  const initialSnapshot = useMemo(
    () => (item ? normalizeSnapshot(item) : null),
    [item]
  );

  const currentSnapshot = useMemo(
    () =>
      normalizeSnapshot({
        fullName,
        email,
        phone,
        address,
        course,
        message,
        status,
        adminNotes,
      }),
    [fullName, email, phone, address, course, message, status, adminNotes]
  );

  const isDirty = useMemo(() => {
    if (!initialSnapshot) return false;
    return (
      initialSnapshot.fullName !== currentSnapshot.fullName ||
      initialSnapshot.email !== currentSnapshot.email ||
      initialSnapshot.phone !== currentSnapshot.phone ||
      initialSnapshot.address !== currentSnapshot.address ||
      initialSnapshot.course !== currentSnapshot.course ||
      initialSnapshot.message !== currentSnapshot.message ||
      initialSnapshot.status !== currentSnapshot.status ||
      initialSnapshot.adminNotes !== currentSnapshot.adminNotes
    );
  }, [initialSnapshot, currentSnapshot]);

  if (!item) return null;

  const statusOptions: EnrollStatus[] = Array.from(
    new Set<EnrollStatus>([
      ...FALLBACK_STATUS_OPTIONS,
      ...(item.status ? [item.status] : []),
    ])
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!item || saving || !isDirty) return;
    await onSave(item._id, currentSnapshot);
  }

  async function handleConfirmDelete() {
    if (!item || saving) return;
    await onDelete(item._id);
    setConfirmDelete(false);
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#10243d] placeholder:text-slate-400 focus:border-[#3569a6] focus:outline-none";
  const labelClass =
    "block text-[10px] font-bold tracking-[0.08em] text-slate-500 uppercase";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-7 pt-6 pb-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.08em] text-slate-400 uppercase">
              <span>{isDirty ? "EDITING ENROLLMENT" : "EDIT ENROLLMENT"}</span>
              {isDirty && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700">
                  Unsaved changes
                </span>
              )}
            </div>
            <h2 className="mt-1 text-xl font-bold text-[#10243d]">
              {fullName || item.fullName}
            </h2>
            <p className="text-xs text-slate-500">{course || item.course}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-[#10243d]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 overflow-y-auto px-7 py-5">
          <form
            id="enrollment-drawer-form"
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Phone</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EnrollStatus)}
                  className={inputClass}
                >
                  {statusOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Course</label>
                <input
                  type="text"
                  required
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Student Message</label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="No message submitted"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Admin Notes</label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add internal notes..."
                className={inputClass}
              />
            </div>
          </form>

          {/* Delete Section */}
          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4">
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
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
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
                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleConfirmDelete}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {saving ? "Deleting..." : "Confirm Delete"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 px-7 py-4">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-[#10243d] transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="enrollment-drawer-form"
            disabled={saving || !isDirty}
            className={`rounded-xl px-5 py-2 text-xs font-semibold transition ${
              saving
                ? "bg-[#10243d]/80 text-white"
                : isDirty
                ? "bg-[#10243d] text-white hover:bg-[#0d2038]"
                : "cursor-not-allowed bg-slate-200 text-slate-500"
            }`}
          >
            {saving ? "Saving..." : isDirty ? "Save Changes" : "No Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EnrollmentsDrawer;