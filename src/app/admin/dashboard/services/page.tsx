"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  ExternalLink,
  Loader2,
  RotateCcw,
  UploadCloud,
} from "lucide-react";
import { useCmsToast } from "@/components/admin/CmsToastProvider";
import {
  DEFAULT_SERVICES_PAGE,
  normalizeServicesPagePayload,
} from "@/lib/services-cms";
import { HeaderSection } from "./HeaderSection";
import { MethodologySection } from "./MethodologySection";
import { PillarsSection } from "./PillarsSection";
import { ServicesTableSection } from "./ServicesTableSection";
import type { ExtendedServicesCms } from "./types";

type StudioTab = "header" | "services" | "methodology" | "pillars";

const VALID_TABS: readonly StudioTab[] = [
  "header",
  "services",
  "methodology",
  "pillars",
];

function parseExplicitTab(value: string | null): StudioTab | null {
  if (value && (VALID_TABS as readonly string[]).includes(value)) {
    return value as StudioTab;
  }
  return null;
}

function buildInitialDraft(raw?: unknown): ExtendedServicesCms {
  const normalized = normalizeServicesPagePayload(raw, {
    services: DEFAULT_SERVICES_PAGE.services,
    methodologySteps: DEFAULT_SERVICES_PAGE.methodologySteps,
    pillars: DEFAULT_SERVICES_PAGE.pillars,
    detailLabels: DEFAULT_SERVICES_PAGE.detailLabels,
  });

  return {
    ...DEFAULT_SERVICES_PAGE,
    ...normalized,
    services: normalized.services,
    methodologySteps: normalized.methodologySteps,
    pillars: normalized.pillars,
  } as ExtendedServicesCms;
}

export default function ServicesPageStudio() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { notify } = useCmsToast();

  const [activeTab, setActiveTab] = useState<StudioTab>(() =>
    parseExplicitTab(searchParams.get("tab")) ?? "header"
  );
  const [draft, setDraft] = useState<ExtendedServicesCms>(() =>
    buildInitialDraft()
  );
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(buildInitialDraft())
  );
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  // Every time the user enters /admin/dashboard/services from another sidebar page,
  // force "header" unless an explicit ?tab= param was requested.
  useEffect(() => {
    const explicit = parseExplicitTab(searchParams.get("tab"));
    setActiveTab(explicit ?? "header");
  }, [pathname, searchParams]);

  const loadFromServer = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cms?key=services-page", {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`Failed to load CMS payload (${res.status})`);
      }

      const json = await res.json().catch(() => null);
      const rawPayload =
        json?.payload && typeof json.payload === "object"
          ? json.payload
          : json?.data && typeof json.data === "object"
            ? json.data
            : json;

      const hydrated = buildInitialDraft(rawPayload);
      setDraft(hydrated);
      setSavedSnapshot(JSON.stringify(hydrated));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not load services CMS.";
      notify("error", message);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadFromServer();
  }, [loadFromServer]);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== savedSnapshot,
    [draft, savedSnapshot]
  );

  function selectTab(nextTab: StudioTab) {
    setActiveTab(nextTab);
    const params = new URLSearchParams(searchParams.toString());
    if (nextTab === "header") {
      params.delete("tab");
    } else {
      params.set("tab", nextTab);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleReset() {
    const restored = JSON.parse(savedSnapshot) as ExtendedServicesCms;
    setDraft(restored);
    notify("info", "Draft reset to the last published version.");
  }

  async function handlePublish() {
    setPublishing(true);
    try {
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "services-page",
          payload: draft,
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(
          errBody?.error || `Publish failed with status ${res.status}`
        );
      }

      const nextSnapshot = JSON.stringify(draft);
      setSavedSnapshot(nextSnapshot);
      notify("success", "Published services-page to MongoDB.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to publish services.";
      notify("error", message);
    } finally {
      setPublishing(false);
    }
  }

  const servicesCount = Array.isArray(draft.services) ? draft.services.length : 0;
  const methodologyCount = Array.isArray(draft.methodologySteps)
    ? draft.methodologySteps.length
    : 0;
  const pillarsCount = Array.isArray(draft.pillars) ? draft.pillars.length : 0;

  const tabs: Array<{
    id: StudioTab;
    label: string;
    count?: number;
  }> = [
    { id: "header", label: "Header" },
    { id: "services", label: "Services", count: servicesCount },
    { id: "methodology", label: "Methodology", count: methodologyCount },
    { id: "pillars", label: "Pillars", count: pillarsCount },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border-2 border-[#639CC5]/35 bg-white px-7 py-6 shadow-[0_18px_45px_-30px_rgba(3,32,61,0.3)]">
        <div>
          <span className="font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.24em] text-[#2B638E]">
            CMS Key: services-page
          </span>
          <h1 className="mt-1 text-3xl font-black tracking-[-0.02em] text-[#03203D]">
            Services Page{" "}
            <span className="font-serif italic font-semibold">Studio</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/services"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#639CC5]/40 bg-white px-4 py-2.5 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview
          </a>

          <button
            type="button"
            disabled={!isDirty || publishing || loading}
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#639CC5]/40 bg-white px-4 py-2.5 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            disabled={publishing || loading}
            onClick={handlePublish}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#03203D] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#174673] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {publishing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isDirty ? (
              <UploadCloud className="h-4 w-4" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            {publishing ? "Publishing..." : "Publish Services"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-[24px] border-2 border-[#639CC5]/30 bg-white px-5 py-3.5">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                active
                  ? "bg-[#03203D] text-white shadow-xs"
                  : "text-[#03203D]/80 hover:bg-[#EAF3FC] hover:text-[#03203D]"
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span className={active ? "text-[#A7CBE8]" : "text-[#2B638E]"}>
                  ({tab.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-[28px] border-2 border-[#639CC5]/30 bg-white py-20 text-sm font-bold text-[#03203D]/70">
          <Loader2 className="mr-2.5 h-4 w-4 animate-spin text-[#2B638E]" />
          Loading Services CMS...
        </div>
      ) : activeTab === "header" ? (
        <HeaderSection draft={draft} onChange={setDraft} />
      ) : activeTab === "services" ? (
        <ServicesTableSection draft={draft} onChange={setDraft} />
      ) : activeTab === "methodology" ? (
        <MethodologySection draft={draft} onChange={setDraft} />
      ) : (
        <PillarsSection draft={draft} onChange={setDraft} />
      )}
    </div>
  );
}