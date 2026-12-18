import { headers } from 'next/headers';
import Hero, { type HeroCmsData } from '../components/home/Hero';
import Partnerships, { type PartnersCmsData } from '../components/home/Patnerships';
import Expertise, { type ExpertiseCmsData } from '../components/home/Expertise';
import AboutSynthBit, { type AboutSynthBitCmsData } from '../components/home/AboutSynthBit';
import Testimonials, { type TestimonialsCmsData } from '../components/home/Testimonials';
import Footer, { type FooterCmsData } from '../components/home/Footer';

export const dynamic = 'force-dynamic';

interface HomeCmsPayload {
  hero?: Partial<HeroCmsData> | null;
  partners?: Partial<PartnersCmsData> | null;
  expertise?: Partial<ExpertiseCmsData> | null;
  about?: Partial<AboutSynthBitCmsData> | null;
  testimonials?: Partial<TestimonialsCmsData> | null;
  footer?: Partial<FooterCmsData> | null;
}

async function getContentByKey<T>(key: string): Promise<T | null> {
  try {
    const hdrs = await headers();
    const host = hdrs.get('x-forwarded-host') ?? hdrs.get('host');
    const proto = hdrs.get('x-forwarded-proto') ?? 'http';
    if (!host) return null;

    const res = await fetch(
      `${proto}://${host}/api/admin/content?key=${encodeURIComponent(key)}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return null;

    const json = await res.json().catch(() => null);
    return (json?.data?.payload ?? null) as T | null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const [
    heroData,
    homePageData,
    partnersData,
    expertiseData,
    aboutData,
    testimonialsData,
    settingsData,
  ] = await Promise.all([
    getContentByKey<Partial<HeroCmsData>>('home-hero'),
    getContentByKey<HomeCmsPayload>('home-page'),
    getContentByKey<Partial<PartnersCmsData>>('home-partners'),
    getContentByKey<Partial<ExpertiseCmsData>>('home-expertise'),
    getContentByKey<Partial<AboutSynthBitCmsData>>('home-about'),
    getContentByKey<Partial<TestimonialsCmsData>>('home-testimonials'),
    getContentByKey<Partial<FooterCmsData>>('settings'),
  ]);

  const resolvedHero = homePageData?.hero ?? heroData;
  const resolvedPartners = homePageData?.partners ?? partnersData;
  const resolvedExpertise = homePageData?.expertise ?? expertiseData;
  const resolvedAbout = homePageData?.about ?? aboutData;
  const resolvedTestimonials = homePageData?.testimonials ?? testimonialsData;
  const resolvedFooter = homePageData?.footer ?? settingsData;

  return (
    <main className="bg-white text-[#03203D]">
      <Hero data={resolvedHero} />
      <Partnerships data={resolvedPartners} />
      <Expertise data={resolvedExpertise} />
      <AboutSynthBit data={resolvedAbout} />
      <Testimonials data={resolvedTestimonials} />
      <Footer data={resolvedFooter} />
    </main>
  );
}