"use client";

import React, { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, X, XCircle } from "lucide-react";

export type CmsToastTone = "success" | "info" | "warning" | "error";

export interface CmsToastData {
  id: number;
  tone: CmsToastTone;
  title: string;
  message: string;
}

const TONE_MAP: Record<
  CmsToastTone,
  {
    box: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  success: {
    box: "border-[#7ED998] bg-[#C4F5CE] text-[#12381E]",
    icon: CheckCircle2,
  },
  info: {
    box: "border-[#7ECBE6] bg-[#C3ECFA] text-[#09324A]",
    icon: Info,
  },
  warning: {
    box: "border-[#E9C98B] bg-[#F8E5C2] text-[#4A310B]",
    icon: AlertCircle,
  },
  error: {
    box: "border-[#EA9A9E] bg-[#F9C6C9] text-[#56161B]",
    icon: XCircle,
  },
};

export function CmsToastViewport({
  toast,
  onDismiss,
}: {
  toast: CmsToastData | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 3600);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const { box, icon: Icon } = TONE_MAP[toast.tone];

  return (
    <div className="pointer-events-none fixed right-6 top-5 z-[100] flex justify-end">
      <div
        role="status"
        className={`pointer-events-auto flex h-[72px] w-[360px] max-w-[calc(100vw-3rem)] shrink-0 items-center gap-3.5 rounded-2xl border px-5 shadow-[0_14px_34px_-12px_rgba(3,32,61,0.28)] transition-all duration-200 ${box}`}
      >
        <Icon className="h-6 w-6 shrink-0 stroke-[2.1]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold leading-tight tracking-[-0.01em]">
            {toast.title}
          </p>
          <p className="mt-0.5 truncate text-[12px] font-medium leading-tight opacity-90">
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="cursor-pointer rounded-lg p-1 opacity-80 transition hover:bg-black/10 hover:opacity-100"
        >
          <X className="h-4 w-4 stroke-[2.2]" />
        </button>
      </div>
    </div>
  );
}