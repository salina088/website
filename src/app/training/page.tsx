import type { ComponentType } from "react";
import {
  getEnrollmentsPageContent,
  type EnrollmentsHeroContent,
  type LearningStudioContent,
  type ProgramsSectionContent,
  type TestimonialsSectionContent,
} from "../../lib/enrollmentsContent";
import { TrainingHero as BaseTrainingHero } from "../../components/training/TrainingHero";
import { TrainingShowcase as BaseTrainingShowcase } from "../../components/training/TrainingShowcase";
import { InternshipFeatures as BaseInternshipFeatures } from "../../components/training/InternshipFeatures";
import { TeamTestimonials as BaseTeamTestimonials } from "../../components/training/TeamTestimonials";
import Footer from "../../components/home/Footer";
import { ScrollReveal } from "../../components/about/ScrollReveal";

export const dynamic = "force-dynamic";

const TrainingHero = BaseTrainingHero as ComponentType<{
  content?: EnrollmentsHeroContent;
}>;
const TrainingShowcase = BaseTrainingShowcase as ComponentType<{
  content?: LearningStudioContent;
}>;
const InternshipFeatures = BaseInternshipFeatures as ComponentType<{
  content?: ProgramsSectionContent;
}>;
const TeamTestimonials = BaseTeamTestimonials as ComponentType<{
  content?: TestimonialsSectionContent;
}>;

export default async function TrainingPage() {
  let content;
  try {
    content = await getEnrollmentsPageContent();
  } catch {
    content = undefined;
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-[#f7f8fb] text-[#10243d]">
      <ScrollReveal variant="up" delayMs={0} threshold={0.05}>
        <TrainingHero content={content?.hero} />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={80} threshold={0.1}>
        <TrainingShowcase content={content?.learningStudio} />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={100} threshold={0.1}>
        <InternshipFeatures content={content?.programsSection} />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={120} threshold={0.1}>
        <TeamTestimonials content={content?.testimonialsSection} />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={140} threshold={0.08}>
        <Footer />
      </ScrollReveal>
    </main>
  );
}