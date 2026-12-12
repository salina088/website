import { TrainingHero } from "../../components/training/TrainingHero";
import { TrainingShowcase } from "../../components/training/TrainingShowcase";
import { InternshipFeatures } from "../../components/training/InternshipFeatures";
import { TeamTestimonials } from "../../components/training/TeamTestimonials";
import Footer from "../../components/home/Footer";
import { ScrollReveal } from "../../components/about/ScrollReveal";

export default function TrainingPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#f7f8fb] text-[#10243d]">
      <ScrollReveal variant="up" delayMs={0} threshold={0.05}>
        <TrainingHero />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={80} threshold={0.1}>
        <TrainingShowcase />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={100} threshold={0.1}>
        <InternshipFeatures />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={120} threshold={0.1}>
        <TeamTestimonials />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={140} threshold={0.08}>
        <Footer />
      </ScrollReveal>
    </main>
  );
}