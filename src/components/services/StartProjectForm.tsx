"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Check,
} from "lucide-react";
import {
  DEFAULT_START_PROJECT_CMS,
  mergeStartProjectCms,
  type StartProjectCmsPayload,
} from "@/lib/startProjectCms";

interface FormValues {
  fullName: string;
  email: string;
  service: string;
  budget: string;
  details: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  service?: string;
  budget?: string;
  details?: string;
}

interface StartProjectFormProps {
  cms?: StartProjectCmsPayload;
}

function isMeaningfulText(text: string): boolean {
  const words = text
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, ""))
    .filter(Boolean);

  if (words.length < 4) return false;

  const validWords = words.filter(
    (w) =>
      w.length >= 2 &&
      /[aeiouyAEIOUY]/.test(w) &&
      !/(.)\1{3,}/i.test(w)
  );

  return validWords.length >= 3;
}

export default function StartProjectForm({ cms }: StartProjectFormProps) {
  const content = useMemo(() => mergeStartProjectCms(cms), [cms]);

  const validServices = useMemo(
    () =>
      content.services.length
        ? content.services
        : DEFAULT_START_PROJECT_CMS.services,
    [content.services]
  );

  const validBudgets = useMemo(
    () =>
      content.budgets.length
        ? content.budgets
        : DEFAULT_START_PROJECT_CMS.budgets,
    [content.budgets]
  );

  const servicesKey = validServices.join("\u0000");
  const budgetsKey = validBudgets.join("\u0000");
  const minDetailsChars = content.minDetailsChars || 20;

  const [formData, setFormData] = useState<FormValues>(() => ({
    fullName: "",
    email: "",
    service: validServices[0],
    budget: validBudgets[0],
    details: "",
  }));

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"service" | "budget" | null>(
    null
  );
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const serviceRef = useRef<HTMLDivElement>(null);
  const budgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFormData((prev) => {
      const nextService = validServices.includes(prev.service)
        ? prev.service
        : validServices[0];
      const nextBudget = validBudgets.includes(prev.budget)
        ? prev.budget
        : validBudgets[0];

      if (nextService === prev.service && nextBudget === prev.budget) {
        return prev;
      }

      return {
        ...prev,
        service: nextService,
        budget: nextBudget,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [servicesKey, budgetsKey]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        serviceRef.current &&
        !serviceRef.current.contains(target) &&
        budgetRef.current &&
        !budgetRef.current.contains(target)
      ) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const validateField = (name: keyof FormValues, value: string): string => {
    const trimmed = value.trim();

    if (name === "fullName") {
      if (!trimmed) return "Full name is required.";
      if (trimmed.length < 3) return "Name must be at least 3 characters.";
      if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
        return "Name should contain only letters and spaces.";
      }
      if (!/[aeiouyAEIOUY]/.test(trimmed)) {
        return "Please enter a valid full name.";
      }
    }

    if (name === "email") {
      if (!trimmed) return "Work email is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
        return "Please enter a valid email address (e.g., name@domain.com).";
      }
    }

    if (name === "service" && !validServices.includes(value)) {
      return "Please select a valid service.";
    }

    if (name === "budget" && !validBudgets.includes(value)) {
      return "Please select a valid budget range.";
    }

    if (name === "details") {
      if (!trimmed) return "Project details are required.";
      if (trimmed.length < minDetailsChars) {
        return `Please write at least ${minDetailsChars} characters (${trimmed.length}/${minDetailsChars}).`;
      }
      if (!isMeaningfulText(trimmed)) {
        return "Please write a clear description of your project (at least 4 real words).";
      }
    }

    return "";
  };

  const validateAll = (): boolean => {
    const newErrors: FormErrors = {};
    (Object.keys(formData) as (keyof FormValues)[]).forEach((key) => {
      const errorMsg = validateField(key, formData[key]);
      if (errorMsg) newErrors[key] = errorMsg;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const fieldName = name as keyof FormValues;

    setFormData((prev) => ({ ...prev, [fieldName]: value }));

    if (errors[fieldName]) {
      setErrors((prev) => ({
        ...prev,
        [fieldName]: validateField(fieldName, value),
      }));
    }
  };

  const handleSelectOption = (
    fieldName: "service" | "budget",
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
    setOpenDropdown(null);
    setErrors((prev) => ({
      ...prev,
      [fieldName]: validateField(fieldName, value),
    }));
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const fieldName = e.target.name as keyof FormValues;
    setErrors((prev) => ({
      ...prev,
      [fieldName]: validateField(fieldName, formData[fieldName]),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (!validateAll()) {
      setStatus({
        type: "error",
        text: "Please fix the highlighted fields before submitting.",
      });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          service: formData.service,
          budget: formData.budget,
          details: formData.details.trim(),
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("API route /api/projects did not return JSON.");
      }

      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setStatus({
          type: "error",
          text: data.message || "Validation failed. Please check your inputs.",
        });
      } else {
        setStatus({
          type: "success",
          text: data.message || content.successMessage,
        });
        setErrors({});
        setFormData({
          fullName: "",
          email: "",
          service: validServices[0],
          budget: validBudgets[0],
          details: "",
        });
      }
    } catch (err) {
      console.error("Submit error:", err);
      setStatus({
        type: "error",
        text: "Server connection error. Check your terminal for details.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-[#5b6ee1]/15 bg-white p-6 shadow-[0_12px_36px_rgba(91,110,225,0.08)] sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="fullName"
            className="mb-1.5 block text-sm font-semibold text-[#182033]"
          >
            {content.fullNameLabel}
          </label>
          <input
            id="fullName"
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder={content.fullNamePlaceholder}
            className={`w-full rounded-xl border px-4 py-2.5 text-[15px] text-[#182033] outline-none transition ${
              errors.fullName
                ? "border-red-400 bg-red-50/40 focus:border-red-500"
                : "border-[#5b6ee1]/20 bg-[#f8f9ff]/50 focus:border-[#5b6ee1] focus:bg-white"
            }`}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-semibold text-[#182033]"
          >
            {content.emailLabel}
          </label>
          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder={content.emailPlaceholder}
            className={`w-full rounded-xl border px-4 py-2.5 text-[15px] text-[#182033] outline-none transition ${
              errors.email
                ? "border-red-400 bg-red-50/40 focus:border-red-500"
                : "border-[#5b6ee1]/20 bg-[#f8f9ff]/50 focus:border-[#5b6ee1] focus:bg-white"
            }`}
          />
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div ref={serviceRef} className="relative">
          <label
            id="service-label"
            className="mb-1.5 block text-sm font-semibold text-[#182033]"
          >
            {content.serviceLabel}
          </label>
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={openDropdown === "service"}
            aria-labelledby="service-label"
            onClick={() =>
              setOpenDropdown((prev) =>
                prev === "service" ? null : "service"
              )
            }
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-2.5 text-left text-[15px] font-medium text-[#182033] outline-none transition ${
              openDropdown === "service"
                ? "border-[#5b6ee1] bg-white ring-2 ring-[#5b6ee1]/15"
                : "border-[#5b6ee1]/20 bg-[#f8f9ff]/50 hover:border-[#5b6ee1]/50 focus:border-[#5b6ee1] focus:bg-white"
            }`}
          >
            <span className="truncate">{formData.service}</span>
            <ChevronDown
              className={`ml-2 h-4 w-4 shrink-0 text-[#52607a] transition-transform duration-200 ${
                openDropdown === "service" ? "rotate-180 text-[#5b6ee1]" : ""
              }`}
            />
          </button>

          {openDropdown === "service" && (
            <ul
              role="listbox"
              aria-labelledby="service-label"
              className="absolute right-0 left-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-[#5b6ee1]/25 bg-white py-1.5 shadow-[0_14px_32px_rgba(24,32,51,0.14)]"
            >
              {validServices.map((item) => {
                const isSelected = formData.service === item;
                return (
                  <li key={item} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => handleSelectOption("service", item)}
                      className={`flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-[15px] transition-colors ${
                        isSelected
                          ? "bg-[#5b6ee1]/10 font-semibold text-[#5b6ee1]"
                          : "font-medium text-[#182033] hover:bg-[#f8f9ff]"
                      }`}
                    >
                      <span>{item}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[#5b6ee1]" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {errors.service && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.service}
            </p>
          )}
        </div>

        <div ref={budgetRef} className="relative">
          <label
            id="budget-label"
            className="mb-1.5 block text-sm font-semibold text-[#182033]"
          >
            {content.budgetLabel}
          </label>
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={openDropdown === "budget"}
            aria-labelledby="budget-label"
            onClick={() =>
              setOpenDropdown((prev) => (prev === "budget" ? null : "budget"))
            }
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-2.5 text-left text-[15px] font-medium text-[#182033] outline-none transition ${
              openDropdown === "budget"
                ? "border-[#5b6ee1] bg-white ring-2 ring-[#5b6ee1]/15"
                : "border-[#5b6ee1]/20 bg-[#f8f9ff]/50 hover:border-[#5b6ee1]/50 focus:border-[#5b6ee1] focus:bg-white"
            }`}
          >
            <span className="truncate">{formData.budget}</span>
            <ChevronDown
              className={`ml-2 h-4 w-4 shrink-0 text-[#52607a] transition-transform duration-200 ${
                openDropdown === "budget" ? "rotate-180 text-[#5b6ee1]" : ""
              }`}
            />
          </button>

          {openDropdown === "budget" && (
            <ul
              role="listbox"
              aria-labelledby="budget-label"
              className="absolute right-0 left-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-[#5b6ee1]/25 bg-white py-1.5 shadow-[0_14px_32px_rgba(24,32,51,0.14)]"
            >
              {validBudgets.map((item) => {
                const isSelected = formData.budget === item;
                return (
                  <li key={item} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => handleSelectOption("budget", item)}
                      className={`flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-[15px] transition-colors ${
                        isSelected
                          ? "bg-[#5b6ee1]/10 font-semibold text-[#5b6ee1]"
                          : "font-medium text-[#182033] hover:bg-[#f8f9ff]"
                      }`}
                    >
                      <span>{item}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[#5b6ee1]" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {errors.budget && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.budget}
            </p>
          )}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="details"
            className="block text-sm font-semibold text-[#182033]"
          >
            {content.detailsLabel}
          </label>
          <span className="text-xs text-[#52607a]">
            {formData.details.trim().length} / {minDetailsChars} min chars
          </span>
        </div>
        <textarea
          id="details"
          name="details"
          rows={4}
          value={formData.details}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={content.detailsPlaceholder}
          className={`w-full rounded-xl border px-4 py-2.5 text-[15px] text-[#182033] outline-none transition ${
            errors.details
              ? "border-red-400 bg-red-50/40 focus:border-red-500"
              : "border-[#5b6ee1]/20 bg-[#f8f9ff]/50 focus:border-[#5b6ee1] focus:bg-white"
          }`}
        />
        {errors.details && (
          <p className="mt-1 text-xs font-medium text-red-600">
            {errors.details}
          </p>
        )}
      </div>

      {status && (
        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
            status.type === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b6ee1] to-[#7c8ce0] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(91,110,225,0.25)] transition-all hover:-translate-y-0.5 hover:from-[#4f62d6] hover:to-[#6d7ed8] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{loading ? content.submittingLabel : content.submitLabel}</span>
        <ArrowRight className="h-4 w-4 text-amber-200" />
      </button>
    </form>
  );
}