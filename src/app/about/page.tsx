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

export default function AboutPage() {
  return (
    <main className="theme-periwinkle min-h-screen bg-[#f8f9ff] text-[#182033] transition-colors duration-300">
      <AboutHero />

      <AboutFeatures />

      <ScrollReveal variant="zoom" delayMs={100}>
        <AboutCta />
      </ScrollReveal>

      <section className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-stretch gap-8 px-6 lg:grid-cols-12">
          <ScrollReveal variant="left" delayMs={80} className="lg:col-span-6">
            <CompanyOverview />
          </ScrollReveal>
          <ScrollReveal variant="right" delayMs={160} className="lg:col-span-6">
            <CompanyGoals />
          </ScrollReveal>
        </div>

        <ScrollReveal variant="up" delayMs={80}>
          <CoreValues />
        </ScrollReveal>

        <ScrollReveal variant="up" delayMs={80}>
          <KeyMilestones />
        </ScrollReveal>

        <ScrollReveal variant="up" delayMs={80}>
          <CompanyCulture />
        </ScrollReveal>
      </section>

      <Footer />
    </main>
  );
}