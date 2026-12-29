"use client";

import { useRef, useState } from "react";
import { Camera, Save } from "lucide-react";
import type { AdminProfileState } from "@/types/admin";

interface ProfileInformationCardProps {
  profile: AdminProfileState;
  onChange: (patch: Partial<AdminProfileState>) => void;
  onSaved?: (updated: Partial<AdminProfileState>) => void;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ProfileInformationCard({
  profile,
  onChange,
  onSaved,
}: ProfileInformationCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFeedback(null);
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setFeedback({ type: "err", text: "Only JPG, PNG, or WEBP images are allowed." });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFeedback({ type: "err", text: "Image must be 2MB or smaller." });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);

    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: profile.fullName.trim(),
          phoneNumber: profile.phoneNumber.trim(),
          role: profile.role,
          bio: profile.bio.slice(0, 200),
          avatarUrl: profile.avatarUrl,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as Partial<AdminProfileState> & {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error || "Failed to save profile changes.",
        });
        return;
      }

      const updated: Partial<AdminProfileState> = {
        fullName: data.fullName ?? profile.fullName,
        phoneNumber: data.phoneNumber ?? profile.phoneNumber,
        role: data.role ?? profile.role,
        bio: data.bio ?? profile.bio,
        avatarUrl: data.avatarUrl ?? profile.avatarUrl,
      };
      onChange(updated);
      onSaved?.(updated);
      setFeedback({
        type: "ok",
        text: data.message || "Profile updated successfully.",
      });
    } catch {
      setFeedback({
        type: "err",
        text: "Network error while saving profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Profile Information</h2>
        <p className="text-xs text-slate-500">
          Update your personal information and profile details.
        </p>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <div className="relative">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.fullName || "Admin avatar"}
              className="h-20 w-20 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#0f3b66] text-xl font-bold text-white">
              {getInitials(profile.fullName)}
            </div>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Upload avatar"
            className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        <div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Camera className="h-3.5 w-3.5" />
            Change Photo
          </button>
          <p className="mt-1.5 text-[11px] text-slate-400">JPG, PNG (Max 2MB)</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={profile.fullName}
            onChange={(e) => onChange({ fullName: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0f3b66]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            disabled
            value={profile.email}
            className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-400"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Phone Number
          </label>
          <input
            type="text"
            value={profile.phoneNumber}
            onChange={(e) => onChange({ phoneNumber: e.target.value })}
            placeholder="+977 9851234567"
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0f3b66]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">Role</label>
          <select
            value={profile.role}
            onChange={(e) =>
              onChange({ role: e.target.value as AdminProfileState["role"] })
            }
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0f3b66]"
          >
            <option value="Administrator">Administrator</option>
            <option value="Super Admin">Super Admin</option>
            <option value="Moderator">Moderator</option>
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-xs font-semibold text-slate-700">Bio</label>
        <textarea
          rows={3}
          maxLength={200}
          value={profile.bio}
          onChange={(e) => onChange({ bio: e.target.value })}
          className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0f3b66]"
        />
        <div className="mt-1 text-right text-[11px] text-slate-400">
          {profile.bio.length}/200
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-3 rounded-lg border px-3.5 py-2 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0f3b66] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0c2f52] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
