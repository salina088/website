"use client";

import React, { useState } from "react";
import { HeroSection } from "./sections/HeroSection";
import type { CareersStudioContent } from "./careers.types";

type ToastState = {
  type: "success" | "error" | "info";
  message: string;
} | null;

interface CareersStudioProps {
  initialContent: CareersStudioContent;
}

export function CareersStudio({ initialContent }: CareersStudioProps) {
  const [draft, setDraft] = useState<CareersStudioContent>(initialContent);
  const [saved, setSaved] = useState<CareersStudioContent>(initialContent);
  const [toast, setToast] = useState<ToastState>(null);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const hasUnsavedChanges = JSON.stringify(draft) !== JSON.stringify(saved);

  const showToast = (type: "success" | "error" | "info", message: string) => {
    setToast({ type, message });
  };

  const handlePublishAll = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/careers/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to publish to MongoDB.");
      }
      const nextContent = (data.content ?? draft) as CareersStudioContent;
      setDraft(nextContent);
      setSaved(nextContent);
      showToast("success", "Published to MongoDB (CAREERS-PAGE).");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to publish to MongoDB."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/careers/content/reset", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to reset in MongoDB.");
      }
      const nextContent = (data.content ?? initialContent) as CareersStudioContent;
      setDraft(nextContent);
      setSaved(nextContent);
      showToast("info", "Reset to default content in MongoDB.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to reset in MongoDB."
      );
    } finally {
      setResetting(false);
    }
  };

  const toastClasses =
    toast?.type === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : toast?.type === "info"
        ? "border-sky-200 bg-sky-50 text-sky-900"
        : "border-emerald-200 bg-emerald-50 text-emerald-800";

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c8dcf0] bg-white px-5 py-3.5">
        <div>
          <span className="inline-block rounded-full border border-[#c8dcf0] bg-[#f4f8fd] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#3569a6] uppercase">
            CAREERS-PAGE
          </span>
          <h2 className="mt-1 text-lg font-bold text-[#0b2239]">
            Careers Page Studio
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={saving || resetting}
            className="cursor-pointer rounded-xl border border-[#c8dcf0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0b2239] hover:bg-[#eef4fc] disabled:opacity-50"
          >
            {resetting ? "Resetting..." : "Reset"}
          </button>
          <button
            type="button"
            onClick={() => void handlePublishAll()}
            disabled={saving || resetting}
            className="cursor-pointer rounded-xl bg-[#0b2239] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163659] disabled:opacity-60"
          >
            {saving ? "Publishing..." : "Publish All"}
          </button>
        </div>
      </div>

      {/* Inline Banner Toast (matching image_ff8e94.png) */}
      {toast && (
        <div
          role="status"
          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium ${toastClasses}`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="cursor-pointer text-xs font-semibold opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      <HeroSection
        content={draft.hero}
        savedContent={saved.hero}
        roles={draft.roles}
        hasUnsavedChanges={hasUnsavedChanges}
        onChange={(nextHero) =>
          setDraft((prev) => ({ ...prev, hero: nextHero }))
        }
        onReset={handleReset}
        onPublish={handlePublishAll}
      />
    </div>
  );
}