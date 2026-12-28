"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  INPUT_CLASS,
  LABEL_CLASS,
  type EnrollmentsPageContent,
  type TrainingProgramItem,
} from "../studio.types";

export function ProgramsSection({
  section,
  onChange,
  onAdd,
  onUpdate,
  onRemove,
}: {
  section: EnrollmentsPageContent["programsSection"];
  onChange: (next: EnrollmentsPageContent["programsSection"]) => void;
  onAdd: () => void;
  onUpdate: (index: number, patch: Partial<TrainingProgramItem>) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-[#10243d]">
          Training Programs ({section.programs.length})
        </h3>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#10243d] px-3 py-1.5 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Course
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Section Badge</label>
          <input
            className={INPUT_CLASS}
            value={section.badge}
            onChange={(e) => onChange({ ...section, badge: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Subtitle</label>
          <input
            className={INPUT_CLASS}
            value={section.subtitle}
            onChange={(e) => onChange({ ...section, subtitle: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-3">
        {section.programs.map((prog, idx) => (
          <div
            key={prog.id}
            className="space-y-3 rounded-xl border border-[#dce6f2] bg-[#f9fbfe] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#3569a6] uppercase">
                Course #{idx + 1}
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
                placeholder="Title"
                value={prog.title}
                onChange={(e) => onUpdate(idx, { title: e.target.value })}
              />
              <input
                className={INPUT_CLASS}
                placeholder="Subtitle"
                value={prog.subtitle}
                onChange={(e) => onUpdate(idx, { subtitle: e.target.value })}
              />
              <input
                className={INPUT_CLASS}
                placeholder="Duration (e.g. 60 hours)"
                value={prog.duration}
                onChange={(e) => onUpdate(idx, { duration: e.target.value })}
              />
              <input
                className={INPUT_CLASS}
                placeholder="Students (e.g. 10+ students)"
                value={prog.studentsLabel}
                onChange={(e) => onUpdate(idx, { studentsLabel: e.target.value })}
              />
              <input
                className={`${INPUT_CLASS} sm:col-span-2`}
                placeholder="Course Image URL (e.g. /images/training/fullstack.jpg)"
                value={prog.imageUrl}
                onChange={(e) => onUpdate(idx, { imageUrl: e.target.value })}
              />
            </div>
            <textarea
              rows={2}
              className={INPUT_CLASS}
              placeholder="Course description"
              value={prog.description}
              onChange={(e) => onUpdate(idx, { description: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}