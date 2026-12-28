"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  MapPin,
  Share2,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  Eye,
  X,
  ExternalLink,
  Phone,
  Mail,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  DEFAULT_WEBSITE_SETTINGS,
  mergeWebsiteSettings,
  type WebsiteSettings,
} from "@/lib/settings-cms";

type SettingsTab = "all" | "identity" | "reach";

const SYNTHBIT_SOCIAL_URLS = {
  facebook: "https://www.facebook.com/synthbittechnologies/",
  instagram:
    "https://www.instagram.com/synthbit?utm_source=ig_web_button_share_sheet&cnvx=ZDNlZDc0MzIxNw%3D%3D",
  tiktok: "https://www.tiktok.com/@synthbit.group",
} as const;

type EditableWebsiteSettings = Omit<WebsiteSettings, "socials"> & {
  socials: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };
};

function sanitizeSocials(
  raw?: Partial<Record<string, unknown>> | null
): EditableWebsiteSettings["socials"] {
  const facebook =
    typeof raw?.facebook === "string" && raw.facebook.trim()
      ? raw.facebook.trim()
      : SYNTHBIT_SOCIAL_URLS.facebook;
  const instagram =
    typeof raw?.instagram === "string" && raw.instagram.trim()
      ? raw.instagram.trim()
      : SYNTHBIT_SOCIAL_URLS.instagram;
  const tiktok =
    typeof raw?.tiktok === "string" && raw.tiktok.trim()
      ? raw.tiktok.trim()
      : SYNTHBIT_SOCIAL_URLS.tiktok;

  return { facebook, instagram, tiktok };
}

function toEditableSettings(
  raw: Partial<WebsiteSettings>
): EditableWebsiteSettings {
  const merged = mergeWebsiteSettings(raw);
  return {
    brand: merged.brand,
    contact: merged.contact,
    seo: {
      ...merged.seo,
      ogImageUrl: "",
    },
    socials: sanitizeSocials(raw.socials ?? merged.socials),
  };
}

export default function WebsiteSettingsPage() {
  const [settings, setSettings] = useState<EditableWebsiteSettings>(() =>
    toEditableSettings(DEFAULT_WEBSITE_SETTINGS)
  );
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(toEditableSettings(DEFAULT_WEBSITE_SETTINGS))
  );
  const [activeTab, setActiveTab] = useState<SettingsTab>("all");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        const payload = data?.payload ?? data;
        if (payload && typeof payload === "object") {
          const next = toEditableSettings(payload);
          setSettings(next);
          setSavedSnapshot(JSON.stringify(next));
        }
      })
      .catch(() => {
        // Keep defaults on fetch failure
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isDirty = useMemo(
    () => JSON.stringify(settings) !== savedSnapshot,
    [settings, savedSnapshot]
  );

  const updateField = <
    S extends keyof EditableWebsiteSettings,
    F extends keyof EditableWebsiteSettings[S]
  >(
    section: S,
    field: F,
    value: string
  ) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleFillSynthbitSocials = () => {
    setSettings((prev) => ({
      ...prev,
      socials: {
        facebook: SYNTHBIT_SOCIAL_URLS.facebook,
        instagram: SYNTHBIT_SOCIAL_URLS.instagram,
        tiktok: SYNTHBIT_SOCIAL_URLS.tiktok,
      },
    }));
    setMessage({
      type: "success",
      text: "Filled SynthBit Facebook, Instagram, and TikTok URLs. Click Publish Changes to save.",
    });
  };

  const handlePublish = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const cleanPayload: EditableWebsiteSettings = {
        ...settings,
        seo: {
          ...settings.seo,
          ogImageUrl: "",
        },
        socials: {
          facebook: settings.socials.facebook.trim(),
          instagram: settings.socials.instagram.trim(),
          tiktok: settings.socials.tiktok.trim(),
        },
      };

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "website-settings",
          payload: cleanPayload,
        }),
      });
      if (!res.ok) throw new Error("Failed to save settings");
      const data = await res.json().catch(() => null);
      const savedPayload = data?.payload ?? data;
      const nextSettings =
        savedPayload && typeof savedPayload === "object"
          ? toEditableSettings(savedPayload)
          : cleanPayload;
      setSettings(nextSettings);
      setSavedSnapshot(JSON.stringify(nextSettings));
      setMessage({ type: "success", text: "Website settings published." });
    } catch {
      setMessage({
        type: "error",
        text: "Could not publish changes. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const showIdentity = activeTab === "all" || activeTab === "identity";
  const showReach = activeTab === "all" || activeTab === "reach";

  const glassCardClass =
    "group relative overflow-hidden rounded-3xl border border-[#639CC5]/35 bg-gradient-to-b from-white/85 via-[#F5F9FC]/80 to-[#EBF3FA]/75 backdrop-blur-2xl p-6 shadow-[0_18px_45px_-18px_rgba(3,32,61,0.22),inset_0_1px_0_rgba(255,255,255,0.95)] transition-all duration-300 hover:border-[#639CC5]/65 hover:shadow-[0_24px_55px_-18px_rgba(3,32,61,0.28),inset_0_1px_0_rgba(255,255,255,1)] space-y-4";

  const labelClass =
    "block text-[13px] font-bold tracking-wide text-[#021528] mb-1.5";

  const inputClass =
    "w-full rounded-xl border border-[#03203D]/20 bg-white/95 px-3.5 py-2.5 text-[14px] font-semibold text-[#021528] placeholder:font-medium placeholder:text-[#03203D]/45 shadow-[inset_0_1px_2px_rgba(3,32,61,0.06)] focus:border-[#03203D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#639CC5]/35 transition";

  if (loading) {
    return (
      <div className="flex items-center gap-2.5 p-6 text-sm font-semibold text-[#021528]">
        <Loader2 className="h-4 w-4 animate-spin text-[#03203D]" />
        <span>Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="relative space-y-5 min-w-0">
      {/* Ambient glass mesh */}
      <div className="pointer-events-none fixed -z-10 inset-0 overflow-hidden">
        <div className="absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-[#639CC5]/25 blur-3xl" />
        <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-[#03203D]/10 blur-3xl" />
      </div>

      {/* Command Bar */}
      <div className="relative overflow-hidden rounded-3xl border border-[#639CC5]/40 bg-gradient-to-r from-white/90 via-[#EEF5FB]/85 to-[#DCEBFA]/80 backdrop-blur-2xl px-6 py-5 shadow-[0_16px_40px_-18px_rgba(3,32,61,0.22),inset_0_1px_0_rgba(255,255,255,0.95)]">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#03203D] via-[#639CC5] to-transparent" />
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-extrabold tracking-tight text-[#021528]">
                Website Settings
              </h1>
              {isDirty && (
                <span className="inline-flex items-center rounded-full border border-amber-400/60 bg-amber-100/90 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                  Unsaved draft
                </span>
              )}
            </div>
            <p className="text-[13px] font-semibold text-[#03203D]/80 mt-0.5">
              Global brand, contact, social, and SEO configuration synced with
              your public site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#03203D]/25 bg-white/90 px-4 py-2.5 text-sm font-bold text-[#021528] shadow-sm hover:bg-white hover:border-[#03203D]/45 transition cursor-pointer"
            >
              <Eye className="h-4 w-4 text-[#03203D]" />
              <span>Live Preview</span>
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#021528] via-[#03203D] to-[#0d4375] px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(3,32,61,0.55)] hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{saving ? "Publishing..." : "Publish Changes"}</span>
            </button>
          </div>
        </div>

        {/* Section Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "All Sections (4)" },
              { id: "identity", label: "Brand & SEO" },
              { id: "reach", label: "Contact & Socials" },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#03203D] text-white shadow-sm"
                    : "border border-[#03203D]/15 bg-white/75 text-[#021528] hover:bg-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {message && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-bold border backdrop-blur-xl ${
            message.type === "success"
              ? "bg-emerald-50/95 border-emerald-300 text-emerald-950"
              : "bg-rose-50/95 border-rose-300 text-rose-950"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* 2-Column Glass Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {showIdentity && (
          <section className={glassCardClass}>
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#03203D] via-[#639CC5] to-transparent opacity-80" />
            <div className="flex items-center gap-3 pb-3 border-b border-[#03203D]/12">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#03203D] text-white shadow-sm">
                <Building2 className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-[#021528]">
                  Brand &amp; Identity
                </h2>
                <p className="text-xs font-semibold text-[#03203D]/70">
                  Company name, footer bio &amp; copyright
                </p>
              </div>
            </div>
            <div>
              <label className={labelClass}>Company Name</label>
              <input
                type="text"
                className={inputClass}
                value={settings.brand.companyName}
                onChange={(e) =>
                  updateField("brand", "companyName", e.target.value)
                }
              />
            </div>
            <div>
              <label className={labelClass}>Footer Description</label>
              <textarea
                rows={3}
                className={inputClass}
                value={settings.brand.footerDescription}
                onChange={(e) =>
                  updateField("brand", "footerDescription", e.target.value)
                }
              />
            </div>
            <div>
              <label className={labelClass}>Copyright Text</label>
              <input
                type="text"
                className={inputClass}
                value={settings.brand.copyrightText}
                onChange={(e) =>
                  updateField("brand", "copyrightText", e.target.value)
                }
              />
            </div>
          </section>
        )}

        {showReach && (
          <section className={glassCardClass}>
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#03203D] via-[#639CC5] to-transparent opacity-80" />
            <div className="flex items-center gap-3 pb-3 border-b border-[#03203D]/12">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#03203D] text-white shadow-sm">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-[#021528]">
                  Contact &amp; Location
                </h2>
                <p className="text-xs font-semibold text-[#03203D]/70">
                  Synced with footer &amp; contact details
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Primary Email</label>
                <input
                  type="email"
                  className={inputClass}
                  value={settings.contact.email}
                  onChange={(e) =>
                    updateField("contact", "email", e.target.value)
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  type="text"
                  className={inputClass}
                  value={settings.contact.phone}
                  onChange={(e) =>
                    updateField("contact", "phone", e.target.value)
                  }
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Office Address</label>
              <input
                type="text"
                className={inputClass}
                value={settings.contact.address}
                onChange={(e) =>
                  updateField("contact", "address", e.target.value)
                }
              />
            </div>
            <div>
              <label className={labelClass}>Working Hours</label>
              <input
                type="text"
                className={inputClass}
                value={settings.contact.workingHours}
                onChange={(e) =>
                  updateField("contact", "workingHours", e.target.value)
                }
              />
            </div>
            <div>
              <label className={labelClass}>Google Maps URL</label>
              <input
                type="url"
                className={inputClass}
                value={settings.contact.googleMapsUrl}
                onChange={(e) =>
                  updateField("contact", "googleMapsUrl", e.target.value)
                }
              />
            </div>
          </section>
        )}

        {showReach && (
          <section className={glassCardClass}>
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#03203D] via-[#639CC5] to-transparent opacity-80" />
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#03203D]/12">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#03203D] text-white shadow-sm">
                  <Share2 className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#021528]">
                    Social Media Links
                  </h2>
                  <p className="text-xs font-semibold text-[#03203D]/70">
                    Official Facebook, Instagram &amp; TikTok URLs
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleFillSynthbitSocials}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#639CC5]/50 bg-white/90 px-2.5 py-1.5 text-[11px] font-bold text-[#03203D] hover:bg-[#03203D] hover:text-white transition cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                <span>Fill SynthBit URLs</span>
              </button>
            </div>
            <div>
              <label className={labelClass}>Facebook URL</label>
              <input
                type="url"
                placeholder={SYNTHBIT_SOCIAL_URLS.facebook}
                className={inputClass}
                value={settings.socials.facebook}
                onChange={(e) =>
                  updateField("socials", "facebook", e.target.value)
                }
              />
            </div>
            <div>
              <label className={labelClass}>Instagram URL</label>
              <input
                type="url"
                placeholder={SYNTHBIT_SOCIAL_URLS.instagram}
                className={inputClass}
                value={settings.socials.instagram}
                onChange={(e) =>
                  updateField("socials", "instagram", e.target.value)
                }
              />
            </div>
            <div>
              <label className={labelClass}>TikTok URL</label>
              <input
                type="url"
                placeholder={SYNTHBIT_SOCIAL_URLS.tiktok}
                className={inputClass}
                value={settings.socials.tiktok}
                onChange={(e) =>
                  updateField("socials", "tiktok", e.target.value)
                }
              />
            </div>
          </section>
        )}

        {showIdentity && (
          <section className={glassCardClass}>
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#03203D] via-[#639CC5] to-transparent opacity-80" />
            <div className="flex items-center gap-3 pb-3 border-b border-[#03203D]/12">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#03203D] text-white shadow-sm">
                <Globe className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-[#021528]">
                  Default SEO &amp; Metadata
                </h2>
                <p className="text-xs font-semibold text-[#03203D]/70">
                  Search titles &amp; descriptions
                </p>
              </div>
            </div>
            <div>
              <label className={labelClass}>Default Meta Title</label>
              <input
                type="text"
                className={inputClass}
                value={settings.seo.defaultMetaTitle}
                onChange={(e) =>
                  updateField("seo", "defaultMetaTitle", e.target.value)
                }
              />
            </div>
            <div>
              <label className={labelClass}>Default Meta Description</label>
              <textarea
                rows={3}
                className={inputClass}
                value={settings.seo.defaultMetaDescription}
                onChange={(e) =>
                  updateField("seo", "defaultMetaDescription", e.target.value)
                }
              />
            </div>
          </section>
        )}
      </div>

      {/* Live Preview Drawer */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#021528]/45 backdrop-blur-sm">
          <div className="relative h-full w-full max-w-xl overflow-y-auto border-l border-[#639CC5]/40 bg-[#F5F9FC] p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#03203D]/15 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#021528]">
                  Live Website Preview
                </h2>
                <p className="text-xs font-semibold text-[#03203D]/70">
                  Reflects current form values before publishing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-xl border border-[#03203D]/20 bg-white p-2 text-[#021528] hover:bg-slate-100 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Footer Mock */}
            <div className="rounded-2xl border border-[#639CC5]/35 bg-white p-5 shadow-sm space-y-4">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#639CC5]">
                Footer Preview
              </div>
              <div className="text-base font-extrabold text-[#021528]">
                {settings.brand.companyName || "SynthBit Group Pvt. Ltd."}
              </div>
              <p className="text-xs font-medium leading-relaxed text-[#03203D]/85">
                {settings.brand.footerDescription}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-[#021528] pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#639CC5] shrink-0" />
                  <span className="truncate">{settings.contact.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#639CC5] shrink-0" />
                  <span>{settings.contact.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#639CC5] shrink-0" />
                  <span className="truncate">{settings.contact.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#639CC5] shrink-0" />
                  <span className="truncate">
                    {settings.contact.workingHours}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {(
                  [
                    ["Facebook", settings.socials.facebook],
                    ["Instagram", settings.socials.instagram],
                    ["TikTok", settings.socials.tiktok],
                  ] as const
                )
                  .filter(([, url]) => Boolean(url?.trim()))
                  .map(([label, url]) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#03203D]/15 bg-[#F5F9FC] px-2.5 py-1 text-[11px] font-bold text-[#021528] hover:border-[#03203D]/40"
                    >
                      <span>{label}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
              </div>
              <div className="pt-2 border-t border-slate-100 text-[11px] font-semibold text-[#03203D]/70">
                {settings.brand.copyrightText}
              </div>
            </div>

            {/* Search Snippet Mock */}
            <div className="rounded-2xl border border-[#639CC5]/35 bg-white p-5 shadow-sm space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#639CC5]">
                Search Snippet
              </div>
              <div className="text-sm font-bold text-[#0b4375]">
                {settings.seo.defaultMetaTitle}
              </div>
              <p className="text-xs font-medium leading-relaxed text-[#03203D]/85">
                {settings.seo.defaultMetaDescription}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}