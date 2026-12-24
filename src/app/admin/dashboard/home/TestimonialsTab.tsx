"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft, Plus, Search, Star } from "lucide-react";
import type { TestimonialsCmsData } from "../../../../components/home/Testimonials";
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
} from "./shared";

interface TestimonialsTabProps {
  data: TestimonialsCmsData;
  onChange: (next: TestimonialsCmsData) => void;
}

export function TestimonialsTab({ data, onChange }: TestimonialsTabProps) {
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [query, setQuery] = useState("");

  const activeReview =
    editingIdx !== null ? data.reviews[editingIdx] ?? null : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.reviews
      .map((rev, idx) => ({ rev, idx }))
      .filter(({ rev }) =>
        !q
          ? true
          : `${rev.name} ${rev.role} ${rev.companyTag} ${rev.quote}`
              .toLowerCase()
              .includes(q)
      );
  }, [data.reviews, query]);

  if (editingIdx !== null && activeReview) {
    return (
      <section className={cardCls}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#639CC5]/30 pb-4">
          <button
            type="button"
            onClick={() => setEditingIdx(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#639CC5]/45 bg-white px-4 py-2 text-xs sm:text-sm font-extrabold text-[#03203D] hover:-translate-y-0.5 hover:bg-[#EEF5FC] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Testimonials
          </button>
          <button
            type="button"
            onClick={() => setEditingIdx(null)}
            className={primaryBtnCls}
          >
            Done
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Client Name</label>
            <input
              className={inputCls}
              value={activeReview.name}
              onChange={(e) => {
                const reviews = [...data.reviews];
                reviews[editingIdx] = { ...activeReview, name: e.target.value };
                onChange({ ...data, reviews });
              }}
            />
          </div>
          <div>
            <label className={labelCls}>Role</label>
            <input
              className={inputCls}
              value={activeReview.role}
              onChange={(e) => {
                const reviews = [...data.reviews];
                reviews[editingIdx] = { ...activeReview, role: e.target.value };
                onChange({ ...data, reviews });
              }}
            />
          </div>
          <div>
            <label className={labelCls}>Company Tag</label>
            <input
              className={inputCls}
              value={activeReview.companyTag}
              onChange={(e) => {
                const reviews = [...data.reviews];
                reviews[editingIdx] = {
                  ...activeReview,
                  companyTag: e.target.value,
                };
                onChange({ ...data, reviews });
              }}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Quote</label>
          <textarea
            rows={4}
            className={inputCls}
            value={activeReview.quote}
            onChange={(e) => {
              const reviews = [...data.reviews];
              reviews[editingIdx] = { ...activeReview, quote: e.target.value };
              onChange({ ...data, reviews });
            }}
          />
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm font-extrabold text-[#03203D] cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(activeReview.featured)}
            onChange={(e) => {
              const reviews = [...data.reviews];
              reviews[editingIdx] = {
                ...activeReview,
                featured: e.target.checked,
              };
              onChange({ ...data, reviews });
            }}
            className="h-4 w-4 accent-[#1B4F7C]"
          />
          <span>Featured on Home Page</span>
        </label>
      </section>
    );
  }

  return (
    <section className={cardCls}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#03203D]">
            <span className={topicHighlightCls}>
              Testimonials ({data.reviews.length})
            </span>
          </h2>
          <p className="mt-1.5 text-xs font-semibold text-[#1B4F7C]">
            Click a row or Edit to update reviews, reorder, or delete.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#1B4F7C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reviews..."
              className="rounded-xl border border-[#639CC5]/45 bg-white pl-9 pr-3.5 py-2 text-xs sm:text-sm font-semibold text-[#03203D] focus:border-[#1B4F7C] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              const reviews = [
                ...data.reviews,
                {
                  id: `review-${Date.now()}`,
                  name: "New Client",
                  role: "Director",
                  companyTag: "Business",
                  quote: "Reliable execution and clear communication.",
                  rating: 5,
                },
              ];
              onChange({ ...data, reviews });
              setEditingIdx(reviews.length - 1);
            }}
            className={primaryBtnCls}
          >
            <Plus className="w-4 h-4" /> Add Review
          </button>
        </div>
      </div>

      <div className={tableWrapCls}>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className={tableHeadCls}>
              <th className="px-4 py-3.5 w-16">S.N.</th>
              <th className="px-4 py-3.5">Client</th>
              <th className="px-4 py-3.5">Tag</th>
              <th className="px-4 py-3.5">Quote</th>
              <th className="px-4 py-3.5 w-28">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#639CC5]/25 text-sm">
            {filtered.map(({ rev, idx }) => (
              <tr
                key={rev.id}
                onClick={() => setEditingIdx(idx)}
                className="group cursor-pointer hover:bg-[#EAF3FC] transition-colors"
              >
                <td className="px-4 py-3.5 font-mono text-xs font-extrabold text-[#03203D]">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#DCECF9] text-[#03203D] group-hover:bg-[#1B4F7C] group-hover:text-white transition-colors">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div>
                    <span className={rowTopicCls}>{rev.name}</span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#1B4F7C]">
                    {rev.role}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex rounded-lg border border-[#639CC5]/40 bg-[#F4F9FD] px-2.5 py-1 text-xs font-bold text-[#03203D]">
                    {rev.companyTag}
                  </span>
                </td>
                <td className="px-4 py-3.5 max-w-md">
                  <p className="line-clamp-2 text-xs font-semibold text-[#1B4F7C]">
                    “{rev.quote}”
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  {rev.featured ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#1B4F7C] to-[#568FBC] px-2.5 py-1 text-[11px] font-extrabold text-white">
                      <Star className="w-3 h-3 fill-current" /> Featured
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full border border-[#639CC5]/40 bg-white px-2.5 py-1 text-[11px] font-bold text-[#1B4F7C]">
                      Standard
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <RowActions
                    index={idx}
                    total={data.reviews.length}
                    onEdit={() => setEditingIdx(idx)}
                    onMove={(from, to) =>
                      onChange({
                        ...data,
                        reviews: moveItem(data.reviews, from, to),
                      })
                    }
                    onDelete={() =>
                      onChange({
                        ...data,
                        reviews: data.reviews.filter((_, i) => i !== idx),
                      })
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}