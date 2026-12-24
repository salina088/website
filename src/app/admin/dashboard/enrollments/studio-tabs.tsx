"use client";

import React from "react";
import { BookOpen, GraduationCap, Layers, MessageSquareQuote } from "lucide-react";
import type { StudioTab } from "./studio.types";

const TABS: Array<{
  id: StudioTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "hero", label: "Hero", icon: Layers },
  { id: "studio", label: "Learning Studio", icon: BookOpen },
  { id: "programs", label: "Programs", icon: GraduationCap },
  { id: "testimonials", label: "Team Quotes", icon: MessageSquareQuote },
];

export function StudioTabs({
  activeTab,
  onChange,
}: {
  activeTab: StudioTab;
  onChange: (tab: StudioTab) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              active
                ? "border-[#10243d] bg-[#10243d] text-white"
                : "border-[#c6d8ec] bg-white text-[#10243d] hover:bg-[#eef4fc]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}