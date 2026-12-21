import { CareersHero } from "../../components/careers/CareersHero";
import { WhyJoinUs } from "../../components/careers/WhyJoinUs";
import { OpenPositions } from "../../components/careers/OpenPositions";
import { HiringProcess } from "../../components/careers/HiringProcess";
import Footer from "../../components/home/Footer";
import { ScrollReveal } from "../../components/about/ScrollReveal";
import { getCareersPageContent } from "../../lib/careerscontent.server";

export const dynamic = "force-dynamic";

export default async function CareersPage() {
  const content = await getCareersPageContent();

  return (
    <main className="min-h-screen overflow-x-clip bg-[#f7f8fb] text-[#10243d]">
      <CareersHero content={content.hero} roles={content.roles} />

      <ScrollReveal variant="up" delayMs={80}>
        <WhyJoinUs items={content.culture} />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={100}>
        <OpenPositions roles={content.roles} />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={120}>
        <HiringProcess steps={content.hiring} />
      </ScrollReveal>

      <ScrollReveal variant="up" delayMs={140}>
        <Footer />
      </ScrollReveal>
    </main>
  );
}