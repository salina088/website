'use client';

import { useState } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';

interface ContactValues {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

interface ContactErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
}

function isMeaningfulText(text: string, minWords: number): boolean {
  const words = text
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, ''))
    .filter(Boolean);

  if (words.length < minWords) return false;

  const validWords = words.filter(
    (w) =>
      w.length >= 2 &&
      /[aeiouyAEIOUY]/.test(w) &&
      !/(.)\1{3,}/i.test(w)
  );

  return validWords.length >= Math.max(2, minWords - 1);
}

export default function ContactForm() {
  const [formData, setFormData] = useState<ContactValues>({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState<ContactErrors>({});
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const validateField = (name: keyof ContactValues, value: string): string => {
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
      if (!trimmed) return 'Email address is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
        return 'Please enter a valid email address.';
      }
    }

    if (name === 'phone' && trimmed) {
      if (!/^[+\d\s()-]{7,18}$/.test(trimmed)) {
        return 'Please enter a valid phone number.';
      }
    }

    if (name === 'subject') {
      if (!trimmed) return 'Subject is required.';
      if (trimmed.length < 5) return 'Subject must be at least 5 characters.';
      if (!isMeaningfulText(trimmed, 2)) {
        return 'Please enter a clear subject (at least 2 real words).';
      }
    }

    if (name === 'message') {
      if (!trimmed) return 'Message is required.';
      if (trimmed.length < 15) {
        return `Please write at least 15 characters (${trimmed.length}/15).`;
      }
      if (!isMeaningfulText(trimmed, 3)) {
        return 'Please write a clear message (at least 3 real words).';
      }
    }

    return '';
  };

  const validateAll = (): boolean => {
    const newErrors: ContactErrors = {};
    (Object.keys(formData) as (keyof ContactValues)[]).forEach((key) => {
      const errorMsg = validateField(key, formData[key]);
      if (errorMsg) newErrors[key] = errorMsg;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const fieldName = e.target.name as keyof ContactValues;
    const { value } = e.target;

    setFormData((prev) => ({ ...prev, [fieldName]: value }));

    if (errors[fieldName]) {
      setErrors((prev) => ({
        ...prev,
        [fieldName]: validateField(fieldName, value),
      }));
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const fieldName = e.target.name as keyof ContactValues;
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
        text: 'Please fix the highlighted fields before sending.',
      });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('API route /api/contact did not return JSON.');
      }

      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setStatus({
          type: 'error',
          text: data.message || 'Please check your inputs and try again.',
        });
      } else {
        setStatus({
          type: 'success',
          text: data.message || 'Message received!',
        });
        setErrors({});
        setFormData({
          fullName: '',
          email: '',
          phone: '',
          subject: '',
          message: '',
        });
      }
    } catch (err) {
      console.error('Contact submit error:', err);
      setStatus({
        type: 'error',
        text: 'Server error while sending message. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-[#5b6ee1]/15 bg-white p-6 shadow-[0_12px_36px_rgba(91,110,225,0.08)] sm:p-8"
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
            className={`w-full rounded-xl border px-4 py-2.5 text-[15px] text-[#182033] outline-none transition ${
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
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="you@example.com"
            className={`w-full rounded-xl border px-4 py-2.5 text-[15px] text-[#182033] outline-none transition ${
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
            htmlFor="phone"
            className="mb-1.5 block text-sm font-semibold text-[#182033]"
          >
            Phone Number (Optional)
          </label>
          <input
            id="phone"
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="+977 98XXXXXXXX"
            className={`w-full rounded-xl border px-4 py-2.5 text-[15px] text-[#182033] outline-none transition ${
              errors.phone
                ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                : 'border-[#5b6ee1]/20 bg-[#f8f9ff]/50 focus:border-[#5b6ee1] focus:bg-white'
            }`}
          />
          {errors.phone && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="subject"
            className="mb-1.5 block text-sm font-semibold text-[#182033]"
          >
            Subject *
          </label>
          <input
            id="subject"
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="General Inquiry / Partnership"
            className={`w-full rounded-xl border px-4 py-2.5 text-[15px] text-[#182033] outline-none transition ${
              errors.subject
                ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                : 'border-[#5b6ee1]/20 bg-[#f8f9ff]/50 focus:border-[#5b6ee1] focus:bg-white'
            }`}
          />
          {errors.subject && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.subject}
            </p>
          )}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="message"
            className="block text-sm font-semibold text-[#182033]"
          >
            Message *
          </label>
          <span className="text-xs text-[#52607a]">
            {formData.message.trim().length} / 15 min chars
          </span>
        </div>
        <textarea
          id="message"
          name="message"
          rows={4}
          value={formData.message}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="How can SynthBit help you?"
          className={`w-full rounded-xl border px-4 py-2.5 text-[15px] text-[#182033] outline-none transition ${
            errors.message
              ? 'border-red-400 bg-red-50/40 focus:border-red-500'
              : 'border-[#5b6ee1]/20 bg-[#f8f9ff]/50 focus:border-[#5b6ee1] focus:bg-white'
          }`}
        />
        {errors.message && (
          <p className="mt-1 text-xs font-medium text-red-600">
            {errors.message}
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
        <span>{loading ? 'Sending...' : 'Send Message'}</span>
        <Send className="h-4 w-4 text-amber-200" />
      </button>
    </form>
  );
}