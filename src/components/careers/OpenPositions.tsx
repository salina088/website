"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { ScrollReveal } from "../about/ScrollReveal";
import { RoleIconBadge } from "./RoleIconBadge";
import type { CareersRoleItem } from "../../lib/careerscontent";

interface JobOpening {
  id: string;
  code: string;
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  href: string;
}

const OPEN_ROLES: JobOpening[] = [
  {
    id: "frontend-developer",
    code: "SB-01",
    title: "Frontend Developer (React / Next.js)",
    department: "Engineering",
    location: "Butwal / Hybrid",
    type: "Full-Time",
    experience: "1–2 Years",
    summary:
      "Build responsive, accessible, high-craft web interfaces using React, Next.js, TypeScript, and Tailwind CSS.",
    responsibilities: [
      "Build modular UI components and clean responsive layouts from design specs.",
      "Integrate REST APIs and maintain predictable client-side state.",
      "Partner with designers and backend engineers on performance and UX polish.",
    ],
    requirements: [
      "Strong hands-on experience with React, Next.js, TypeScript, and Tailwind CSS.",
      "Keen eye for typography, spacing, and cross-device responsiveness.",
      "Familiarity with Git branching workflows and pull request reviews.",
    ],
    href: "/contact?role=frontend-developer",
  },
  {
    id: "fullstack-developer",
    code: "SB-02",
    title: "Full-Stack Web Developer",
    department: "Engineering",
    location: "Butwal / Hybrid",
    type: "Full-Time",
    experience: "1–3 Years",
    summary:
      "Develop end-to-end web applications spanning modern frontends, Node.js APIs, and database architectures.",
    responsibilities: [
      "Design and maintain scalable APIs, authentication flows, and database models.",
      "Build clean client-side interfaces and real-time application workflows.",
      "Deploy, monitor, and troubleshoot production cloud environments.",
    ],
    requirements: [
      "Experience with Node.js, TypeScript, React/Next.js, and MongoDB or PostgreSQL.",
      "Solid understanding of RESTful design, security hygiene, and Git.",
      "Strong debugging and collaborative problem-solving habits.",
    ],
    href: "/contact?role=fullstack-developer",
  },
  {
    id: "ui-ux-designer",
    code: "SB-03",
    title: "UI/UX & Brand Designer",
    department: "Design",
    location: "Butwal / Hybrid",
    type: "Full-Time",
    experience: "1+ Years",
    summary:
      "Design intuitive user journeys, cohesive design systems, and crisp brand visuals for web and mobile products.",
    responsibilities: [
      "Create wireframes, interactive prototypes, and scalable Figma component libraries.",
      "Collaborate closely with frontend developers for pixel-accurate implementation.",
      "Craft brand identities, editorial graphics, and marketing assets.",
    ],
    requirements: [
      "Strong portfolio showcasing modern web UI/UX and typography systems.",
      "Fluency in Figma and component-based design thinking.",
      "Clear communication and openness to iterative studio feedback.",
    ],
    href: "/contact?role=ui-ux-designer",
  },
  {
    id: "software-intern",
    code: "SB-04",
    title: "Software Engineering Intern",
    department: "Internship",
    location: "Butwal (On-Site)",
    type: "Internship",
    experience: "Freshers / Final Year",
    summary:
      "Kickstart your engineering career working alongside senior mentors on real client codebases and UI systems.",
    responsibilities: [
      "Assist in building UI sections, resolving bugs, and writing clean component code.",
      "Participate in daily standups, code reviews, and sprint planning.",
      "Document features and write structured test cases.",
    ],
    requirements: [
      "Foundational knowledge of HTML, CSS, JavaScript/TypeScript, and Git.",
      "Eagerness to learn fast, take constructive feedback, and write clean code.",
      "Pursuing or recently completed a degree in CS/IT or equivalent.",
    ],
    href: "/contact?role=software-intern",
  },
];

interface ApplyFormState {
  fullName: string;
  email: string;
  phone: string;
  portfolioUrl: string;
  coverNote: string;
}

const INITIAL_FORM: ApplyFormState = {
  fullName: "",
  email: "",
  phone: "",
  portfolioUrl: "",
  coverNote: "",
};

function formatModalDate(date = new Date()): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function hasMinDigits(phone: string, minDigits = 10): boolean {
  const digitsOnly = phone.replace(/\D/g, "");
  return (
    digitsOnly.length >= minDigits &&
    /^[+\d][\d\s()-]{8,24}$/.test(phone.trim())
  );
}

function validateApplyForm(form: ApplyFormState): string | null {
  if (form.fullName.trim().length < 2) {
    return "Please enter your full name (at least 2 characters).";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    return "Please enter a valid email address.";
  }
  if (!hasMinDigits(form.phone, 10)) {
    return "Please enter a valid phone number (at least 10 digits).";
  }
  if (form.portfolioUrl.trim()) {
    try {
      const parsed = new URL(form.portfolioUrl.trim());
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return "Portfolio/GitHub URL must start with http:// or https://.";
      }
    } catch {
      return "Please enter a valid portfolio/GitHub URL (e.g., https://github.com/username).";
    }
  }
  return null;
}

export function OpenPositions({ roles }: { roles: CareersRoleItem[] }) {
  const [mounted, setMounted] = useState(false);
  const [selectedDept, setSelectedDept] = useState("All");
  const [expandedId, setExpandedId] = useState<string | null>(
    "frontend-developer"
  );
  const [applyingRole, setApplyingRole] = useState<JobOpening | null>(null);
  const [appliedDate, setAppliedDate] = useState<string>(formatModalDate());
  const [formData, setFormData] = useState<ApplyFormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!applyingRole) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        setApplyingRole(null);
        setSubmittedId(null);
        setErrorMsg(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [applyingRole, submitting]);

  const publishedRoles: JobOpening[] = roles.map((role) => {
    const defaultRole = OPEN_ROLES.find((item) => item.id === role.id);
    return {
      ...(defaultRole ?? {
        experience: "",
        responsibilities: [],
        requirements: [],
        href: `/contact?role=${encodeURIComponent(role.id)}`,
      }),
      ...role,
    };
  });
  const departments = Array.from(
    new Set(publishedRoles.map((role) => role.department))
  );
  const filteredRoles =
    selectedDept === "All"
      ? publishedRoles
      : publishedRoles.filter((role) => role.department === selectedDept);

  const openApplyModal = (role: JobOpening) => {
    setApplyingRole(role);
    setAppliedDate(formatModalDate());
    setFormData(INITIAL_FORM);
    setSubmittedId(null);
    setErrorMsg(null);
  };

  const closeApplyModal = () => {
    setApplyingRole(null);
    setSubmittedId(null);
    setErrorMsg(null);
    setSubmitting(false);
  };

  const handleApplySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!applyingRole || submitting) return;

    const normalized: ApplyFormState = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      portfolioUrl: formData.portfolioUrl.trim(),
      coverNote: formData.coverNote.trim(),
    };

    const validationError = validateApplyForm(normalized);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roleId: applyingRole.id,
          roleCode: applyingRole.code,
          roleTitle: applyingRole.title,
          department: applyingRole.department,
          appliedDate,
          fullName: normalized.fullName,
          email: normalized.email,
          phone: normalized.phone,
          portfolioUrl: normalized.portfolioUrl,
          coverNote: normalized.coverNote,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.success === false) {
        setErrorMsg(
          typeof data?.message === "string" && data.message.trim()
            ? data.message
            : `Request failed (${res.status}). Check /api/careers/apply route.`
        );
        return;
      }

      setFormData(INITIAL_FORM);
      setSubmittedId(
        typeof data?.applicationId === "string" && data.applicationId.trim()
          ? data.applicationId
          : "CONFIRMED"
      );
    } catch {
      setErrorMsg(
        "Network error while submitting application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const modalContent = applyingRole ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10243d]/55 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          closeApplyModal();
        }
      }}
    >
      <div className="relative my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#83a9d7]/60 bg-[#ffffff] p-5 shadow-[0_24px_60px_rgba(16,36,61,0.25)] sm:p-7">
        {/* Modal Header with RoleIconBadge & Top-Right Date Pill */}
        <div className="flex items-start justify-between gap-3 border-b border-[#e2ebf5] pb-4">
          <div className="flex items-start gap-3">
            <RoleIconBadge
              title={applyingRole.title}
              department={applyingRole.department}
              active
            />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/55 bg-[#eef4fc] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#3569a6]">
                {applyingRole.code} · {applyingRole.department}
              </span>
              <h3
                id="apply-modal-title"
                className="mt-2 font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#10243d]"
              >
                Apply for {applyingRole.title}
              </h3>
              <p className="mt-1 text-xs text-[#64758a]">
                {applyingRole.location} · {applyingRole.type}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a9c4e3] bg-[#f7fafe] px-3 py-1 font-mono text-xs font-medium text-[#3569a6]">
              <Calendar className="h-3.5 w-3.5 text-[#3569a6]" />
              <span>{appliedDate}</span>
            </span>

            <button
              type="button"
              onClick={closeApplyModal}
              disabled={submitting}
              aria-label="Close application modal"
              className="cursor-pointer rounded-full border border-[#c6d8ec] p-2 text-[#64758a] transition hover:bg-[#eef4fc] hover:text-[#10243d] disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {submittedId ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eef4fc] text-[#3569a6]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="mt-4 text-lg font-bold text-[#10243d]">
              Application Confirmed
            </h4>
            <p className="mt-2 text-sm text-[#64758a]">
              Your application for{" "}
              <span className="font-semibold text-[#10243d]">
                {applyingRole.title}
              </span>{" "}
              has been saved to the database.
            </p>
            <p className="mt-1.5 font-mono text-xs text-[#537ca9]">
              Reference ID: {submittedId} · {appliedDate}
            </p>
            <button
              type="button"
              onClick={closeApplyModal}
              className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#10243d] px-6 py-2.5 text-sm font-semibold text-[#ffffff] transition hover:bg-[#0d2038]"
            >
              Done
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleApplySubmit}
            noValidate
            className="mt-4 space-y-3.5"
          >
            <div>
              <label
                htmlFor="apply-full-name"
                className="block text-xs font-semibold text-[#10243d]"
              >
                Full Name <span className="text-[#3569a6]">*</span>
              </label>
              <input
                id="apply-full-name"
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => {
                  if (errorMsg) setErrorMsg(null);
                  setFormData((prev) => ({
                    ...prev,
                    fullName: e.target.value,
                  }));
                }}
                placeholder="Your full name"
                className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm text-[#10243d] outline-none transition focus:border-[#3569a6] focus:bg-[#ffffff]"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="apply-email"
                  className="block text-xs font-semibold text-[#10243d]"
                >
                  Email Address <span className="text-[#3569a6]">*</span>
                </label>
                <input
                  id="apply-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => {
                    if (errorMsg) setErrorMsg(null);
                    setFormData((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }));
                  }}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm text-[#10243d] outline-none transition focus:border-[#3569a6] focus:bg-[#ffffff]"
                />
              </div>

              <div>
                <label
                  htmlFor="apply-phone"
                  className="block text-xs font-semibold text-[#10243d]"
                >
                  Phone Number <span className="text-[#3569a6]">*</span>
                </label>
                <input
                  id="apply-phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => {
                    if (errorMsg) setErrorMsg(null);
                    setFormData((prev) => ({
                      ...prev,
                      phone: e.target.value,
                    }));
                  }}
                  placeholder="98XXXXXXXX"
                  className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm text-[#10243d] outline-none transition focus:border-[#3569a6] focus:bg-[#ffffff]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="apply-portfolio"
                className="block text-xs font-semibold text-[#10243d]"
              >
                GitHub / Portfolio URL
              </label>
              <input
                id="apply-portfolio"
                type="url"
                value={formData.portfolioUrl}
                onChange={(e) => {
                  if (errorMsg) setErrorMsg(null);
                  setFormData((prev) => ({
                    ...prev,
                    portfolioUrl: e.target.value,
                  }));
                }}
                placeholder="https://github.com/username"
                className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm text-[#10243d] outline-none transition focus:border-[#3569a6] focus:bg-[#ffffff]"
              />
            </div>

            <div>
              <label
                htmlFor="apply-cover-note"
                className="block text-xs font-semibold text-[#10243d]"
              >
                Why are you a great fit?
              </label>
              <textarea
                id="apply-cover-note"
                rows={3}
                value={formData.coverNote}
                onChange={(e) => {
                  if (errorMsg) setErrorMsg(null);
                  setFormData((prev) => ({
                    ...prev,
                    coverNote: e.target.value,
                  }));
                }}
                placeholder="Share a brief note about your experience or projects..."
                className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm text-[#10243d] outline-none transition focus:border-[#3569a6] focus:bg-[#ffffff]"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={closeApplyModal}
                disabled={submitting}
                className="cursor-pointer rounded-xl border border-[#c6d8ec] bg-[#ffffff] px-4 py-2.5 text-xs font-semibold text-[#4c617a] transition hover:bg-[#f2f6fb] disabled:opacity-50 sm:text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#10243d] px-5 py-2.5 text-xs font-semibold text-[#ffffff] shadow-[0_10px_20px_rgba(16,36,61,0.16)] transition hover:bg-[#0d2038] disabled:opacity-60 sm:text-sm"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {submitting ? "Submitting..." : "Submit Application"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      <section
        id="open-positions"
        className="relative overflow-hidden border-b border-[#a9c4e3]/40 bg-gradient-to-b from-[#eef4fc]/65 via-[#f7f8fb] to-[#ffffff] py-16 sm:py-24"
      >
        <div className="pointer-events-none absolute top-20 right-1/4 h-80 w-80 rounded-full bg-[#83a9d7]/20 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-6xl px-6">
          <ScrollReveal variant="up" delayMs={60}>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/55 bg-[#ffffff] px-3.5 py-1 font-mono text-xs font-semibold tracking-[0.2em] text-[#537ca9] uppercase shadow-[0_6px_16px_rgba(16,36,61,0.04)]">
                <Sparkles className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>OPEN POSITIONS</span>
              </span>

              <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#10243d] sm:text-4xl">
                Current{" "}
                <span className="font-serif italic font-semibold text-[#3569a6]">
                  Opportunities
                </span>{" "}
                <span className="text-[#0d2038]">at SynthBit</span>
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#64758a] sm:text-base">
                Filter by team and inspect full role details before applying.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="up" delayMs={120}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              {["All", ...departments].map((dept) => {
                const active = selectedDept === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                      active
                        ? "bg-[#10243d] text-[#ffffff] shadow-[0_10px_22px_rgba(16,36,61,0.18)]"
                        : "border border-[#83a9d7]/55 bg-[#ffffff] text-[#4c617a] hover:border-[#3569a6] hover:bg-[#eef4fc] hover:text-[#10243d]"
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          <div className="mt-10 space-y-4">
            {filteredRoles.map((role, index) => {
              const isOpen = expandedId === role.id;

              return (
                <ScrollReveal
                  key={role.id}
                  variant="up"
                  delayMs={100 + index * 80}
                >
                  <article className="group overflow-hidden rounded-3xl border border-[#83a9d7]/50 bg-[#ffffff] shadow-[0_14px_36px_rgba(16,36,61,0.06)] transition-all duration-200 hover:border-[#3569a6]/70 hover:shadow-[0_20px_44px_rgba(16,36,61,0.1)]">
                    <div className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-4">
                        <RoleIconBadge
                          title={role.title}
                          department={role.department}
                          active={isOpen}
                        />

                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-[#10243d] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#ffffff]">
                              {role.code}
                            </span>
                            <span className="rounded-full border border-[#83a9d7]/55 bg-[#eef4fc] px-3 py-0.5 text-xs font-semibold text-[#3569a6]">
                              {role.department}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64758a]">
                              <MapPin className="h-3.5 w-3.5 text-[#3569a6]" />
                              <span>{role.location}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64758a]">
                              <Briefcase className="h-3.5 w-3.5 text-[#3569a6]" />
                              <span>{role.type}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64758a]">
                              <Clock className="h-3.5 w-3.5 text-[#3569a6]" />
                              <span>{role.experience}</span>
                            </span>
                          </div>

                          <h3 className="font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#10243d]">
                            {role.title}
                          </h3>

                          <p className="max-w-2xl text-sm leading-relaxed text-[#64758a]">
                            {role.summary}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col gap-2.5 sm:w-40">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isOpen ? null : role.id)
                          }
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#10243d] px-4 py-2.5 text-xs font-semibold text-[#ffffff] shadow-[0_10px_20px_rgba(16,36,61,0.16)] transition-all hover:bg-[#0d2038] sm:text-sm"
                        >
                          <span>{isOpen ? "Hide Details" : "Role Details"}</span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-[#a9c4e3]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-[#a9c4e3]" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openApplyModal(role)}
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#83a9d7]/70 bg-[#eef4fc] px-4 py-2 text-xs font-semibold text-[#10243d] transition-all hover:border-[#3569a6] hover:bg-[#e1eefc] sm:text-sm"
                        >
                          <Send className="h-3.5 w-3.5 text-[#3569a6]" />
                          <span>Apply</span>
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="border-t border-[#dce5f1] bg-gradient-to-br from-[#f7f8fb] to-[#eef4fc]/55 px-6 py-6">
                        <div className="grid gap-6 md:grid-cols-2">
                          <div className="rounded-2xl border border-[#83a9d7]/40 bg-[#ffffff] p-5">
                            <h4 className="font-mono text-xs font-semibold tracking-[0.18em] text-[#537ca9] uppercase">
                              WHAT YOU&apos;LL DO
                            </h4>
                            <ul className="mt-3.5 space-y-2.5">
                              {role.responsibilities.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4c617a] sm:text-sm"
                                >
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3569a6]" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-2xl border border-[#83a9d7]/40 bg-[#ffffff] p-5">
                            <h4 className="font-mono text-xs font-semibold tracking-[0.18em] text-[#537ca9] uppercase">
                              WHAT WE LOOK FOR
                            </h4>
                            <ul className="mt-3.5 space-y-2.5">
                              {role.requirements.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4c617a] sm:text-sm"
                                >
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4778ae]" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {mounted && modalContent ? createPortal(modalContent, document.body) : null}
    </>
  );
}