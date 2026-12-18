import type React from "react";
import { createContext, useContext } from "react";
export type NavKey =
  | "dashboard"
  | "home"
  | "about"
  | "services"
  | "enrollments"
  | "careers"
  | "contact"
  | "projects"
  | "settings"
  | "security";

export interface HeroContent {
  tagline: string;
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface SocialSettings {
  facebook: string;
  instagram: string;
  tiktok: string;
  linkedin: string;
}

export interface SubmissionRecord {
  _id: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  course?: string;
  roleTitle?: string;
  projectType?: string;
  company?: string;
  message?: string;
  coverNote?: string;
  createdAt?: string;
}

export interface SubmissionsPayload {
  enrollments: SubmissionRecord[];
  messages: SubmissionRecord[];
  applications: SubmissionRecord[];
  inquiries: SubmissionRecord[];
}

export interface NavItem {
  key: NavKey;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const DEFAULT_HERO: HeroContent = {
  tagline: "SOFTWARE • CLOUD & DEVOPS • DATA & BRANDING",
  headline: "Custom Software Engineered To Scale",
  subheadline:
    "SynthBit builds dependable business applications, resilient cloud infrastructure, and clear visual identities tailored for ambitious teams.",
  primaryCta: "Explore Our Services",
  secondaryCta: "Discover SynthBit",
};

export const DEFAULT_SETTINGS: SocialSettings = {
  facebook: "",
  instagram: "",
  tiktok: "",
  linkedin: "",
};

export const EMPTY_SUBMISSIONS: SubmissionsPayload = {
  enrollments: [],
  messages: [],
  applications: [],
  inquiries: [],
};

export function formatAdminDate(iso?: string): string {
  if (!iso) return "Recent";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
export type Feedback = { type: "ok" | "err"; text: string } | null;

export interface AdminContextValue {
  searchQuery: string;
  hero: HeroContent;
  setHero: React.Dispatch<React.SetStateAction<HeroContent>>;
  settings: SocialSettings;
  setSettings: React.Dispatch<React.SetStateAction<SocialSettings>>;
  submissions: SubmissionsPayload;
  saving: boolean;
  feedback: Feedback;
  publishContent: (
    key: "home-hero" | "settings",
    payload: HeroContent | SocialSettings
  ) => Promise<void>;
  handleSignOut: () => Promise<void>;
}

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used inside /admin/dashboard/layout.tsx");
  }
  return ctx;
}