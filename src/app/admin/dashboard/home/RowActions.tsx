"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Check, Pencil, Trash2, X } from "lucide-react";

export function RowActions({
  index,
  total,
  onEdit,
  onMove,
  onDelete,
  editLabel = "Edit",
}: {
  index: number;
  total: number;
  onEdit: () => void;
  onMove?: (from: number, to: number) => void;
  onDelete: () => void;
  editLabel?: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div
        className="inline-flex items-center gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            onDelete();
          }}
          title="Confirm delete"
          className="inline-flex h-8 items-center gap-1 rounded-lg bg-red-600 px-2.5 text-[11px] font-extrabold text-white hover:bg-red-700 transition cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" /> Delete
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          title="Cancel"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#639CC5]/40 bg-white text-[#03203D] hover:bg-[#EEF5FC] transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      {onMove && (
        <>
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(index, index - 1)}
            title="Move up"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#639CC5]/35 bg-white text-[#03203D] hover:border-[#1B4F7C] hover:bg-[#EEF5FC] disabled:opacity-35 transition cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(index, index + 1)}
            title="Move down"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#639CC5]/35 bg-white text-[#03203D] hover:border-[#1B4F7C] hover:bg-[#EEF5FC] disabled:opacity-35 transition cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </>
      )}
      <button
        type="button"
        onClick={onEdit}
        title={editLabel}
        className="inline-flex h-8 items-center gap-1 rounded-lg bg-gradient-to-r from-[#1B4F7C] via-[#346E9C] to-[#639CC5] px-2.5 text-[11px] font-extrabold text-white hover:brightness-105 transition cursor-pointer"
      >
        <Pencil className="w-3 h-3" /> {editLabel}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        title="Delete"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white transition cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}