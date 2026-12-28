"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import {
  CmsToastViewport,
  type CmsToastData,
  type CmsToastTone,
} from "./CmsToast";

interface CmsToastContextValue {
  notify: (tone: CmsToastTone, message: string, title?: string) => void;
  dismiss: () => void;
}

const CmsToastContext = createContext<CmsToastContextValue | null>(null);

const DEFAULT_TITLES: Record<CmsToastTone, string> = {
  success: "Success",
  info: "Info",
  warning: "Warning",
  error: "Error",
};

export function CmsToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<CmsToastData | null>(null);
  const seqRef = useRef(0);

  const notify = useCallback(
    (tone: CmsToastTone, message: string, title?: string) => {
      seqRef.current += 1;
      setToast({
        id: seqRef.current,
        tone,
        title: title ?? DEFAULT_TITLES[tone],
        message,
      });
    },
    []
  );

  const dismiss = useCallback(() => setToast(null), []);

  return (
    <CmsToastContext.Provider value={{ notify, dismiss }}>
      {children}
      <CmsToastViewport toast={toast} onDismiss={dismiss} />
    </CmsToastContext.Provider>
  );
}

export function useCmsToast() {
  const ctx = useContext(CmsToastContext);
  if (!ctx) {
    throw new Error("useCmsToast must be used inside CmsToastProvider");
  }
  return ctx;
}