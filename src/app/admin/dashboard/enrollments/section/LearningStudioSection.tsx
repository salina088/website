"use client";

import React from "react";
import {
  INPUT_CLASS,
  LABEL_CLASS,
  type EnrollmentsPageContent,
  type LearningStudioItem,
} from "../studio.types";

export function LearningStudioSection({
  studio,
  onChange,
  onUpdateItem,
}: {
  studio: EnrollmentsPageContent["learningStudio"];
  onChange: (next: EnrollmentsPageContent["learningStudio"]) => void;
  onUpdateItem: (index: number, patch: Partial<LearningStudioItem>) => void;
}) {
  return (
    <div className="space-y-4">
      <h3 className="text-base font-bold text-[#10243d]">Learning Studio Section</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Eyebrow</label>
          <input
            className={INPUT_CLASS}
            value={studio.eyebrow}
            onChange={(e) => onChange({ ...studio, eyebrow: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Image URL</label>
          <input
            className={INPUT_CLASS}
            value={studio.imageUrl}
            onChange={(e) => onChange({ ...studio, imageUrl: e.target.value })}
          />
        </div>
      </div>
      <div>
        <label className={LABEL_CLASS}>Heading</label>
        <input
          className={INPUT_CLASS}
          value={studio.heading}
          onChange={(e) => onChange({ ...studio, heading: e.target.value })}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Description</label>
        <textarea
          rows={3}
          className={INPUT_CLASS}
          value={studio.description}
          onChange={(e) => onChange({ ...studio, description: e.target.value })}
        />
      </div>
      <div className="space-y-3 pt-2">
        <div className={LABEL_CLASS}>Feature Cards (A / B / C)</div>
        {studio.items.map((item, idx) => (
          <div
            key={item.key || idx}
            className="space-y-2 rounded-xl border border-[#dce6f2] bg-[#f9fbfe] p-3.5"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#10243d] text-xs font-bold text-white">
                {item.key}
              </span>
              <input
                className={INPUT_CLASS}
                value={item.title}
                onChange={(e) => onUpdateItem(idx, { title: e.target.value })}
              />
            </div>
            <textarea
              rows={2}
              className={INPUT_CLASS}
              value={item.description}
              onChange={(e) => onUpdateItem(idx, { description: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}