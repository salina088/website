"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCmsToast } from "@/components/admin/CmsToastProvider";
import {
  buildDefaultCapabilities,
  buildDefaultDeliverables,
  type ServiceItemCms,
} from "@/lib/services-cms";
import type { ExtendedServicesCms } from "./types";

interface ServicesTableSectionProps {
  draft: ExtendedServicesCms;
  onChange: React.Dispatch<React.SetStateAction<ExtendedServicesCms>>;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeServiceItem(
  raw: unknown,
  index: number
): ServiceItemCms {
  const obj =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const title =
    typeof obj.title === "string" && obj.title.trim()
      ? obj.title.trim()
      : `Service ${index + 1}`;
  const id =
    typeof obj.id === "string" && obj.id.trim()
      ? obj.id.trim()
      : String(index + 1).padStart(2, "0");
  const description =
    typeof obj.description === "string"
      ? obj.description
      : typeof obj.summary === "string"
        ? obj.summary
        : "";
  const image =
    typeof obj.image === "string"
      ? obj.image
      : typeof obj.imageSrc === "string"
        ? obj.imageSrc
        : "";

  const rawCaps = Array.isArray(obj.capabilities)
    ? obj.capabilities
        .map((v) => (typeof v === "string" ? v.trim() : ""))
        .filter(Boolean)
    : [];
  const rawDels = Array.isArray(obj.deliverables)
    ? obj.deliverables
        .map((v) => (typeof v === "string" ? v.trim() : ""))
        .filter(Boolean)
    : [];

  return {
    id,
    title,
    description,
    image,
    capabilities:
      rawCaps.length > 0 ? rawCaps : buildDefaultCapabilities(title),
    deliverables:
      rawDels.length > 0 ? rawDels : buildDefaultDeliverables(),
    ...(typeof obj.idealFor === "string" && obj.idealFor.trim()
      ? { idealFor: obj.idealFor.trim() }
      : {}),
  };
}

export function ServicesTableSection({
  draft,
  onChange,
}: ServicesTableSectionProps) {
  const { notify } = useCmsToast();
  const [search, setSearch] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editorItem, setEditorItem] = useState<ServiceItemCms | null>(null);
  const [capabilitiesText, setCapabilitiesText] = useState("");
  const [deliverablesText, setDeliverablesText] = useState("");
  const [photoPreviewOpen, setPhotoPreviewOpen] = useState(false);
  const [deleteTargetIndex, setDeleteTargetIndex] = useState<number | null>(
    null
  );

  const services = useMemo(() => {
    const rawList = Array.isArray(draft.services) ? draft.services : [];
    return rawList.map((item, idx) => normalizeServiceItem(item, idx));
  }, [draft.services]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => {
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      });
  }, [services, search]);

  function openEditor(index: number) {
    const target = services[index];
    if (!target) return;
    const caps =
      target.capabilities && target.capabilities.length > 0
        ? target.capabilities
        : buildDefaultCapabilities(target.title);
    const dels =
      target.deliverables && target.deliverables.length > 0
        ? target.deliverables
        : buildDefaultDeliverables();

    setEditingIndex(index);
    setEditorItem({
      ...target,
      capabilities: caps,
      deliverables: dels,
    });
    setCapabilitiesText(caps.join("\n"));
    setDeliverablesText(dels.join("\n"));
    setPhotoPreviewOpen(false);
  }

  function closeEditor() {
    setEditingIndex(null);
    setEditorItem(null);
    setPhotoPreviewOpen(false);
  }

  function handleAddService() {
    const nextNum = String(services.length + 1).padStart(2, "0");
    const title = `New Service ${nextNum}`;
    const created: ServiceItemCms = {
      id: nextNum,
      title,
      description: "",
      image: "",
      capabilities: buildDefaultCapabilities(title),
      deliverables: buildDefaultDeliverables(),
    };

    const nextServices = [...services, created];
    onChange((prev) => ({
      ...prev,
      services: nextServices,
    }));

    const newIdx = nextServices.length - 1;
    setEditingIndex(newIdx);
    setEditorItem(created);
    setCapabilitiesText(created.capabilities!.join("\n"));
    setDeliverablesText(created.deliverables!.join("\n"));
    notify("info", "Added new service draft. Fill details and stage.");
  }

  function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= services.length) return;

    const nextServices = [...services];
    const [moved] = nextServices.splice(index, 1);
    nextServices.splice(targetIndex, 0, moved);

    onChange((prev) => ({
      ...prev,
      services: nextServices,
    }));

    if (editingIndex === index) {
      setEditingIndex(targetIndex);
    } else if (editingIndex === targetIndex) {
      setEditingIndex(index);
    }
  }

  function handleConfirmDelete() {
    if (deleteTargetIndex === null) return;
    const removed = services[deleteTargetIndex];
    const nextServices = services.filter((_, idx) => idx !== deleteTargetIndex);

    onChange((prev) => ({
      ...prev,
      services: nextServices,
    }));

    if (editingIndex === deleteTargetIndex) {
      closeEditor();
    } else if (editingIndex !== null && editingIndex > deleteTargetIndex) {
      setEditingIndex(editingIndex - 1);
    }

    setDeleteTargetIndex(null);
    notify(
      "info",
      `Removed "${removed?.title || "service"}" from draft. Click Publish Services to save.`
    );
  }

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editorItem) return;

    if (file.size > 2 * 1024 * 1024) {
      notify("error", "Please choose an image under 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditorItem((prev) =>
          prev ? { ...prev, image: reader.result as string } : prev
        );
      }
    };
    reader.readAsDataURL(file);
  }

  function handleFillDefaults() {
    if (!editorItem) return;
    const caps = buildDefaultCapabilities(editorItem.title);
    const dels = buildDefaultDeliverables();
    setCapabilitiesText(caps.join("\n"));
    setDeliverablesText(dels.join("\n"));
    setEditorItem((prev) =>
      prev ? { ...prev, capabilities: caps, deliverables: dels } : prev
    );
    notify("info", "Populated default capabilities and deliverables.");
  }

  function handleStageService() {
    if (editingIndex === null || !editorItem) return;

    const cleanTitle = editorItem.title.trim();
    const cleanSlug =
      editorItem.id.trim() ||
      slugify(cleanTitle) ||
      String(editingIndex + 1).padStart(2, "0");

    if (!cleanTitle) {
      notify("error", "Service name is required before staging.");
      return;
    }

    const parsedCaps = capabilitiesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const parsedDels = deliverablesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const staged: ServiceItemCms = {
      ...editorItem,
      id: cleanSlug,
      title: cleanTitle,
      description: editorItem.description.trim(),
      image: editorItem.image.trim(),
      capabilities:
        parsedCaps.length > 0
          ? parsedCaps
          : buildDefaultCapabilities(cleanTitle),
      deliverables:
        parsedDels.length > 0 ? parsedDels : buildDefaultDeliverables(),
    };

    const nextServices = services.map((item, idx) =>
      idx === editingIndex ? staged : item
    );

    onChange((prev) => ({
      ...prev,
      services: nextServices,
    }));

    setEditorItem(staged);
    setCapabilitiesText(staged.capabilities!.join("\n"));
    setDeliverablesText(staged.deliverables!.join("\n"));
    notify(
      "success",
      `Staged "${staged.title}" with ${staged.capabilities!.length} capabilities & ${staged.deliverables!.length} deliverables.`
    );
  }

  if (editingIndex !== null && editorItem) {
    const serviceNumber = String(editingIndex + 1).padStart(2, "0");
    const hasPrev = editingIndex > 0;
    const hasNext = editingIndex < services.length - 1;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border-2 border-[#639CC5]/35 bg-white px-7 py-5 shadow-[0_18px_45px_-30px_rgba(3,32,61,0.3)]">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={closeEditor}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#639CC5]/40 bg-[#F8FBFE] px-4 py-2 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Services
            </button>

            <div>
              <span className="font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.22em] text-[#2B638E]">
                {serviceNumber} / EXPERTISE DETAIL
              </span>
              <h2 className="text-xl font-black tracking-[-0.02em] text-[#03203D]">
                {editorItem.title || "Untitled Service"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => openEditor(editingIndex - 1)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-[#639CC5]/35 bg-white px-3.5 py-2 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => openEditor(editingIndex + 1)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-[#639CC5]/35 bg-white px-3.5 py-2 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteTargetIndex(editingIndex)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-red-200 bg-red-50 px-3.5 py-2 text-xs font-extrabold text-red-700 transition hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
            <button
              type="button"
              onClick={closeEditor}
              aria-label="Close editor"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#03203D] text-white transition hover:bg-[#174673]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-[26px] border-2 border-[#639CC5]/30 bg-white p-6">
              <label className="block font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#2B638E]">
                Service Name *
              </label>
              <input
                type="text"
                value={editorItem.title}
                onChange={(e) =>
                  setEditorItem((prev) =>
                    prev ? { ...prev, title: e.target.value } : prev
                  )
                }
                className="mt-2 w-full rounded-xl border-2 border-[#639CC5]/35 bg-[#F8FBFE] px-4 py-2.5 text-sm font-bold text-[#03203D] outline-none focus:border-[#03203D]"
              />

              <label className="mt-5 block font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#2B638E]">
                Description *
              </label>
              <textarea
                rows={4}
                value={editorItem.description}
                onChange={(e) =>
                  setEditorItem((prev) =>
                    prev ? { ...prev, description: e.target.value } : prev
                  )
                }
                className="mt-2 w-full rounded-xl border-2 border-[#639CC5]/35 bg-[#F8FBFE] px-4 py-3 text-sm font-medium text-[#03203D] outline-none focus:border-[#03203D]"
              />
            </div>

            <div className="rounded-[26px] border-2 border-[#639CC5]/30 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#2B638E]">
                    Slug Details
                  </span>
                  <h3 className="mt-0.5 text-base font-black text-[#03203D]">
                    Service Slug Editor
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditorItem((prev) =>
                      prev
                        ? {
                            ...prev,
                            id:
                              slugify(prev.title) ||
                              String(editingIndex + 1).padStart(2, "0"),
                          }
                        : prev
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#639CC5]/35 bg-[#F8FBFE] px-3 py-1.5 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Auto from Name
                </button>
              </div>

              <label className="mt-4 block font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#2B638E]">
                Slug *
              </label>
              <input
                type="text"
                value={editorItem.id}
                onChange={(e) =>
                  setEditorItem((prev) =>
                    prev ? { ...prev, id: e.target.value } : prev
                  )
                }
                className="mt-2 w-full rounded-xl border-2 border-[#639CC5]/35 bg-[#F8FBFE] px-4 py-2.5 text-sm font-bold text-[#03203D] outline-none focus:border-[#03203D]"
              />
            </div>
          </div>

          <div className="rounded-[26px] border-2 border-[#639CC5]/30 bg-white p-6 lg:col-span-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#2B638E]">
                  Shared Expertise Photo
                </span>
                <p className="mt-0.5 text-xs font-semibold text-[#03203D]/70">
                  1 photo synced across Services and Expertise detail.
                </p>
              </div>
              {editorItem.image && (
                <button
                  type="button"
                  onClick={() => setPhotoPreviewOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-[#639CC5]/35 bg-[#F8FBFE] px-3 py-1.5 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC]"
                >
                  <Expand className="h-3.5 w-3.5" />
                  Expand
                </button>
              )}
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border-2 border-[#639CC5]/25 bg-[#EBF4FC]">
              {editorItem.image ? (
                <img
                  src={editorItem.image}
                  alt={editorItem.title}
                  className="aspect-[16/10] h-full w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/10] w-full items-center justify-center p-6 text-sm font-bold text-[#03203D]/60">
                  No photo uploaded yet
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#03203D] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#174673]">
                <Upload className="h-3.5 w-3.5" />
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>

              {editorItem.image && (
                <button
                  type="button"
                  onClick={() =>
                    setEditorItem((prev) =>
                      prev ? { ...prev, image: "" } : prev
                    )
                  }
                  className="cursor-pointer rounded-xl border-2 border-red-200 bg-red-50 px-4 py-2 text-xs font-extrabold text-red-700 transition hover:bg-red-100"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[26px] border-2 border-[#639CC5]/30 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#2B638E]">
                  What You Get
                </span>
                <h3 className="mt-0.5 text-lg font-black text-[#03203D]">
                  Key Capabilities &amp; Value
                </h3>
              </div>
              <button
                type="button"
                onClick={handleFillDefaults}
                className="cursor-pointer rounded-xl border-2 border-[#639CC5]/35 bg-[#EBF4FC] px-3 py-1.5 text-[11px] font-extrabold text-[#03203D] transition hover:bg-[#DCECF9]"
              >
                Fill Defaults
              </button>
            </div>

            <textarea
              rows={6}
              value={capabilitiesText}
              placeholder="One capability per line"
              onChange={(e) => {
                const nextText = e.target.value;
                setCapabilitiesText(nextText);
                const parsed = nextText
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean);
                setEditorItem((prev) =>
                  prev ? { ...prev, capabilities: parsed } : prev
                );
              }}
              className="mt-4 w-full rounded-2xl border-2 border-[#639CC5]/35 bg-[#F8FBFE] px-4 py-3 text-sm font-medium leading-relaxed text-[#03203D] outline-none focus:border-[#03203D]"
            />
          </div>

          <div className="rounded-[26px] border-2 border-[#639CC5]/30 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.2em] text-[#2B638E]">
                  Execution Scope
                </span>
                <h3 className="mt-0.5 text-lg font-black text-[#03203D]">
                  Standard Deliverables
                </h3>
              </div>
              <button
                type="button"
                onClick={handleFillDefaults}
                className="cursor-pointer rounded-xl border-2 border-[#639CC5]/35 bg-[#EBF4FC] px-3 py-1.5 text-[11px] font-extrabold text-[#03203D] transition hover:bg-[#DCECF9]"
              >
                Fill Defaults
              </button>
            </div>

            <textarea
              rows={6}
              value={deliverablesText}
              placeholder="One deliverable per line"
              onChange={(e) => {
                const nextText = e.target.value;
                setDeliverablesText(nextText);
                const parsed = nextText
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean);
                setEditorItem((prev) =>
                  prev ? { ...prev, deliverables: parsed } : prev
                );
              }}
              className="mt-4 w-full rounded-2xl border-2 border-[#639CC5]/35 bg-[#F8FBFE] px-4 py-3 text-sm font-medium leading-relaxed text-[#03203D] outline-none focus:border-[#03203D]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 rounded-[24px] border-2 border-[#639CC5]/30 bg-white px-6 py-4">
          <button
            type="button"
            onClick={closeEditor}
            className="cursor-pointer rounded-xl border-2 border-[#639CC5]/35 bg-white px-5 py-2.5 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC]"
          >
            Done
          </button>
          <button
            type="button"
            onClick={handleStageService}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#03203D] px-6 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#174673]"
          >
            <Check className="h-4 w-4" />
            Validate &amp; Stage Service
          </button>
        </div>

        {photoPreviewOpen && editorItem.image && (
          <div
            onClick={() => setPhotoPreviewOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/70 p-6 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl overflow-hidden rounded-[26px] border-2 border-white/40 bg-white p-4 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-black text-[#03203D]">
                  {editorItem.title}
                </span>
                <button
                  type="button"
                  onClick={() => setPhotoPreviewOpen(false)}
                  className="cursor-pointer rounded-lg bg-[#EBF4FC] px-3 py-1 text-xs font-extrabold text-[#03203D]"
                >
                  Close
                </button>
              </div>
              <img
                src={editorItem.image}
                alt={editorItem.title}
                className="max-h-[75vh] w-full rounded-2xl object-contain"
              />
            </div>
          </div>
        )}

        {deleteTargetIndex !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-[26px] border-2 border-[#639CC5]/35 bg-white p-6 shadow-2xl">
              <h3 className="text-lg font-black text-[#03203D]">
                Delete Service?
              </h3>
              <p className="mt-2 text-sm font-medium text-[#03203D]/75">
                Remove &ldquo;{services[deleteTargetIndex]?.title}&rdquo; from
                this CMS draft? You can still click Reset before publishing.
              </p>
              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteTargetIndex(null)}
                  className="cursor-pointer rounded-xl border-2 border-[#639CC5]/35 bg-white px-4 py-2 text-xs font-extrabold text-[#03203D]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-[28px] border-2 border-[#639CC5]/35 bg-white p-7 shadow-[0_18px_45px_-30px_rgba(3,32,61,0.3)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-black tracking-[-0.02em] text-[#03203D]">
              Services
            </h2>
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#03203D] px-2 text-xs font-black text-white">
              {services.length}
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-[#03203D]/70">
            Click any row or Edit to open that service singly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#2B638E]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="w-64 rounded-xl border-2 border-[#639CC5]/35 bg-[#F8FBFE] py-2 pr-4 pl-10 text-xs font-bold text-[#03203D] outline-none focus:border-[#03203D]"
            />
          </div>

          <button
            type="button"
            onClick={handleAddService}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#03203D] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#174673]"
          >
            <Plus className="h-4 w-4" />
            Add Service
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border-2 border-[#639CC5]/25">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-[#639CC5]/30 bg-[#DCECF9] font-[family-name:var(--font-mono)] text-[10px] font-black uppercase tracking-[0.18em] text-[#03203D]">
              <th className="px-4 py-3.5">S.N.</th>
              <th className="px-4 py-3.5">Service</th>
              <th className="px-4 py-3.5">Slug</th>
              <th className="px-4 py-3.5">Description</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#639CC5]/20 text-sm">
            {filteredServices.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-sm font-bold text-[#03203D]/65"
                >
                  No services match &ldquo;{search}&rdquo;.
                </td>
              </tr>
            ) : (
              filteredServices.map(({ item, index }) => (
                <tr
                  key={`${item.id}-${index}`}
                  onClick={() => openEditor(index)}
                  className="cursor-pointer bg-white transition hover:bg-[#EBF4FC]/70"
                >
                  <td className="px-4 py-4 align-middle">
                    <span className="inline-flex rounded-lg border border-[#639CC5]/35 bg-[#E5F1FB] px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs font-black text-[#03203D]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </td>

                  <td className="px-4 py-4 align-middle">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-[#639CC5]/30 bg-[#EBF4FC]">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <span className="font-extrabold text-[#03203D]">
                        {item.title}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-middle">
                    <span className="inline-flex rounded-md border border-[#639CC5]/30 bg-[#F8FBFE] px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs font-bold text-[#2B638E]">
                      {item.id}
                    </span>
                  </td>

                  <td className="max-w-md px-4 py-4 align-middle text-xs font-medium leading-relaxed text-[#03203D]/80">
                    {item.description}
                  </td>

                  <td
                    onClick={(e) => e.stopPropagation()}
                    className="px-4 py-4 align-middle text-right"
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMove(index, -1)}
                        aria-label="Move up"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#639CC5]/35 bg-white text-[#03203D] transition hover:bg-[#EAF3FC] disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === services.length - 1}
                        onClick={() => handleMove(index, 1)}
                        aria-label="Move down"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#639CC5]/35 bg-white text-[#03203D] transition hover:bg-[#EAF3FC] disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditor(index)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#639CC5]/40 bg-[#F8FBFE] px-3 py-1.5 text-xs font-extrabold text-[#03203D] transition hover:bg-[#EAF3FC]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetIndex(index)}
                        aria-label="Delete service"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {deleteTargetIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[26px] border-2 border-[#639CC5]/35 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-black text-[#03203D]">
              Delete Service?
            </h3>
            <p className="mt-2 text-sm font-medium text-[#03203D]/75">
              Remove &ldquo;{services[deleteTargetIndex]?.title}&rdquo; from
              this CMS draft? You can still click Reset before publishing.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTargetIndex(null)}
                className="cursor-pointer rounded-xl border-2 border-[#639CC5]/35 bg-white px-4 py-2 text-xs font-extrabold text-[#03203D]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}