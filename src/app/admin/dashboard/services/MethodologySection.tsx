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

export interface MethodologyStep {
  step?: string;
  phase?: string;
  title: string;
  deliverable: string;
  summary: string;
}

type StepRecord = {
  step?: string;
  phase?: string;
  title?: string;
  name?: string;
  deliverable?: string;
  deliverableLabel?: string;
  summary?: string;
  description?: string;
};

export const DEFAULT_METHODOLOGY_STEPS: MethodologyStep[] = [
  {
    step: "01",
    phase: "Discover & Align",
    title: "Discover & Align",
    deliverable: "Scope Blueprint & Priority Roadmap",
    summary:
      "We map goals, user flows, technical constraints, and real bottlenecks upfront so every decision starts with clear purpose rather than guesswork.",
  },
  {
    step: "02",
    phase: "Architect & Prototype",
    title: "Architect & Prototype",
    deliverable: "System Architecture & Interactive Specs",
    summary:
      "We design scalable data models, API contracts, and UI flows so engineering starts from a validated blueprint instead of trial and error.",
  },
  {
    step: "03",
    phase: "Build & Refine",
    title: "Build & Refine",
    deliverable: "Production Code & Tested Releases",
    summary:
      "We engineer in focused increments with transparent progress, sharp UI craft, and continuous feedback loops so quality stays high at every release.",
  },
  {
    step: "04",
    phase: "Launch & Evolve",
    title: "Launch & Evolve",
    deliverable: "Live Rollout & Ongoing Care",
    summary:
      "We deploy smoothly, monitor real-world performance, and stay ready to optimize and scale alongside your team as demand grows.",
  },
];

const cloneDefaults = (): MethodologyStep[] =>
  DEFAULT_METHODOLOGY_STEPS.map((step, i) => ({
    ...step,
    step: String(i + 1).padStart(2, "0"),
  }));

const fieldCls =
  "w-full rounded-2xl border-2 border-[#2B638E]/35 bg-[#F8FBFE] px-4 py-3 text-sm font-bold text-[#03203D] placeholder:font-semibold placeholder:text-[#03203D]/55 transition duration-150 hover:border-[#03203D]/55 focus:border-[#03203D] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#639CC5]/25";

function readRawSteps(draft: ExtendedServicesCms): StepRecord[] {
  const d = draft as unknown as Record<string, unknown>;

  if (Array.isArray(d.methodologySteps) && d.methodologySteps.length > 0) {
    return d.methodologySteps as StepRecord[];
  }
  if (Array.isArray(d.methodology) && d.methodology.length > 0) {
    return d.methodology as StepRecord[];
  }
  if (Array.isArray(d.steps) && d.steps.length > 0) {
    return d.steps as StepRecord[];
  }
  if (Array.isArray(d.phases) && d.phases.length > 0) {
    return d.phases as StepRecord[];
  }

  const nested = d.methodologySection as Record<string, unknown> | undefined;
  if (nested && Array.isArray(nested.steps) && nested.steps.length > 0) {
    return nested.steps as StepRecord[];
  }

  return cloneDefaults();
}

export function MethodologySection({ draft, onChange }: Props) {
  const { notify } = useCmsToast();

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(
    null
  );

  const steps = useMemo<MethodologyStep[]>(() => {
    const rawSteps = readRawSteps(draft);
    return rawSteps.map((s, idx) => {
      const fb = DEFAULT_METHODOLOGY_STEPS[idx];
      if (!s || typeof s !== "object") {
        return {
          step: String(idx + 1).padStart(2, "0"),
          phase: fb?.title ?? "",
          title: fb?.title ?? "",
          deliverable: fb?.deliverable ?? "",
          summary: fb?.summary ?? "",
        };
      }
      const rawTitle = s.phase ?? s.title ?? s.name;
      const title =
        rawTitle !== undefined ? String(rawTitle) : fb?.title ?? "";
      return {
        step: String(s.step || String(idx + 1).padStart(2, "0")).trim(),
        phase: title,
        title,
        deliverable:
          s.deliverable !== undefined
            ? String(s.deliverable)
            : s.deliverableLabel !== undefined
              ? String(s.deliverableLabel)
              : fb?.deliverable ?? "",
        summary:
          s.summary !== undefined
            ? String(s.summary)
            : s.description !== undefined
              ? String(s.description)
              : fb?.summary ?? "",
      };
    });
  }, [draft]);

  function commitSteps(next: MethodologyStep[]) {
    const d = draft as unknown as Record<string, unknown>;
    const normalized = next.map((item, idx) => {
      const cleanTitle = item.title;
      return {
        step: String(idx + 1).padStart(2, "0"),
        phase: cleanTitle,
        title: cleanTitle,
        deliverable: item.deliverable,
        summary: item.summary,
      };
    });

    const nextDraft: Record<string, unknown> = {
      ...draft,
      methodologySteps: normalized,
    };

    if (Array.isArray(d.methodology)) nextDraft.methodology = normalized;
    if (Array.isArray(d.steps)) nextDraft.steps = normalized;
    if (Array.isArray(d.phases)) nextDraft.phases = normalized;

    onChange(nextDraft as ExtendedServicesCms);
  }

  function updateStep(idx: number, patch: Partial<MethodologyStep>) {
    const next = steps.map((item, i) => {
      if (i !== idx) return item;
      const merged = { ...item, ...patch };
      const resolvedTitle =
        patch.title !== undefined
          ? patch.title
          : patch.phase !== undefined
            ? patch.phase
            : merged.title;
      return {
        ...merged,
        phase: resolvedTitle,
        title: resolvedTitle,
      };
    });
    commitSteps(next);
  }

  function moveStep(from: number, to: number) {
    if (to < 0 || to >= steps.length) return;
    const next = [...steps];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    commitSteps(next);

    if (editingIndex === from) setEditingIndex(to);
    else if (editingIndex === to) setEditingIndex(from);

    notify(
      "info",
      "Methodology order updated. Click Publish Services to persist to MongoDB."
    );
  }

  function addStep() {
    const nextIndex = steps.length;
    const stepCode = String(nextIndex + 1).padStart(2, "0");
    const created: MethodologyStep = {
      step: stepCode,
      phase: "",
      title: "",
      deliverable: "",
      summary: "",
    };
    commitSteps([...steps, created]);
    setEditingIndex(nextIndex);
  }

  function restoreDefaultPhases() {
    commitSteps(cloneDefaults());
    setEditingIndex(null);
    notify(
      "info",
      "Restored the 4 default methodology phases. Click Publish Services to save to MongoDB."
    );
  }

  function confirmDeleteStep() {
    if (pendingDeleteIndex === null) return;
    const idx = pendingDeleteIndex;
    const target = steps[idx];
    const next = steps.filter((_, i) => i !== idx);
    commitSteps(next);
    setPendingDeleteIndex(null);

    if (editingIndex === idx) setEditingIndex(null);
    else if (editingIndex !== null && editingIndex > idx) {
      setEditingIndex(editingIndex - 1);
    }

    notify(
      "warning",
      `Removed "${
        target?.title?.trim() || `Phase ${String(idx + 1).padStart(2, "0")}`
      }". Click Publish Services to sync MongoDB.`
    );
  }

  const activeStep =
    editingIndex !== null ? steps[editingIndex] ?? null : null;

  return (
    <div className="animate-[fadeIn_220ms_ease-out]">
      {activeStep !== null && editingIndex !== null ? (
        <div className="space-y-6 rounded-[28px] border-2 border-[#639CC5]/45 bg-white p-7 shadow-[0_20px_50px_-30px_rgba(3,32,61,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#639CC5]/25 pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditingIndex(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#639CC5]/35 bg-[#F4F8FB] px-3.5 py-2 text-xs font-extrabold text-[#03203D] transition hover:-translate-x-0.5 hover:bg-[#E3EFF9] active:scale-[0.98]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#0F3D66]" />
                Back to Methodology
              </button>
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.22em] text-[#0F3D66]">
                  PHASE {String(editingIndex + 1).padStart(2, "0")}
                </span>
                <h2 className="text-xl font-black tracking-[-0.02em] text-[#03203D]">
                  {activeStep.title || "Untitled Methodology Step"}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPendingDeleteIndex(editingIndex)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-extrabold text-red-700 transition hover:bg-red-600 hover:text-white active:scale-[0.98]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
              <button
                type="button"
                onClick={() => setEditingIndex(null)}
                aria-label="Close methodology editor"
                className="cursor-pointer rounded-xl bg-[#03203D] p-2 text-white transition hover:bg-[#174673] active:scale-[0.96]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid gap-5 rounded-[24px] border-2 border-[#639CC5]/35 bg-white p-6 md:grid-cols-2">
            <div>
              <label className={CMS_LABEL_CLS}>Phase Name</label>
              <input
                type="text"
                className={fieldCls}
                value={activeStep.title}
                onChange={(e) =>
                  updateStep(editingIndex, {
                    title: e.target.value,
                    phase: e.target.value,
                  })
                }
                placeholder="Discover & Align"
              />
            </div>

            <div>
              <label className={CMS_LABEL_CLS}>Deliverable Label</label>
              <input
                type="text"
                className={fieldCls}
                value={activeStep.deliverable}
                onChange={(e) =>
                  updateStep(editingIndex, { deliverable: e.target.value })
                }
                placeholder="Scope Blueprint & Priority Roadmap"
              />
            </div>

            <div className="md:col-span-2">
              <label className={CMS_LABEL_CLS}>Summary</label>
              <textarea
                rows={4}
                className={fieldCls}
                value={activeStep.summary}
                onChange={(e) =>
                  updateStep(editingIndex, { summary: e.target.value })
                }
                placeholder="Describe this methodology phase..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-[#639CC5]/20 pt-4">
            <button
              type="button"
              onClick={() => {
                setEditingIndex(null);
                notify(
                  "success",
                  "Methodology step staged. Click Publish Services to save to MongoDB."
                );
              }}
              className="cursor-pointer rounded-xl bg-[#03203D] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#174673] active:scale-[0.98]"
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
                Methodology{" "}
                <span className="ml-1.5 inline-flex items-center rounded-full bg-[#03203D] px-2.5 py-0.5 text-xs font-extrabold text-white">
                  {steps.length}
                </span>
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#03203D]/75">
                Click any row or{" "}
                <span className="font-black text-[#03203D]">Edit</span> to
                update a phase.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={restoreDefaultPhases}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#639CC5]/40 bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC] active:scale-[0.98]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restore Defaults
              </button>

              <button
                type="button"
                onClick={addStep}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" />
                Add Methodology Step
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-[#639CC5]/45 bg-[#EBF4FC] font-[family-name:var(--font-mono)] text-[11px] font-black uppercase tracking-[0.22em] text-[#03203D]">
                  <th className="w-24 px-5 py-4">Phase</th>
                  <th className="w-[23%] px-4 py-4">Phase Name</th>
                  <th className="w-[27%] px-4 py-4">Deliverable Label</th>
                  <th className="px-4 py-4">Summary</th>
                  <th className="w-40 px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#639CC5]/25 text-sm">
                {steps.map((step, idx) => (
                  <tr
                    key={`methodology-row-${idx}`}
                    onClick={() => setEditingIndex(idx)}
                    className="group cursor-pointer transition-colors duration-150 hover:bg-[#E7F2FB]"
                  >
                    <td className="px-5 py-4 align-middle">
                      <span className="inline-flex items-center rounded-lg border border-[#639CC5]/40 bg-[#F4F8FB] px-2.5 py-1 font-mono text-xs font-black text-[#03203D]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </td>

                    <td className="px-4 py-4 align-middle text-[15px] font-black tracking-[-0.015em] text-[#03203D] transition-colors group-hover:text-[#0F3D66]">
                      {step.title.trim() || "Untitled Phase"}
                    </td>

                    <td className="px-4 py-4 align-middle text-[13px] font-extrabold text-[#0F3D66]">
                      {step.deliverable.trim() || "—"}
                    </td>

                    <td className="px-4 py-4 align-middle text-[13px] font-bold leading-relaxed text-[#03203D]/90">
                      <p className="line-clamp-2 max-w-xl">
                        {step.summary.trim() || "—"}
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
                          onClick={() => moveStep(idx, idx - 1)}
                          aria-label="Move up"
                          className="cursor-pointer rounded-lg border border-[#639CC5]/35 bg-white p-1.5 text-[#03203D] transition hover:bg-[#EAF3FC] active:scale-95 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5 stroke-[2.3]" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === steps.length - 1}
                          onClick={() => moveStep(idx, idx + 1)}
                          aria-label="Move down"
                          className="cursor-pointer rounded-lg border border-[#639CC5]/35 bg-white p-1.5 text-[#03203D] transition hover:bg-[#EAF3FC] active:scale-95 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5 stroke-[2.3]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingIndex(idx)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#0F3D66]/30 bg-[#F4F8FB] px-3 py-1.5 text-xs font-black text-[#03203D] transition hover:bg-[#03203D] hover:text-white active:scale-95"
                        >
                          <Pencil className="h-3 w-3 stroke-[2.3]" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteIndex(idx)}
                          aria-label="Remove phase"
                          className="cursor-pointer rounded-lg border border-red-300 bg-red-50 p-1.5 text-red-700 transition hover:bg-red-600 hover:text-white active:scale-95"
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

      {pendingDeleteIndex !== null && steps[pendingDeleteIndex] && (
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
                  Remove Methodology Step?
                </h3>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-[#03203D]/75">
                  Remove{" "}
                  <span className="font-black text-[#03203D]">
                    {steps[pendingDeleteIndex].title.trim() ||
                      `Phase ${String(pendingDeleteIndex + 1).padStart(2, "0")}`}
                  </span>{" "}
                  from the draft? Click{" "}
                  <span className="font-black text-[#03203D]">
                    Publish Services
                  </span>{" "}
                  to update MongoDB.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteIndex(null)}
                className="cursor-pointer rounded-xl border border-[#639CC5]/35 bg-white px-4 py-2 text-xs font-extrabold text-[#03203D] hover:bg-[#EAF3FC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteStep}
                className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-red-700"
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