import type { ComponentType } from "react";
import { AboutHero } from "../../components/about/AboutHero";
import { AboutFeatures } from "../../components/about/AboutFeatures";
import { CompanyOverview } from "../../components/about/CompanyOverview";
import { CompanyGoals } from "../../components/about/CompanyGoals";
import { CoreValues } from "../../components/about/CoreValues";
import { KeyMilestones } from "../../components/about/KeyMilestones";
import { CompanyCulture } from "../../components/about/CompanyCulture";
import { AboutCta } from "../../components/about/AboutCta";
import Footer from "../../components/home/Footer";
import { ScrollReveal } from "../../components/about/ScrollReveal";
import { aboutData } from "../../data/about";
import { getAboutContent } from "../../lib/aboutcontent";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AnyProps = Record<string, unknown>;

const Hero = AboutHero as ComponentType<AnyProps>;
const Features = AboutFeatures as ComponentType<AnyProps>;
const Overview = CompanyOverview as ComponentType<AnyProps>;
const Goals = CompanyGoals as ComponentType<AnyProps>;
const Values = CoreValues as ComponentType<AnyProps>;
const Milestones = KeyMilestones as ComponentType<AnyProps>;
const Culture = CompanyCulture as ComponentType<AnyProps>;
const Cta = AboutCta as ComponentType<AnyProps>;

function isRecord(value: unknown): value is AnyProps {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeSection(
  dbValue: unknown,
  fallbackValue: unknown
): unknown {
  if (Array.isArray(dbValue)) {
    return dbValue.length > 0 ? dbValue : fallbackValue;
  }
  if (isRecord(dbValue) && isRecord(fallbackValue)) {
    const merged: AnyProps = { ...fallbackValue };
    for (const [k, v] of Object.entries(dbValue)) {
      if (v !== undefined && v !== null) {
        merged[k] = v;
      }
    }
    return merged;
  }
  return dbValue ?? fallbackValue;
}

export default async function AboutPage() {
  let rawAbout: AnyProps | null = null;
  try {
    const fetched = await getAboutContent();
    if (isRecord(fetched)) {
      rawAbout = fetched;
    }
  } catch (err) {
    console.error("[AboutPage] getAboutContent failed:", err);
  }

  const fallback = aboutData as AnyProps;
  const about = rawAbout ?? fallback;

  const pick = (key: string) => mergeSection(about[key], fallback[key]);

  return (
    <main className="theme-periwinkle min-h-screen bg-[#f8f9ff] text-[#182033] transition-colors duration-300">
      <Hero data={pick("hero")} />

      <Features data={pick("features")} />

      <ScrollReveal variant="zoom" delayMs={100}>
        <Cta data={pick("cta")} />
      </ScrollReveal>

      <section className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-stretch gap-8 px-6 lg:grid-cols-12">
          <ScrollReveal variant="left" delayMs={80} className="lg:col-span-6">
            <Overview data={pick("overview")} />
          </ScrollReveal>
          <ScrollReveal variant="right" delayMs={160} className="lg:col-span-6">
            <Goals goals={pick("goals")} />
          </ScrollReveal>
        </div>

        <ScrollReveal variant="up" delayMs={80}>
          <Values data={pick("values")} />
        </ScrollReveal>

        <ScrollReveal variant="up" delayMs={80}>
          <Milestones data={pick("milestones")} />
        </ScrollReveal>

        <ScrollReveal variant="up" delayMs={80}>
          <Culture data={pick("culture")} />
        </ScrollReveal>
      </section>

      <Footer />
    </main>
  );
}