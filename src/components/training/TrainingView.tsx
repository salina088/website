import { TrainingHero } from "./TrainingHero";
import { TrainingShowcase } from "./TrainingShowcase";
import { InternshipFeatures } from "./InternshipFeatures";
import { TeamTestimonials } from "./TeamTestimonials";

export function TrainingView() {
  return (
    <>
      <TrainingHero />
      <TrainingShowcase />
      <InternshipFeatures />
      <TeamTestimonials />
    </>
  );
}