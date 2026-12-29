"use client";

import React from "react";
import { Briefcase, Code2, Cpu, Layers, Palette } from "lucide-react";

export interface RoleIconBadgeProps {
  title: string;
  department?: string;
  active?: boolean;
}

function pickRoleIcon(title: string, department?: string) {
  const hay = `${title} ${department ?? ""}`.toLowerCase();
  if (
    hay.includes("design") ||
    hay.includes("ui") ||
    hay.includes("ux") ||
    hay.includes("brand")
  ) {
    return Palette;
  }
  if (
    hay.includes("full-stack") ||
    hay.includes("fullstack") ||
    hay.includes("architect")
  ) {
    return Layers;
  }
  if (hay.includes("ai") || hay.includes("ml") || hay.includes("data")) {
    return Cpu;
  }
  if (
    hay.includes("frontend") ||
    hay.includes("react") ||
    hay.includes("next") ||
    hay.includes("engineer")
  ) {
    return Code2;
  }
  return Briefcase;
}

export function RoleIconBadge({
  title,
  department,
  active = false,
}: RoleIconBadgeProps) {
  const Icon = pickRoleIcon(title, department);

  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 ${
        active
          ? "border-[#0B2239] bg-[#0B2239] text-white shadow-[0_8px_18px_-8px_rgba(11,34,57,0.55)]"
          : "border-[#C7DDF0] bg-[#EEF5FC] text-[#174673] group-hover:border-[#0B2239] group-hover:bg-[#0B2239] group-hover:text-white"
      }`}
    >
      <Icon className="h-5 w-5 stroke-[2]" />
    </div>
  );
}