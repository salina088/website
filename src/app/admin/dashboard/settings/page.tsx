"use client";

import React from "react";
import { useAdmin } from "../../../../components/admin/context";


export default function SettingsRoutePage() {
  const { settings, setSettings, publishContent, saving } = useAdmin();

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[#10243d]">Website Settings</h1>
          <p className="text-xs text-slate-500">Social profile URLs stored in MongoDB.</p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => publishContent("settings", settings)}
          className="px-4 py-2 rounded-lg bg-[#10243d] hover:bg-[#1b395e] text-white text-sm font-semibold disabled:opacity-60"
        >
          {saving ? "Publishing..." : "Publish Changes"}
        </button>
      </div>

      {(["facebook", "instagram", "tiktok", "linkedin"] as const).map((key) => (
        <div key={key}>
          <label className="block text-xs font-medium text-slate-600 mb-1 capitalize">
            {key} URL
          </label>
          <input
            type="url"
            value={settings[key]}
            onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
            placeholder={`https://${key}.com/synthbit`}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
        </div>
      ))}
    </section>
  );
}