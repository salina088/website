"use client";

import { useEffect, useState, type FormEvent } from "react";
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
  badge?: string;
}

interface EnrollModalProps {
  program: TrainingProgramItem | null;
  onClose: () => void;
}

interface FormValues {
  fullName: string;
  email: string;
  phone: string;
  address: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
}

const INITIAL_VALUES: FormValues = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
};

function formatDailyDate(): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
}

export function EnrollModal({ program, onClose }: EnrollModalProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [currentDate, setCurrentDate] = useState<string>(formatDailyDate);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<keyof FormValues, boolean>>({
    fullName: false,
    email: false,
    phone: false,
    address: false,
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!program) return;
    setValues(INITIAL_VALUES);
    setCurrentDate(formatDailyDate());
    setErrors({});
    setTouched({
      fullName: false,
      email: false,
      phone: false,
      address: false,
    });
    setSubmitted(false);
  }, [program]);

  if (!program) return null;

  const validate = (draft: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};

    const trimmedName = draft.fullName.trim();
    if (!trimmedName) {
      nextErrors.fullName = "Full name is required.";
    } else if (trimmedName.length < 2) {
      nextErrors.fullName = "Please enter at least 2 characters.";
    }

    const trimmedEmail = draft.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail) {
      nextErrors.email = "Email address is required.";
    } else if (!emailRegex.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    const trimmedPhone = draft.phone.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, "");
    if (!trimmedPhone) {
      nextErrors.phone = "Phone number is required.";
    } else if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      nextErrors.phone = "Enter a valid phone number (7–15 digits).";
    }

    const trimmedAddress = draft.address.trim();
    if (!trimmedAddress) {
      nextErrors.address = "Address is required.";
    } else if (trimmedAddress.length < 5) {
      nextErrors.address = "Please enter your street, city, or area.";
    }

    return nextErrors;
  };

  const handleFieldChange = (field: keyof FormValues, value: string) => {
    const updated = { ...values, [field]: value };
    setValues(updated);
    if (touched[field]) {
      const nextErrors = validate(updated);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleFieldBlur = (field: keyof FormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validate(values);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleClearForm = () => {
    setValues(INITIAL_VALUES);
    setCurrentDate(formatDailyDate());
    setErrors({});
    setTouched({
      fullName: false,
      email: false,
      phone: false,
      address: false,
    });
    setSubmitted(false);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      address: true,
    });
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enroll-modal-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-[#83a9d7]/65 bg-gradient-to-b from-[#ffffff] via-[#f7f8fb] to-[#eef4fc]/70 p-6 shadow-[0_24px_64px_rgba(16,36,61,0.22)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3 border-b border-[#dce5f1] pb-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#83a9d7]/50 bg-[#eef4fc] text-[#3569a6]">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="enroll-modal-title"
                className="font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#10243d] sm:text-2xl"
              >
                Apply for Training
              </h2>
              <p className="mt-1 text-xs text-[#64758a] sm:text-sm">
                Please fill out the form below to register for{" "}
                <strong className="font-semibold text-[#10243d]">
                  {program.title}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#83a9d7]/55 bg-[#eef4fc] px-3 py-1 font-mono text-[11px] font-semibold text-[#10243d] sm:inline-flex">
              <Calendar className="h-3.5 w-3.5 text-[#3569a6]" />
              <span>{currentDate}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close enrollment modal"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#83a9d7]/50 bg-[#ffffff] text-[#4c617a] transition-colors hover:border-[#3569a6] hover:bg-[#eef4fc] hover:text-[#10243d]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef4fc] text-[#15803d]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#10243d]">
              Application Received, {values.fullName.trim()}!
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#64758a]">
              We&apos;ve registered your interest in{" "}
              <strong className="text-[#10243d]">{program.title}</strong> on{" "}
              <strong className="text-[#10243d]">{currentDate}</strong> and
              will send updates to{" "}
              <strong className="text-[#10243d]">{values.email.trim()}</strong>.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleClearForm}
                className="rounded-xl border border-[#83a9d7]/65 bg-[#ffffff] px-4 py-2.5 text-sm font-semibold text-[#10243d] transition-colors hover:bg-[#eef4fc]"
              >
                Submit Another
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#10243d] px-6 py-2.5 text-sm font-semibold text-[#ffffff] shadow-[0_10px_22px_rgba(16,36,61,0.16)] transition-all hover:bg-[#0d2038]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {/* Full Name */}
            <div>
              <label
                htmlFor="enroll-fullname"
                className="flex items-center gap-1.5 text-xs font-bold text-[#10243d] sm:text-sm"
              >
                <User className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Full name</span>
                <span className="text-[#dc2626]">*</span>
              </label>
              <input
                id="enroll-fullname"
                type="text"
                value={values.fullName}
                onChange={(e) => handleFieldChange("fullName", e.target.value)}
                onBlur={() => handleFieldBlur("fullName")}
                placeholder="Enter your full name"
                aria-invalid={Boolean(errors.fullName)}
                className={`mt-1.5 w-full rounded-xl border bg-[#ffffff] px-3.5 py-2.5 text-sm text-[#10243d] placeholder:text-[#8fa0b5] focus:outline-none ${
                  errors.fullName
                    ? "border-[#dc2626] focus:border-[#dc2626]"
                    : "border-[#83a9d7]/60 focus:border-[#3569a6]"
                }`}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs font-medium text-[#dc2626]">
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="enroll-email"
                className="flex items-center gap-1.5 text-xs font-bold text-[#10243d] sm:text-sm"
              >
                <Mail className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Email address</span>
                <span className="text-[#dc2626]">*</span>
              </label>
              <input
                id="enroll-email"
                type="email"
                value={values.email}
                onChange={(e) => handleFieldChange("email", e.target.value)}
                onBlur={() => handleFieldBlur("email")}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className={`mt-1.5 w-full rounded-xl border bg-[#ffffff] px-3.5 py-2.5 text-sm text-[#10243d] placeholder:text-[#8fa0b5] focus:outline-none ${
                  errors.email
                    ? "border-[#dc2626] focus:border-[#dc2626]"
                    : "border-[#83a9d7]/60 focus:border-[#3569a6]"
                }`}
              />
              <p className="mt-1 text-xs text-[#64758a]">
                We&apos;ll send confirmation and updates to this email
              </p>
              {errors.email && (
                <p className="mt-0.5 text-xs font-medium text-[#dc2626]">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="enroll-phone"
                className="flex items-center gap-1.5 text-xs font-bold text-[#10243d] sm:text-sm"
              >
                <Phone className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Phone number</span>
                <span className="text-[#dc2626]">*</span>
              </label>
              <input
                id="enroll-phone"
                type="tel"
                value={values.phone}
                onChange={(e) => handleFieldChange("phone", e.target.value)}
                onBlur={() => handleFieldBlur("phone")}
                placeholder="+977 98XXXXXXXX"
                aria-invalid={Boolean(errors.phone)}
                className={`mt-1.5 w-full rounded-xl border bg-[#ffffff] px-3.5 py-2.5 text-sm text-[#10243d] placeholder:text-[#8fa0b5] focus:outline-none ${
                  errors.phone
                    ? "border-[#dc2626] focus:border-[#dc2626]"
                    : "border-[#83a9d7]/60 focus:border-[#3569a6]"
                }`}
              />
              <p className="mt-1 text-xs text-[#64758a]">
                Include area or country code for direct contact
              </p>
              {errors.phone && (
                <p className="mt-0.5 text-xs font-medium text-[#dc2626]">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="enroll-address"
                className="flex items-center gap-1.5 text-xs font-bold text-[#10243d] sm:text-sm"
              >
                <MapPin className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Address</span>
                <span className="text-[#dc2626]">*</span>
              </label>
              <textarea
                id="enroll-address"
                rows={3}
                value={values.address}
                onChange={(e) => handleFieldChange("address", e.target.value)}
                onBlur={() => handleFieldBlur("address")}
                placeholder="Enter your full address (street, city, postal code)"
                aria-invalid={Boolean(errors.address)}
                className={`mt-1.5 w-full rounded-xl border bg-[#ffffff] px-3.5 py-2.5 text-sm text-[#10243d] placeholder:text-[#8fa0b5] focus:outline-none ${
                  errors.address
                    ? "border-[#dc2626] focus:border-[#dc2626]"
                    : "border-[#83a9d7]/60 focus:border-[#3569a6]"
                }`}
              />
              {errors.address && (
                <p className="mt-1 text-xs font-medium text-[#dc2626]">
                  {errors.address}
                </p>
              )}
            </div>

            {/* What Happens Next Card */}
            <div className="rounded-2xl border border-[#83a9d7]/45 bg-[#eef4fc]/80 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#10243d] sm:text-sm">
                <Clock className="h-4 w-4 text-[#3569a6]" />
                <span>What happens next?</span>
              </div>
              <ol className="mt-2.5 space-y-1.5 text-xs text-[#4c617a] sm:text-sm">
                <li>
                  <span className="font-bold text-[#3569a6]">1.</span>{" "}
                  You&apos;ll receive a confirmation email within 24 hours
                </li>
                <li>
                  <span className="font-bold text-[#3569a6]">2.</span> Our
                  team will review your application
                </li>
                <li>
                  <span className="font-bold text-[#3569a6]">3.</span>{" "}
                  We&apos;ll contact you with further details about the training
                </li>
              </ol>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleClearForm}
                className="rounded-xl border border-[#83a9d7]/55 bg-[#ffffff] px-4 py-2.5 text-xs font-semibold text-[#4c617a] transition-colors hover:border-[#3569a6] hover:bg-[#eef4fc] hover:text-[#10243d] sm:text-sm"
              >
                Clear form
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#10243d] px-5 py-2.5 text-xs font-semibold text-[#ffffff] shadow-[0_10px_22px_rgba(16,36,61,0.18)] transition-all hover:bg-[#0d2038] sm:text-sm"
              >
                <Send className="h-4 w-4 text-[#a9c4e3]" />
                <span>Submit Application</span>
              </button>
            </div>

            <p className="text-center text-xs text-[#64758a]">
              <span className="font-bold text-[#dc2626]">*</span> Required
              fields
            </p>
          </form>
        )}
      </div>
    </div>
  );
}