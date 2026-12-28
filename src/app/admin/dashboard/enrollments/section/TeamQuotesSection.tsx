"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  INPUT_CLASS,
  LABEL_CLASS,
  type EnrollmentsPageContent,
  type TeamTestimonialItem,
} from "../studio.types";

export function TeamQuotesSection({
  section,
  onChange,
  onAdd,
  onUpdate,
  onRemove,
}: {
  section: EnrollmentsPageContent["testimonialsSection"];
  onChange: (next: EnrollmentsPageContent["testimonialsSection"]) => void;
  onAdd: () => void;
  onUpdate: (index: number, patch: Partial<TeamTestimonialItem>) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[#10243d]">Team Quotes</h3>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#10243d] px-3 py-1.5 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Quote
        </button>
      </div>

      <div>
        <label className={LABEL_CLASS}>Badge</label>
        <input
          className={INPUT_CLASS}
          value={section.badge}
          onChange={(e) => onChange({ ...section, badge: e.target.value })}
        />
      </div>

      <div className="space-y-3">
        {section.items.map((item, idx) => (
          <div
            key={item.id}
            className="space-y-3 rounded-xl border border-[#dce6f2] bg-[#f9fbfe] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#3569a6] uppercase">
                Quote #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className={INPUT_CLASS}
                placeholder="Author"
                value={item.author}
                onChange={(e) => onUpdate(idx, { author: e.target.value })}
              />
              <input
                className={INPUT_CLASS}
                placeholder="Role"
                value={item.role}
                onChange={(e) => onUpdate(idx, { role: e.target.value })}
              />
              <input
                className={`${INPUT_CLASS} sm:col-span-2`}
                placeholder="Image URL"
                value={item.imageUrl}
                onChange={(e) => onUpdate(idx, { imageUrl: e.target.value })}
              />
            </div>
            <textarea
              rows={2}
              className={INPUT_CLASS}
              placeholder="Quote"
              value={item.quote}
              onChange={(e) => onUpdate(idx, { quote: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}