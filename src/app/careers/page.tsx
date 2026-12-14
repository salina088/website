import { CareersHero } from "../../components/careers/CareersHero";
import { WhyJoinUs } from "../../components/careers/WhyJoinUs";
import { OpenPositions } from "../../components/careers/OpenPositions";
import { HiringProcess } from "../../components/careers/HiringProcess";
import Footer from "../../components/home/Footer";
import { ScrollReveal } from "../../components/about/ScrollReveal";

export default function CareersPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#f7f8fb] text-[#10243d]">
      <CareersHero />

      <ScrollReveal variant="up" delayMs={80}>
        <WhyJoinUs />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={100}>
        <OpenPositions />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={120}>
        <HiringProcess />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={140}>
        <Footer />
      </ScrollReveal>
    </main>
  );
}