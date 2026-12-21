import ServicesOverview from "@/components/services/ServicesOverview";
import Footer, { type FooterCmsData } from "@/components/home/Footer";
import { readCmsPayload } from "@/lib/cms-db";
import {
  normalizeServicesPagePayload,
  type ServicesPageCmsPayload,
} from "@/lib/services-cms";
import {
  servicesData,
  methodologySteps,
  pillarsData,
} from "@/data/servicesData";

export const dynamic = "force-dynamic";

type HomeCmsDoc = {
  footer?: Partial<FooterCmsData> | null;
};

export default async function ServicesPage() {
  let servicesPayload: Partial<ServicesPageCmsPayload> | null | undefined = null;
  let homePayload: HomeCmsDoc | null | undefined = null;

  try {
    [servicesPayload, homePayload] = await Promise.all([
      readCmsPayload<Partial<ServicesPageCmsPayload>>("services-page"),
      readCmsPayload<HomeCmsDoc>("home-page"),
    ]);
  } catch (err) {
    console.error("[/services] CMS read failed, using defaults:", err);
  }

  const cms = normalizeServicesPagePayload(servicesPayload ?? undefined, {
    services: servicesData,
    methodologySteps,
    pillars: pillarsData,
  });

  return (
    <main className="min-h-screen bg-[#F4F8FB] text-[#03203D]">
      <ServicesOverview data={cms} />
      <Footer data={homePayload?.footer} />
    </main>
  );
}