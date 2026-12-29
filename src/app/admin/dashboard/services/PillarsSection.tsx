"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useCmsToast } from "@/components/admin/CmsToastProvider";
import { CMS_LABEL_CLS, type ExtendedServicesCms } from "./types";

interface Props {
  draft: ExtendedServicesCms;
  onChange: (next: ExtendedServicesCms) => void;
}

export interface PillarItem {
  tag: string;
  title: string;
  detail: string;
}

export interface PillarsHeaderMeta {
  pillarsEyebrow: string;
  pillarsHeadingTop: string;
  pillarsHeadingAccent: string;
  pillarsSubtitle: string;
}

export const DEFAULT_PILLARS: PillarItem[] = [
  {
    tag: "Protected By Design",
    title: "Enterprise-Grade Security",
    detail:
      "Bank-level encryption and security best practices built into every solution.",
  },
  {
    tag: "Speed & Scale",
    title: "Lightning Fast Performance",
    detail:
      "Optimized code and infrastructure for maximum speed and efficiency.",
  },
  {
    tag: "Always On Call",
    title: "Dedicated Support Team",
    detail:
      "24/7 support from experts who know your project inside out.",
  },
];

export const DEFAULT_PILLARS_HEADER: PillarsHeaderMeta = {
  pillarsEyebrow: "The SynthBit Edge",
  pillarsHeadingTop: "What Makes Us",
  pillarsHeadingAccent: "Different.",
  pillarsSubtitle:
    "We combine technical excellence with business acumen to deliver solutions that drive real results.",
};

// Backwards-compatible alias for any external callers
export const DEFAULT_PILLARS_META = DEFAULT_PILLARS_HEADER;
export const START_PROJECT_HREF = "/start-project";

const cloneDefaultPillars = (): PillarItem[] =>
  DEFAULT_PILLARS.map((pillar) => ({ ...pillar }));

const fieldCls =
  "w-full rounded-2xl border-2 border-[#2B638E]/35 bg-[#F8FBFE] px-4 py-3 text-sm font-bold text-[#03203D] transition duration-150 hover:border-[#03203D]/55 focus:border-[#03203D] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#639CC5]/25";

function readPillars(draft: ExtendedServicesCms): {
  key: "pillars" | "differentiators";
  items: PillarItem[];
  hasExplicitArray: boolean;
} {
  const d = draft as unknown as Record<string, unknown>;
  if (Array.isArray(d.pillars)) {
    return {
      key: "pillars",
      items: d.pillars as PillarItem[],
      hasExplicitArray: true,
    };
  }
  if (Array.isArray(d.differentiators)) {
    return {
      key: "differentiators",
      items: d.differentiators as PillarItem[],
      hasExplicitArray: true,
    };
  }
  return { key: "pillars", items: [], hasExplicitArray: false };
}

function readHeaderMeta(draft: ExtendedServicesCms): PillarsHeaderMeta {
  const d = draft as unknown as Partial<PillarsHeaderMeta>;
  return {
    pillarsEyebrow:
      d.pillarsEyebrow !== undefined
        ? String(d.pillarsEyebrow)
        : DEFAULT_PILLARS_HEADER.pillarsEyebrow,
    pillarsHeadingTop:
      d.pillarsHeadingTop !== undefined
        ? String(d.pillarsHeadingTop)
        : DEFAULT_PILLARS_HEADER.pillarsHeadingTop,
    pillarsHeadingAccent:
      d.pillarsHeadingAccent !== undefined
        ? String(d.pillarsHeadingAccent)
        : DEFAULT_PILLARS_HEADER.pillarsHeadingAccent,
    pillarsSubtitle:
      d.pillarsSubtitle !== undefined
        ? String(d.pillarsSubtitle)
        : DEFAULT_PILLARS_HEADER.pillarsSubtitle,
  };
}

export function PillarsSection({ draft, onChange }: Props) {
  const { notify } = useCmsToast();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(
    null
  );

  const { key: pillarsKey, items: rawPillars, hasExplicitArray } = useMemo(
    () => readPillars(draft),
    [draft]
  );

  const pillars = useMemo<PillarItem[]>(() => {
    if (!hasExplicitArray) return cloneDefaultPillars();
    return rawPillars.map((p, idx) => {
      const fb = DEFAULT_PILLARS[idx];
      if (!p || typeof p !== "object") {
        return {
          tag: fb?.tag ?? "",
          title: fb?.title ?? "",
          detail: fb?.detail ?? "",
        };
      }
      return {
        tag: p.tag !== undefined ? String(p.tag) : fb?.tag ?? "",
        title: p.title !== undefined ? String(p.title) : fb?.title ?? "",
        detail: p.detail !== undefined ? String(p.detail) : fb?.detail ?? "",
      };
    });
  }, [hasExplicitArray, rawPillars]);

  const headerMeta = useMemo(() => readHeaderMeta(draft), [draft]);

  function commitPillars(next: PillarItem[]) {
    onChange({ ...draft, [pillarsKey]: next } as ExtendedServicesCms);
  }

  function updateHeaderMeta(patch: Partial<PillarsHeaderMeta>) {
    onChange({ ...draft, ...patch } as ExtendedServicesCms);
  }

  function updatePillar(idx: number, patch: Partial<PillarItem>) {
    commitPillars(
      pillars.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  }

  function movePillar(from: number, to: number) {
    if (to < 0 || to >= pillars.length) return;
    const next = [...pillars];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    commitPillars(next);
    if (editingIndex === from) setEditingIndex(to);
    else if (editingIndex === to) setEditingIndex(from);
    notify("info", "Pillars order updated. Click Publish Services to sync.");
  }

  function addPillar() {
    const nextIndex = pillars.length;
    commitPillars([...pillars, { tag: "", title: "", detail: "" }]);
    setEditingIndex(nextIndex);
  }

  function restoreDefaults() {
    onChange({
      ...draft,
      [pillarsKey]: cloneDefaultPillars(),
      ...DEFAULT_PILLARS_HEADER,
    } as ExtendedServicesCms);
    setEditingIndex(null);
    notify("info", "Restored default Pillars. Click Publish Services to sync.");
  }

  function confirmDelete() {
    if (pendingDeleteIndex === null) return;
    const idx = pendingDeleteIndex;
    const target = pillars[idx];
    commitPillars(pillars.filter((_, i) => i !== idx));
    setPendingDeleteIndex(null);
    if (editingIndex === idx) setEditingIndex(null);
    else if (editingIndex !== null && editingIndex > idx) {
      setEditingIndex(editingIndex - 1);
    }
    notify(
      "warning",
      `Removed "${
        target?.title?.trim() || `Pillar ${String(idx + 1).padStart(2, "0")}`
      }".`
    );
  }

  const active = editingIndex !== null ? pillars[editingIndex] ?? null : null;

  return (
    <div className="space-y-6 animate-[fadeIn_220ms_ease-out]">
      {active !== null && editingIndex !== null ? (
        <div className="space-y-6 rounded-[28px] border-2 border-[#639CC5]/45 bg-white p-7 shadow-[0_20px_50px_-30px_rgba(3,32,61,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#639CC5]/25 pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditingIndex(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#639CC5]/35 bg-[#F4F8FB] px-3.5 py-2 text-xs font-extrabold text-[#03203D] transition hover:-translate-x-0.5 hover:bg-[#E3EFF9]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Pillars
              </button>
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.22em] text-[#0F3D66]">
                  PILLAR {String(editingIndex + 1).padStart(2, "0")}
                </span>
                <h2 className="text-xl font-black text-[#03203D]">
                  {active.title || "Untitled Pillar"}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditingIndex(null)}
              aria-label="Close pillar editor"
              className="cursor-pointer rounded-xl bg-[#03203D] p-2 text-white hover:bg-[#174673]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={CMS_LABEL_CLS}>Tag</label>
              <input
                type="text"
                className={fieldCls}
                value={active.tag}
                onChange={(e) =>
                  updatePillar(editingIndex, { tag: e.target.value })
                }
              />
            </div>
            <div>
              <label className={CMS_LABEL_CLS}>Title</label>
              <input
                type="text"
                className={fieldCls}
                value={active.title}
                onChange={(e) =>
                  updatePillar(editingIndex, { title: e.target.value })
                }
              />
            </div>
            <div className="md:col-span-2">
              <label className={CMS_LABEL_CLS}>Detail</label>
              <textarea
                rows={3}
                className={fieldCls}
                value={active.detail}
                onChange={(e) =>
                  updatePillar(editingIndex, { detail: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-[#639CC5]/20 pt-4">
            <button
              type="button"
              onClick={() => {
                setEditingIndex(null);
                notify("success", "Pillar staged. Click Publish Services.");
              }}
              className="cursor-pointer rounded-xl bg-[#03203D] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#174673]"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[28px] border-2 border-[#639CC5]/45 bg-white shadow-[0_20px_50px_-30px_rgba(3,32,61,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#639CC5]/25 bg-gradient-to-r from-[#EEF5FC] via-white to-[#EAF3FC] px-6 py-5">
            <div>
              <h2 className="text-2xl font-black tracking-[-0.025em] text-[#03203D]">
                Pillars{" "}
                <span className="ml-1.5 inline-flex items-center rounded-full bg-[#03203D] px-2.5 py-0.5 text-xs font-extrabold text-white">
                  {pillars.length}
                </span>
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#03203D]/75">
                Click any row or <span className="font-black">Edit</span> to
                update a pillar card.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={restoreDefaults}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#639CC5]/40 bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#03203D] hover:bg-[#EAF3FC]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restore Defaults
              </button>
              <button
                type="button"
                onClick={addPillar}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] px-4 py-2.5 text-xs font-extrabold text-white hover:brightness-110"
              >
                <Plus className="h-4 w-4" />
                Add Pillar
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b-[3px] border-[#03203D]/35 bg-gradient-to-r from-[#DCECF9] via-[#E5F1FB] to-[#DCECF9] text-xs font-black uppercase tracking-[0.14em] text-[#03203D]">
                  <th className="w-24 border-r border-[#639CC5]/30 px-5 py-4">
                    No.
                  </th>
                  <th className="w-[22%] border-r border-[#639CC5]/30 px-4 py-4">
                    Tag
                  </th>
                  <th className="w-[24%] border-r border-[#639CC5]/30 px-4 py-4">
                    Title
                  </th>
                  <th className="border-r border-[#639CC5]/30 px-4 py-4">
                    Detail
                  </th>
                  <th className="w-40 px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#639CC5]/25 text-sm">
                {pillars.map((pillar, idx) => (
                  <tr
                    key={`pillar-row-${idx}`}
                    onClick={() => setEditingIndex(idx)}
                    className="group cursor-pointer transition-colors hover:bg-[#E7F2FB]"
                  >
                    <td className="px-5 py-4 align-middle">
                      <span className="inline-flex items-center rounded-lg border border-[#639CC5]/40 bg-[#F4F8FB] px-2.5 py-1 font-mono text-xs font-black text-[#03203D]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </td>
                    <td className="px-4 py-4 align-middle text-[12px] font-black uppercase tracking-[0.12em] text-[#0F3D66]">
                      {pillar.tag.trim() || "—"}
                    </td>
                    <td className="px-4 py-4 align-middle text-[15px] font-black text-[#03203D]">
                      {pillar.title.trim() || "Untitled Pillar"}
                    </td>
                    <td className="px-4 py-4 align-middle text-[13px] font-bold leading-relaxed text-[#03203D]/90">
                      <p className="line-clamp-2 max-w-xl">
                        {pillar.detail.trim() || "—"}
                      </p>
                    </td>
                    <td
                      className="px-5 py-4 align-middle text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => movePillar(idx, idx - 1)}
                          aria-label="Move up"
                          className="cursor-pointer rounded-lg border border-[#639CC5]/35 bg-white p-1.5 text-[#03203D] hover:bg-[#EAF3FC] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5 stroke-[2.3]" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === pillars.length - 1}
                          onClick={() => movePillar(idx, idx + 1)}
                          aria-label="Move down"
                          className="cursor-pointer rounded-lg border border-[#639CC5]/35 bg-white p-1.5 text-[#03203D] hover:bg-[#EAF3FC] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5 stroke-[2.3]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingIndex(idx)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#0F3D66]/30 bg-[#F4F8FB] px-3 py-1.5 text-xs font-black text-[#03203D] hover:bg-[#03203D] hover:text-white"
                        >
                          <Pencil className="h-3 w-3 stroke-[2.3]" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteIndex(idx)}
                          aria-label="Remove pillar"
                          className="cursor-pointer rounded-lg border border-red-300 bg-red-50 p-1.5 text-red-700 hover:bg-red-600 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[2.3]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pillars Section Header Only */}
      <div className="space-y-6 rounded-[28px] border-2 border-[#639CC5]/45 bg-white p-7 shadow-[0_20px_50px_-30px_rgba(3,32,61,0.35)]">
        <div className="border-b-2 border-[#639CC5]/25 pb-3">
          <h3 className="text-lg font-black text-[#03203D]">
            Pillars Section Header
          </h3>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={CMS_LABEL_CLS}>Pillars Eyebrow</label>
            <input
              type="text"
              className={fieldCls}
              value={headerMeta.pillarsEyebrow}
              onChange={(e) =>
                updateHeaderMeta({ pillarsEyebrow: e.target.value })
              }
            />
          </div>
          <div>
            <label className={CMS_LABEL_CLS}>Pillars Heading Top</label>
            <input
              type="text"
              className={fieldCls}
              value={headerMeta.pillarsHeadingTop}
              onChange={(e) =>
                updateHeaderMeta({ pillarsHeadingTop: e.target.value })
              }
            />
          </div>
          <div className="md:col-span-2">
            <label className={CMS_LABEL_CLS}>Pillars Heading Accent</label>
            <input
              type="text"
              className={fieldCls}
              value={headerMeta.pillarsHeadingAccent}
              onChange={(e) =>
                updateHeaderMeta({ pillarsHeadingAccent: e.target.value })
              }
            />
          </div>
          <div className="md:col-span-2">
            <label className={CMS_LABEL_CLS}>Pillars Subtitle</label>
            <textarea
              rows={2}
              className={fieldCls}
              value={headerMeta.pillarsSubtitle}
              onChange={(e) =>
                updateHeaderMeta({ pillarsSubtitle: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {pendingDeleteIndex !== null && pillars[pendingDeleteIndex] && (
        <div
          onClick={() => setPendingDeleteIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-[24px] border border-[#639CC5]/35 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-red-100 p-2.5 text-red-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#03203D]">
                  Remove Pillar?
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#03203D]/75">
                  Remove{" "}
                  <span className="font-black">
                    {pillars[pendingDeleteIndex].title.trim() ||
                      `Pillar ${String(pendingDeleteIndex + 1).padStart(2, "0")}`}
                  </span>{" "}
                  from the draft?
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDeleteIndex(null)}
                className="cursor-pointer rounded-xl border border-[#639CC5]/35 bg-white px-4 py-2 text-xs font-extrabold text-[#03203D]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-extrabold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}