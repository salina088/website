"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MapPin,
  Phone,
  Send,
  User,
  X,
} from "lucide-react";

export interface TrainingProgramItem {
  id: string;
  title: string;
}

interface EnrollModalProps {
  program: TrainingProgramItem | null;
  onClose: () => void;
}

interface ConfirmationState {
  message: string;
  course: string;
  email: string;
  enrollmentId?: string;
}

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
};

export function EnrollModal({ program, onClose }: EnrollModalProps) {
  const [form, setForm] = useState(initialForm);
  const [mounted, setMounted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationState | null>(
    null
  );

  const formattedDate = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!program) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [program, onClose]);

  useEffect(() => {
    setError(null);
    setConfirmation(null);
  }, [program]);

  if (!program || !mounted || typeof document === "undefined") return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError(null);
    setConfirmation(null);

    try {
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          address: form.address,
          course: program.title,
          programId: program.id,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to submit application.");
      }

      setConfirmation({
        message: data.message || `You are enrolled in ${program.title}!`,
        course: program.title,
        email: form.email,
        enrollmentId: data.enrollmentId,
      });
      setForm(initialForm);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex h-dvh w-screen items-center justify-center overflow-hidden bg-[#10243d]/55 p-3 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#83a9d7]/60 bg-[#f7f9fc] p-4 shadow-[0_24px_60px_rgba(16,36,61,0.28)] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#83a9d7]/30 pb-2.5">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#83a9d7]/50 bg-[#eef4fc] text-[#3569a6]">
              <FileText className="h-3.5 w-3.5" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight text-[#10243d] sm:text-lg">
                Apply for Training
              </h2>
              <p className="mt-0.5 text-[11px] leading-snug text-[#64758a] sm:text-xs">
                Please fill out the form below to register for{" "}
                <strong className="font-semibold text-[#10243d]">
                  {program.title}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#83a9d7]/60 bg-[#ffffff] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#10243d]">
              <Calendar className="h-3 w-3 text-[#3569a6]" />
              {formattedDate}
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#83a9d7]/50 bg-[#ffffff] text-[#64758a] transition hover:bg-[#eef4fc] hover:text-[#10243d]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Confirmed Enrollment View */}
        {confirmation ? (
          <div className="mt-4 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-[#10243d]">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-emerald-900 sm:text-base">
                  Enrollment Confirmed
                </h3>
                <p className="text-xs leading-relaxed text-emerald-800">
                  {confirmation.message} Your registration for{" "}
                  <strong>{confirmation.course}</strong> has been saved to the
                  database, and confirmation details will be sent to{" "}
                  <strong>{confirmation.email}</strong>.
                </p>
                {confirmation.enrollmentId && (
                  <p className="pt-1 font-mono text-[11px] text-emerald-700">
                    Reference ID: {confirmation.enrollmentId}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-[#ffffff] shadow-[0_8px_20px_rgba(16,36,61,0.18)] transition hover:bg-[#0d2038]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#10243d]">
                <User className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Full name</span>
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Enter your full name"
                className="mt-1 w-full rounded-xl border border-[#83a9d7]/60 bg-[#ffffff] px-3 py-1.5 text-xs text-[#10243d] placeholder:text-[#94a3b8] focus:border-[#3569a6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#10243d]">
                <Mail className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Email address</span>
                <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-[#83a9d7]/60 bg-[#ffffff] px-3 py-1.5 text-xs text-[#10243d] placeholder:text-[#94a3b8] focus:border-[#3569a6] focus:outline-none sm:text-sm"
              />
              <p className="mt-0.5 text-[10px] text-[#64758a] sm:text-[11px]">
                We&apos;ll send confirmation and updates to this email
              </p>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#10243d]">
                <Phone className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Phone number</span>
                <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+977 98XXXXXXXX"
                className="mt-1 w-full rounded-xl border border-[#83a9d7]/60 bg-[#ffffff] px-3 py-1.5 text-xs text-[#10243d] placeholder:text-[#94a3b8] focus:border-[#3569a6] focus:outline-none sm:text-sm"
              />
              <p className="mt-0.5 text-[10px] text-[#64758a] sm:text-[11px]">
                Include area or country code for direct contact
              </p>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#10243d]">
                <MapPin className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Address</span>
                <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={2}
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Enter your full address (street, city, postal code)"
                className="mt-1 w-full resize-none rounded-xl border border-[#83a9d7]/60 bg-[#ffffff] px-3 py-1.5 text-xs text-[#10243d] placeholder:text-[#94a3b8] focus:border-[#3569a6] focus:outline-none sm:text-sm"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            {/* Info Box */}
            <div className="rounded-xl border border-[#83a9d7]/50 bg-[#eef4fc] px-3.5 py-2.5 text-xs text-[#10243d]">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#10243d]">
                <Clock className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>What happens next?</span>
              </p>
              <ol className="mt-1 space-y-0.5 text-[11px] leading-snug text-[#52607a]">
                <li>1. You&apos;ll receive a confirmation email within 24 hours</li>
                <li>2. Our team will review your application</li>
                <li>3. We&apos;ll contact you with further details about the training</li>
              </ol>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setForm(initialForm);
                  setError(null);
                }}
                className="rounded-xl border border-[#83a9d7]/60 bg-[#ffffff] px-4 py-1.5 text-xs font-semibold text-[#10243d] transition hover:bg-[#eef4fc] disabled:opacity-50"
              >
                Clear form
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#10243d] px-4 py-1.5 text-xs font-semibold text-[#ffffff] shadow-[0_8px_20px_rgba(16,36,61,0.18)] transition hover:bg-[#0d2038] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? "Submitting..." : "Submit Application"}</span>
              </button>
            </div>

            <p className="text-center text-[11px] text-[#64758a]">
              <span className="text-red-500">*</span> Required fields
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

export default EnrollModal;