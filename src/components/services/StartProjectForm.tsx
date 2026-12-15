'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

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

const VALID_SERVICES = [
  'Web Development',
  'Mobile App Development',
  'UI/UX Design',
  'Digital Marketing',
  'Others',
];

const VALID_BUDGETS = [
  'NPR 5,000 - 10,000',
  'NPR 10,000 - 25,000',
  'NPR 25,000 - 50,000',
  'NPR 50,000+',
  'Not Sure Yet',
];

function isMeaningfulText(text: string): boolean {
  const words = text
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, ''))
    .filter(Boolean);

  if (words.length < 4) return false;

  // Count words that look like real words (at least 2 letters, contain a vowel, and not 4+ repeated letters)
  const validWords = words.filter(
    (w) =>
      w.length >= 2 &&
      /[aeiouyAEIOUY]/.test(w) &&
      !/(.)\1{3,}/i.test(w)
  );

  return validWords.length >= 3;
}

export default function StartProjectForm() {
  const [formData, setFormData] = useState<FormValues>({
    fullName: '',
    email: '',
    service: 'Web Development',
    budget: 'NPR 5,000 - 10,000',
    details: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const validateField = (name: keyof FormValues, value: string): string => {
    const trimmed = value.trim();

    if (name === 'fullName') {
      if (!trimmed) return 'Full name is required.';
      if (trimmed.length < 3) return 'Name must be at least 3 characters.';
      if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
        return 'Name should contain only letters and spaces.';
      }
      if (!/[aeiouyAEIOUY]/.test(trimmed)) {
        return 'Please enter a valid full name.';
      }
    }

    if (name === 'email') {
      if (!trimmed) return 'Work email is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
        return 'Please enter a valid email address (e.g., name@domain.com).';
      }
    }

    if (name === 'service' && !VALID_SERVICES.includes(value)) {
      return 'Please select a valid service.';
    }

    if (name === 'budget' && !VALID_BUDGETS.includes(value)) {
      return 'Please select a valid budget range.';
    }

    if (name === 'details') {
      if (!trimmed) return 'Project details are required.';
      if (trimmed.length < 20) {
        return `Please write at least 20 characters (${trimmed.length}/20).`;
      }
      if (!isMeaningfulText(trimmed)) {
        return 'Please write a clear description of your project (at least 4 real words).';
      }
    }

    return '';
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
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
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

  const handleBlur = (
    e: React.FocusEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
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
        type: 'error',
        text: 'Please fix the highlighted fields before submitting.',
      });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          service: formData.service,
          budget: formData.budget,
          details: formData.details.trim(),
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('API route /api/projects did not return JSON.');
      }

      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setStatus({
          type: 'error',
          text: data.message || 'Validation failed. Please check your inputs.',
        });
      } else {
        setStatus({
          type: 'success',
          text: data.message || 'Project inquiry submitted successfully!',
        });
        setErrors({});
        setFormData({
          fullName: '',
          email: '',
          service: 'Web Development',
          budget: 'NPR 5,000 - 10,000',
          details: '',
        });
      }
    } catch (err) {
      console.error('Submit error:', err);
      setStatus({
        type: 'error',
        text: 'Server connection error. Check your terminal for details.',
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
            Full Name *
          </label>
          <input
            id="fullName"
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Salina Shrestha"
            className={`w-full rounded-xl border px-4 py-2.5 text-sm text-[#182033] outline-none transition ${
              errors.fullName
                ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                : 'border-[#5b6ee1]/20 bg-[#f8f9ff]/50 focus:border-[#5b6ee1] focus:bg-white'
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
            Work Email *
          </label>
          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="you@company.com"
            className={`w-full rounded-xl border px-4 py-2.5 text-sm text-[#182033] outline-none transition ${
              errors.email
                ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                : 'border-[#5b6ee1]/20 bg-[#f8f9ff]/50 focus:border-[#5b6ee1] focus:bg-white'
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
        <div>
          <label
            htmlFor="service"
            className="mb-1.5 block text-sm font-semibold text-[#182033]"
          >
            Service Needed *
          </label>
          <select
            id="service"
            name="service"
            value={formData.service}
            onChange={handleChange}
            onBlur={handleBlur}
            className="w-full rounded-xl border border-[#5b6ee1]/20 bg-[#f8f9ff]/50 px-4 py-2.5 text-sm text-[#182033] outline-none transition focus:border-[#5b6ee1] focus:bg-white"
          >
            {VALID_SERVICES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {errors.service && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.service}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="budget"
            className="mb-1.5 block text-sm font-semibold text-[#182033]"
          >
            Estimated Budget *
          </label>
          <select
            id="budget"
            name="budget"
            value={formData.budget}
            onChange={handleChange}
            onBlur={handleBlur}
            className="w-full rounded-xl border border-[#5b6ee1]/20 bg-[#f8f9ff]/50 px-4 py-2.5 text-sm text-[#182033] outline-none transition focus:border-[#5b6ee1] focus:bg-white"
          >
            {VALID_BUDGETS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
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
            Project Details *
          </label>
          <span className="text-xs text-[#52607a]">
            {formData.details.trim().length} / 20 min chars
          </span>
        </div>
        <textarea
          id="details"
          name="details"
          rows={4}
          value={formData.details}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Describe your project goals, features, and expected timeline (at least 20 characters)..."
          className={`w-full rounded-xl border px-4 py-2.5 text-sm text-[#182033] outline-none transition ${
            errors.details
              ? 'border-red-400 bg-red-50/40 focus:border-red-500'
              : 'border-[#5b6ee1]/20 bg-[#f8f9ff]/50 focus:border-[#5b6ee1] focus:bg-white'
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
            status.type === 'success'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {status.type === 'success' ? (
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
        <span>{loading ? 'Submitting...' : 'Submit Project Inquiry'}</span>
        <ArrowRight className="h-4 w-4 text-amber-200" />
      </button>
    </form>
  );
}