"use client";

import React, { useEffect } from "react";
import { Maximize2, Trash2, Upload, X } from "lucide-react";
import { fileInputCls, labelCls, type LightboxImage } from "./shared";

export function ImageLightbox({
  image,
  onClose,
}: {
  image: LightboxImage | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!image) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/80 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={image.alt || "Image preview"}
    >
      <div
        className="relative max-w-4xl w-full rounded-3xl border border-white/25 bg-white p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-3">
          <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#03203D] truncate">
            {image.alt || "Media Preview"}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#639CC5]/40 bg-[#F4F9FD] text-[#03203D] hover:bg-[#03203D] hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex max-h-[75vh] items-center justify-center overflow-hidden rounded-2xl bg-[#EEF5FC] p-3">
          <img
            src={image.src}
            alt={image.alt}
            className="max-h-[70vh] w-auto object-contain rounded-xl"
          />
        </div>
      </div>
    </div>
  );
}

export function MediaUploadField({
  label,
  value,
  alt,
  uploading,
  aspect = "square",
  onInspect,
  onUpload,
  onRemove,
}: {
  label: string;
  value?: string;
  alt: string;
  uploading: boolean;
  aspect?: "square" | "wide";
  onInspect: (img: LightboxImage) => void;
  onUpload: (file: File) => void;
  onRemove: () => void;
}) {
  return (
    <div className="space-y-2">
      <label className={labelCls}>{label}</label>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#639CC5]/35 bg-white p-3.5">
        {value ? (
          <button
            type="button"
            onClick={() => onInspect({ src: value, alt })}
            title="View full screen"
            className={`group relative overflow-hidden rounded-xl border border-[#639CC5]/40 bg-[#F4F9FD] cursor-pointer ${
              aspect === "wide" ? "h-16 w-28" : "h-16 w-16"
            }`}
          >
            <img
              src={value}
              alt={alt}
              className="h-full w-full object-contain p-1"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-[#03203D]/0 text-white opacity-0 group-hover:bg-[#03203D]/55 group-hover:opacity-100 transition">
              <Maximize2 className="w-4 h-4" />
            </span>
          </button>
        ) : (
          <div
            className={`flex items-center justify-center rounded-xl border border-dashed border-[#639CC5]/60 bg-[#F4F9FD] text-[11px] font-bold text-[#1B4F7C] ${
              aspect === "wide" ? "h-16 w-28" : "h-16 w-16"
            }`}
          >
            No image
          </div>
        )}

        <div className="flex flex-1 min-w-[200px] flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-4 h-4 text-[#1B4F7C]" />
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUpload(f);
                e.currentTarget.value = "";
              }}
              className={fileInputCls}
            />
          </label>
          {uploading && (
            <span className="text-xs font-bold text-[#1B4F7C]">
              Uploading…
            </span>
          )}
          {value && (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-extrabold text-red-700 hover:bg-red-100 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}