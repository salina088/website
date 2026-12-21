"use client";

import React, { createContext, useContext } from "react";
import type { HeroCmsData } from "@/components/home/Hero";
import type { PartnersCmsData } from "@/components/home/Patnerships";
import type { ExpertiseCmsData } from "@/components/home/Expertise";
import type { AboutSynthBitCmsData } from "@/components/home/AboutSynthBit";
import type { TestimonialsCmsData } from "@/components/home/Testimonials";
import type { FooterCmsData } from "@/components/home/Footer";
import type { ServicesPageCmsPayload } from "@/lib/services-cms";

export type HeroContent = HeroCmsData;

export interface HomePageCmsPayload {
  hero: HeroCmsData;
  partners: PartnersCmsData;
  expertise: ExpertiseCmsData;
  about: AboutSynthBitCmsData;
  testimonials: TestimonialsCmsData;
  footer: FooterCmsData;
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

export type AdminFeedback = { type: "ok" | "err"; text: string } | null;
export type ContentKey =
  | "home-page"
  | "home-hero"
  | "services-page"
  | "settings";

export const DEFAULT_HERO: HeroContent = {
  tagline: "SOFTWARE • CLOUD & DEVOPS • DATA & BRANDING",
  headline: "Custom Software",
  highlightText: "Engineered To Scale",
  subheadline:
    "SynthBit builds dependable business applications, resilient cloud infrastructure, and clear visual identities tailored for ambitious teams.",
  primaryCta: "Explore Our Services",
  primaryCtaLabel: "Explore Our Services",
  primaryCtaHref: "/services",
  secondaryCta: "Discover SynthBit",
  secondaryCtaLabel: "Discover SynthBit",
  secondaryCtaHref: "/about",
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

export interface AdminContextValue {
  searchQuery: string;
  hero: HeroContent;
  setHero: React.Dispatch<React.SetStateAction<HeroContent>>;
  homePage: Partial<HomePageCmsPayload>;
  setHomePage: React.Dispatch<React.SetStateAction<Partial<HomePageCmsPayload>>>;
  servicesPage: Partial<ServicesPageCmsPayload>;
  setServicesPage: React.Dispatch<
    React.SetStateAction<Partial<ServicesPageCmsPayload>>
  >;
  settings: SocialSettings;
  setSettings: React.Dispatch<React.SetStateAction<SocialSettings>>;
  submissions: SubmissionsPayload;
  saving: boolean;
  feedback: AdminFeedback;
  setFeedback: React.Dispatch<React.SetStateAction<AdminFeedback>>;
  publishContent: (key: ContentKey, payload: unknown) => Promise<boolean>;
  refreshAll: () => Promise<void>;
  handleSignOut: () => Promise<void>;
}

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used inside /admin/dashboard/layout.tsx");
  }
  return ctx;
}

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