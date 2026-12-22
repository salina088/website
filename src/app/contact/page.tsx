import { Mail, MapPin, Clock, Navigation, ExternalLink } from "lucide-react";
import Footer from "../../components/home/Footer";
import ContactForm from "../../components/contact/ContactForm";
import { getContactContent } from "../../lib/contact-cms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  let content;
  try {
    content = await getContactContent();
  } catch (error) {
    console.error("Failed to load contact-cms content:", error);
    content = await getContactContent();
  }

  return (
    <main className="theme-periwinkle min-h-screen w-full overflow-x-clip bg-[#f8f9ff] text-[#182033]">
      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-12 text-center">
          <span className="inline-block rounded-full border border-[#5b6ee1]/20 bg-white px-4 py-1 text-xs font-bold tracking-wider text-[#5b6ee1] uppercase">
            {content.heroBadge}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-[#182033] sm:text-4xl">
            {content.heroTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#52607a]">
            {content.heroSubtitle}
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#5b6ee1]/15 bg-white p-6 shadow-[0_8px_24px_rgba(91,110,225,0.06)]">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef1fc] text-[#5b6ee1]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#182033]">
                    {content.officeLabel}
                  </h2>
                  <p className="mt-1 text-sm text-[#52607a]">
                    {content.officeAddress}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#5b6ee1]/15 bg-white p-6 shadow-[0_8px_24px_rgba(91,110,225,0.06)]">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef1fc] text-[#5b6ee1]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#182033]">
                    {content.emailLabel}
                  </h2>
                  <p className="mt-1 text-sm text-[#52607a]">{content.email}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#5b6ee1]/15 bg-white p-6 shadow-[0_8px_24px_rgba(91,110,225,0.06)]">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef1fc] text-[#5b6ee1]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#182033]">
                    {content.workingHoursLabel}
                  </h2>
                  <p className="mt-1 text-sm text-[#52607a]">
                    {content.workingHours}
                  </p>
                </div>
              </div>
            </div>

            {/* Map Card Directly Below Working Hours */}
            <div className="w-full overflow-hidden rounded-2xl border border-[#5b6ee1]/15 bg-white shadow-[0_12px_36px_rgba(91,110,225,0.08)]">
              <div className="flex flex-col justify-between gap-3 border-b border-[#5b6ee1]/15 bg-[#f8f9ff] px-4 py-3.5 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#5b6ee1]/20 bg-white text-[#5b6ee1]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-[#182033]">
                      {content.mapTitle}
                    </h2>
                    <p className="truncate text-xs text-[#52607a]">
                      {content.mapSubtitle}
                    </p>
                  </div>
                </div>

                <a
                  href={content.mapOpenUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#5b6ee1] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#4f62d6]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Open in Maps</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                </a>
              </div>

              <div className="relative h-[260px] w-full bg-[#f8f9ff]">
                <iframe
                  title={content.mapTitle}
                  src={content.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}