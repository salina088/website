"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_WEBSITE_SETTINGS,
  mergeWebsiteSettings,
  normalizeSocialLinks,
  sanitizeSocialUrl,
  type SocialLinksCms,
  type WebsiteSettings,
} from "@/lib/settings-cms";

const CMS_KEY = "website-settings";

function extractSettingsPayload(data: unknown): Partial<WebsiteSettings> | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;

  if (obj.payload && typeof obj.payload === "object") {
    return obj.payload as Partial<WebsiteSettings>;
  }
  if (obj.data && typeof obj.data === "object") {
    return obj.data as Partial<WebsiteSettings>;
  }
  return obj as Partial<WebsiteSettings>;
}

export function useWebsiteSettings() {
  const [settings, setSettings] = useState<WebsiteSettings>(
    DEFAULT_WEBSITE_SETTINGS
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/cms?key=${CMS_KEY}`, {
        cache: "no-store",
      });
      if (!res.ok) return;

      const json = await res.json().catch(() => null);
      const raw = extractSettingsPayload(json);
      if (raw) {
        const merged = mergeWebsiteSettings(raw);
        setSettings({
          ...merged,
          socials: normalizeSocialLinks(merged.socials, {
            facebook: "",
            instagram: "",
            tiktok: "",
          }),
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setSocialLink = useCallback(
    (platform: keyof SocialLinksCms, value: string) => {
      setSettings((prev) => ({
        ...prev,
        socials: {
          ...prev.socials,
          [platform]: value,
        },
      }));
    },
    []
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_WEBSITE_SETTINGS);
  }, []);

  const saveSettings = useCallback(
    async (nextDraft: WebsiteSettings = settings) => {
      setSaving(true);
      try {
        const sanitized: WebsiteSettings = mergeWebsiteSettings({
          ...nextDraft,
          socials: normalizeSocialLinks(nextDraft.socials, {
            facebook: "",
            instagram: "",
            tiktok: "",
          }),
        });

        const res = await fetch("/api/cms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            key: CMS_KEY,
            payload: sanitized,
          }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error || "Failed to save website settings.");
        }

        setSettings(sanitized);
        return sanitized;
      } finally {
        setSaving(false);
      }
    },
    [settings]
  );

  return {
    settings,
    setSettings,
    setSocialLink,
    sanitizeSocialUrl,
    resetSettings,
    loading,
    saving,
    refresh,
    saveSettings,
  };
}