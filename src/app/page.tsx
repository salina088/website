import type { ComponentProps } from 'react';
import Hero from '../components/home/Hero';
import Partnerships from '../components/home/Patnerships';
import Expertise from '../components/home/Expertise';
import AboutSynthBit from '../components/home/AboutSynthBit';
import Testimonials from '../components/home/Testimonials';
import Footer from '../components/home/Footer';
import { getHomeCmsContent, readCmsPayload } from '@/lib/cms-db';
import type { HomeHeroContent, HomePageContent } from '@/lib/home-cms';

export const dynamic = 'force-dynamic';

type HeroProp = ComponentProps<typeof Hero>['data'];
type PartnersProp = ComponentProps<typeof Partnerships>['data'];
type ExpertiseProp = ComponentProps<typeof Expertise>['data'];
type AboutProp = ComponentProps<typeof AboutSynthBit>['data'];
type TestimonialsProp = ComponentProps<typeof Testimonials>['data'];
type FooterProp = ComponentProps<typeof Footer>['data'];

type HeroWithAliases = Partial<HomeHeroContent> & {
  highlightText?: string;
  primaryCta?: string;
  secondaryCta?: string;
};

type HomePageWithOptionalFooter = Partial<HomePageContent> & {
  footer?: Partial<NonNullable<FooterProp>> | null;
};

function normalizeHeroForPublic(raw?: HeroWithAliases | null): HeroProp {
  if (!raw) return undefined;

  const gradientHighlight = raw.gradientHighlight ?? raw.highlightText;
  const primaryCtaLabel = raw.primaryCtaLabel ?? raw.primaryCta;
  const secondaryCtaLabel = raw.secondaryCtaLabel ?? raw.secondaryCta;

  return {
    ...(raw as NonNullable<HeroProp>),
    ...(gradientHighlight !== undefined ? { gradientHighlight } : {}),
    ...(primaryCtaLabel !== undefined ? { primaryCtaLabel } : {}),
    ...(secondaryCtaLabel !== undefined ? { secondaryCtaLabel } : {}),
  } as HeroProp;
}

export default async function HomePage() {
  let homeCms: HomePageWithOptionalFooter | null = null;
  try {
    homeCms = (await getHomeCmsContent()) as HomePageWithOptionalFooter;
  } catch {
    homeCms = await readCmsPayload<HomePageWithOptionalFooter>('home-page');
  }

  const [
    partnersData,
    expertiseData,
    aboutData,
    testimonialsData,
    settingsData,
  ] = await Promise.all([
    readCmsPayload<PartnersProp>('home-partners'),
    readCmsPayload<ExpertiseProp>('home-expertise'),
    readCmsPayload<AboutProp>('home-about'),
    readCmsPayload<TestimonialsProp>('home-testimonials'),
    readCmsPayload<FooterProp>('settings'),
  ]);

  const resolvedHero = normalizeHeroForPublic(
    homeCms?.hero as HeroWithAliases | undefined
  );
  const resolvedPartners = (homeCms?.partners ?? partnersData) as PartnersProp;
  const resolvedExpertise = (homeCms?.expertise ?? expertiseData) as ExpertiseProp;
  const resolvedAbout = (homeCms?.about ?? aboutData) as AboutProp;
  const resolvedTestimonials = (homeCms?.testimonials ??
    testimonialsData) as TestimonialsProp;
  const resolvedFooter = (homeCms?.footer ?? settingsData) as FooterProp;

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