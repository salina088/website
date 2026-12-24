"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_WEBSITE_SETTINGS,
  mergeWebsiteSettings,
  type WebsiteSettings,
} from "@/lib/settings-cms";

export function useWebsiteSettings() {
  const [settings, setSettings] = useState<WebsiteSettings>(
    DEFAULT_WEBSITE_SETTINGS
  );

  useEffect(() => {
    let active = true;
    fetch("/api/cms/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        const payload = data?.payload ?? data;
        if (payload && typeof payload === "object") {
          setSettings(mergeWebsiteSettings(payload));
        }
      })
      .catch(() => {
        // Keep defaults on error
      });
    return () => {
      active = false;
    };
  }, []);

  return settings;
}