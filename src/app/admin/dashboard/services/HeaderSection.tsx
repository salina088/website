"use client";

import React, { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { ExtendedServicesCms } from "./types";

interface HeaderSectionProps {
  draft: ExtendedServicesCms;
  onChange: React.Dispatch<React.SetStateAction<ExtendedServicesCms>>;
}

const STORAGE_KEY = "synthbit_services_header_form_open";
let memoryFormOpen: boolean | null = null;

function readInitialFormOpen(): boolean {
  if (typeof window === "undefined") {
    return memoryFormOpen ?? true;
  }
  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    if (saved === "true" || saved === "false") {
      const parsed = saved === "true";
      memoryFormOpen = parsed;
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return memoryFormOpen ?? true;
}

export function HeaderSection({ draft, onChange }: HeaderSectionProps) {
  const [isFormOpen, setIsFormOpen] = useState<boolean>(() =>
    readInitialFormOpen()
  );

  useEffect(() => {
    memoryFormOpen = isFormOpen;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, String(isFormOpen));
    } catch {
      // ignore storage errors
    }
  }, [isFormOpen]);

  function toggleForm() {
    setIsFormOpen((prev) => {
      const next = !prev;
      memoryFormOpen = next;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  const deliverHeader = draft.deliverHeader ?? {
    eyebrow: "What We Do",
    headingTop: "What We",
    headingAccent: "Deliver.",
    subtitle: "",
  };

  function updateDeliverHeader(
    patch: Partial<NonNullable<ExtendedServicesCms["deliverHeader"]>>
  ) {
    onChange((prev) => ({
      ...prev,
      deliverHeader: {
        eyebrow: prev.deliverHeader?.eyebrow ?? "What We Do",
        headingTop: prev.deliverHeader?.headingTop ?? "What We",
        headingAccent: prev.deliverHeader?.headingAccent ?? "Deliver.",
        subtitle: prev.deliverHeader?.subtitle ?? "",
        ...patch,
      },
    }));
  }

  return (
    <section className="relative overflow-hidden rounded-[30px] border border-[#639CC5]/35 bg-white/75 p-7 shadow-[0_24px_60px_-32px_rgba(3,32,61,0.35)] backdrop-blur-xl sm:p-8">
      {/* Ambient glass highlights */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#639CC5]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#03203D]/10 blur-3xl" />

      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-[#03203D]" />
            <span className="font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.22em] text-[#639CC5]">
              01 / Hero Header
            </span>
            <span className="rounded-full bg-[#03203D] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.14em] text-white">
              Active
            </span>
          </div>
          <h2 className="mt-1.5 text-2xl font-black tracking-[-0.02em] text-[#03203D]">
            Header Section
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-[#03203D]/70">
            Edit fields on the left and watch the live glass preview update on
            the right.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleForm}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#03203D] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_10px_24px_-10px_rgba(3,32,61,0.75)] transition hover:bg-[#174673]"
        >
          {isFormOpen ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              Hide Form
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              Show Form
            </>
          )}
        </button>
      </div>

      <div
        className={`relative mt-6 grid gap-6 ${
          isFormOpen ? "lg:grid-cols-12" : "grid-cols-1"
        }`}
      >
        {isFormOpen && (
          <div className="space-y-5 rounded-[24px] border border-white/80 bg-white/70 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_16px_36px_-28px_rgba(3,32,61,0.35)] backdrop-blur-xl lg:col-span-5">
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#03203D]">
              <span className="h-2 w-2 rounded-full bg-[#639CC5]" />
              Edit Header Details
            </div>

            <div>
              <label className="block font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#639CC5]">
                Eyebrow
              </label>
              <input
                type="text"
                value={deliverHeader.eyebrow}
                onChange={(e) =>
                  updateDeliverHeader({ eyebrow: e.target.value })
                }
                className="mt-2 w-full rounded-xl border border-[#639CC5]/35 bg-white/80 px-4 py-2.5 text-sm font-bold text-[#03203D] outline-none backdrop-blur-md transition focus:border-[#03203D] focus:bg-white"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#639CC5]">
                  Heading Top
                </label>
                <input
                  type="text"
                  value={deliverHeader.headingTop}
                  onChange={(e) =>
                    updateDeliverHeader({ headingTop: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-[#639CC5]/35 bg-white/80 px-4 py-2.5 text-sm font-bold text-[#03203D] outline-none backdrop-blur-md transition focus:border-[#03203D] focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#639CC5]">
                  Heading Accent (Serif Italic)
                </label>
                <input
                  type="text"
                  value={deliverHeader.headingAccent}
                  onChange={(e) =>
                    updateDeliverHeader({ headingAccent: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-[#639CC5]/35 bg-white/80 px-4 py-2.5 text-sm font-bold text-[#03203D] outline-none backdrop-blur-md transition focus:border-[#03203D] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#639CC5]">
                Subtitle
              </label>
              <textarea
                rows={5}
                value={deliverHeader.subtitle}
                onChange={(e) =>
                  updateDeliverHeader({ subtitle: e.target.value })
                }
                className="mt-2 w-full rounded-xl border border-[#639CC5]/35 bg-white/80 px-4 py-3 text-sm font-medium text-[#03203D] outline-none backdrop-blur-md transition focus:border-[#03203D] focus:bg-white"
              />
            </div>
          </div>
        )}

        <div
          className={`relative flex min-h-[460px] flex-col justify-between overflow-hidden rounded-[26px] border border-white/85 bg-gradient-to-br from-white/80 via-[#F4F9FD]/65 to-[#E6F1FA]/60 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_20px_48px_-30px_rgba(3,32,61,0.4)] backdrop-blur-2xl sm:p-10 ${
            isFormOpen ? "lg:col-span-7" : "min-h-[500px] w-full"
          }`}
        >
          <div className="pointer-events-none absolute -right-16 top-10 h-48 w-48 rounded-full bg-[#639CC5]/25 blur-3xl" />

          <div className="relative flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-[#03203D]/90 px-3.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-sm backdrop-blur-md">
              ✦ Live Preview
            </span>
          </div>

          <div className="relative my-auto py-10 text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-[#639CC5]/55" />
              <p className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.26em] text-[#639CC5]">
                {deliverHeader.eyebrow}
              </p>
              <span className="h-px w-10 bg-[#639CC5]/55" />
            </div>

            <h3 className="mt-5 text-4xl font-black tracking-[-0.03em] text-[#03203D] sm:text-5xl">
              <span className="block">{deliverHeader.headingTop}</span>
              <span className="mt-1 block font-serif text-5xl italic font-normal text-[#639CC5] sm:text-6xl">
                {deliverHeader.headingAccent}
              </span>
            </h3>

            <p className="mx-auto mt-6 max-w-xl text-sm font-medium leading-relaxed text-[#03203D]/75 sm:text-base">
              {deliverHeader.subtitle}
            </p>

            <div className="mx-auto mt-8 h-12 w-px bg-[#639CC5]/50" />
          </div>

          <div className="h-1" />
        </div>
      </div>
    </section>
  );
}

export default HeaderSection;