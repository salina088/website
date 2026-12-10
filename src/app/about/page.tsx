import { AboutHero } from "../../components/about/AboutHero";
import { AboutFeatures } from "../../components/about/AboutFeatures";
import { CompanyOverview } from "../../components/about/CompanyOverview";
import { CompanyGoals } from "../../components/about/CompanyGoals";
import { CoreValues } from "../../components/about/CoreValues";
import {KeyMilestones} from "../../components/about/KeyMilestones";
import { CompanyCulture } from "../../components/about/CompanyCulture";
import { AboutCta } from "../../components/about/AboutCta";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#070812] text-white">
      <AboutHero />
      <AboutFeatures />
      <AboutCta />

      <section className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-stretch gap-8 px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <CompanyOverview />
          </div>
          <div className="lg:col-span-6">
            <CompanyGoals />
          </div>
        </div>
        <CoreValues/>
        <KeyMilestones/>
        <CompanyCulture/>
      </section>
    </main>
  );
}