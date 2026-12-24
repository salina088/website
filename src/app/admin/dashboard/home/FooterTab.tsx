"use client";

import React, { useState } from "react";
import { ArrowLeft, Pencil, Plus } from "lucide-react";
import type { FooterCmsData } from "../../../../components/home/Footer";
import { MediaUploadField } from "./ImageLightbox";
import { RowActions } from "./RowActions";
import {
  cardCls,
  inputCls,
  labelCls,
  moveItem,
  primaryBtnCls,
  rowTopicCls,
  tableHeadCls,
  tableWrapCls,
  topicHighlightCls,
  uploadSectionImage,
  type FeedbackSetter,
  type LightboxImage,
} from "./shared";

interface FooterTabProps {
  data: FooterCmsData;
  onChange: (next: FooterCmsData) => void;
  uploadingTarget: string | null;
  setUploadingTarget: (key: string | null) => void;
  setFeedback: FeedbackSetter;
  onInspectImage: (img: LightboxImage) => void;
}

export function FooterTab({
  data,
  onChange,
  uploadingTarget,
  setUploadingTarget,
  setFeedback,
  onInspectImage,
}: FooterTabProps) {
  const [editingMeta, setEditingMeta] = useState(false);

  if (editingMeta) {
    return (
      <section className={cardCls}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#639CC5]/30 pb-4">
          <button
            type="button"
            onClick={() => setEditingMeta(false)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#639CC5]/45 bg-white px-4 py-2 text-xs sm:text-sm font-extrabold text-[#03203D] hover:-translate-y-0.5 hover:bg-[#EEF5FC] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Footer
          </button>
          <button
            type="button"
            onClick={() => setEditingMeta(false)}
            className={primaryBtnCls}
          >
            Done
          </button>
        </div>

        <MediaUploadField
          label="Footer Logo"
          value={data.logoUrl}
          alt={data.logoAlt || "Footer Logo"}
          aspect="wide"
          uploading={uploadingTarget === "footer-logo"}
          onInspect={onInspectImage}
          onUpload={(file) =>
            void uploadSectionImage({
              targetKey: "footer-logo",
              folder: "footer",
              file,
              setUploadingTarget,
              setFeedback,
              onApplied: (url) => onChange({ ...data, logoUrl: url }),
            })
          }
          onRemove={() => onChange({ ...data, logoUrl: "" })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Logo Alt Text</label>
            <input
              className={inputCls}
              value={data.logoAlt ?? ""}
              onChange={(e) => onChange({ ...data, logoAlt: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Copyright Owner</label>
            <input
              className={inputCls}
              value={data.copyrightOwner ?? ""}
              onChange={(e) =>
                onChange({ ...data, copyrightOwner: e.target.value })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Copyright Text Override</label>
            <input
              className={inputCls}
              value={data.copyrightText ?? ""}
              onChange={(e) =>
                onChange({ ...data, copyrightText: e.target.value })
              }
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className={labelCls}>Tagline / Description</label>
            <textarea
              rows={2}
              className={inputCls}
              value={data.tagline ?? ""}
              onChange={(e) => onChange({ ...data, tagline: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input
              className={inputCls}
              value={data.email}
              onChange={(e) => onChange({ ...data, email: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              className={inputCls}
              value={data.phone}
              onChange={(e) => onChange({ ...data, phone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Address</label>
            <input
              className={inputCls}
              value={data.address}
              onChange={(e) => onChange({ ...data, address: e.target.value })}
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={cardCls}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#03203D]">
            <span className={topicHighlightCls}>Footer</span>
          </h2>
          <p className="mt-1.5 text-xs font-semibold text-[#1B4F7C]">
            Brand details, contact info, and navigation columns saved with Publish All.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditingMeta(true)}
          className={primaryBtnCls}
        >
          <Pencil className="w-4 h-4" /> Edit Brand &amp; Contact
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LinkTableCard
          title={`Pages Links (${data.pages.length})`}
          items={data.pages}
          addLabel="New Page"
          defaultHref="/"
          onChange={(pages) => onChange({ ...data, pages })}
        />
        <LinkTableCard
          title={`Services Links (${data.services.length})`}
          items={data.services}
          addLabel="New Service"
          defaultHref="/services"
          onChange={(services) => onChange({ ...data, services })}
        />
      </div>
    </section>
  );
}

function LinkTableCard({
  title,
  items,
  addLabel,
  defaultHref,
  onChange,
}: {
  title: string;
  items: { label: string; href: string }[];
  addLabel: string;
  defaultHref: string;
  onChange: (next: { label: string; href: string }[]) => void;
}) {
  const [editIdx, setEditIdx] = useState<number | null>(null);

  return (
    <div className="rounded-2xl border border-[#639CC5]/40 bg-white p-4 space-y-3 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#03203D]">
          <span className={rowTopicCls}>{title}</span>
        </h3>
        <button
          type="button"
          onClick={() => {
            const next = [...items, { label: addLabel, href: defaultHref }];
            onChange(next);
            setEditIdx(next.length - 1);
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#1B4F7C] via-[#346E9C] to-[#639CC5] px-3 py-1.5 text-xs font-extrabold text-white hover:brightness-105 transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>

      <div className={tableWrapCls}>
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className={tableHeadCls}>
              <th className="px-3 py-2.5 w-12">#</th>
              <th className="px-3 py-2.5">Label</th>
              <th className="px-3 py-2.5">Path</th>
              <th className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#639CC5]/20">
            {items.map((item, idx) => (
              <tr key={`${item.href}-${idx}`} className="hover:bg-[#EAF3FC]">
                <td className="px-3 py-2.5 font-mono font-extrabold text-[#03203D]">
                  {String(idx + 1).padStart(2, "0")}
                </td>
                <td className="px-3 py-2.5">
                  {editIdx === idx ? (
                    <input
                      className={inputCls}
                      value={item.label}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = { ...item, label: e.target.value };
                        onChange(next);
                      }}
                    />
                  ) : (
                    <span className={rowTopicCls}>{item.label}</span>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  {editIdx === idx ? (
                    <input
                      className={inputCls}
                      value={item.href}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = { ...item, href: e.target.value };
                        onChange(next);
                      }}
                    />
                  ) : (
                    <span className="font-mono text-[#1B4F7C]">{item.href}</span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <RowActions
                    index={idx}
                    total={items.length}
                    editLabel={editIdx === idx ? "Done" : "Edit"}
                    onEdit={() => setEditIdx(editIdx === idx ? null : idx)}
                    onMove={(from, to) => onChange(moveItem(items, from, to))}
                    onDelete={() => {
                      onChange(items.filter((_, i) => i !== idx));
                      if (editIdx === idx) setEditIdx(null);
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}