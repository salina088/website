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
    box: "border-[#56D37B] bg-[#C8F7D4] text-[#0E3A1D]",
    icon: CheckCircle2,
  },
  info: {
    box: "border-[#639CC5] bg-[#D6EFFA] text-[#03203D]",
    icon: Info,
  },
  warning: {
    box: "border-[#E6BE7A] bg-[#FCEAD0] text-[#4A2E06]",
    icon: AlertCircle,
  },
  error: {
    box: "border-[#E58A90] bg-[#FAD0D3] text-[#521218]",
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
    <div className="pointer-events-none fixed right-5 top-5 z-[100] flex max-w-sm justify-end">
      <div
        role="status"
        className={`pointer-events-auto flex w-full items-start gap-3 rounded-2xl border px-4 py-3 shadow-[0_14px_34px_-12px_rgba(3,32,61,0.32)] backdrop-blur-xs transition-all duration-200 ${box}`}
      >
        <Icon className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.2]" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[13px] font-black tracking-[-0.01em]">
            {toast.title}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold opacity-90">
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="cursor-pointer rounded-lg p-1 opacity-75 transition hover:bg-black/10 hover:opacity-100"
        >
          <X className="h-4 w-4 stroke-[2.2]" />
        </button>
      </div>
    </div>
  );
}