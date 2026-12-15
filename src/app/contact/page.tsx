import { Mail, MapPin, Clock } from "lucide-react";
import Footer from "../../components/home/Footer";
import ContactForm from "../../components/contact/ContactForm";

export default function ContactPage() {
  return (
    <main className="theme-periwinkle min-h-screen bg-[#f8f9ff] text-[#182033]">
      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="mb-12 text-center">
          <span className="inline-block rounded-full border border-[#5b6ee1]/20 bg-white px-4 py-1 text-xs font-bold tracking-wider text-[#5b6ee1] uppercase">
            Contact Us
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-[#182033] sm:text-4xl">
            Get in Touch With SynthBit
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#52607a]">
            Have a question about our services, partnerships, or support? Send us a message and our team will respond promptly.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#5b6ee1]/15 bg-white p-6 shadow-[0_8px_24px_rgba(91,110,225,0.06)]">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef1fc] text-[#5b6ee1]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#182033]">Our Office</h2>
                  <p className="mt-1 text-sm text-[#52607a]">
                    Butwal-06, Amarpath, Rupandehi, Nepal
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
                  <h2 className="text-sm font-bold text-[#182033]">Email Us</h2>
                  <p className="mt-1 text-sm text-[#52607a]">
                    info@synthbitgroup.com
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#5b6ee1]/15 bg-white p-6 shadow-[0_8px_24px_rgba(91,110,225,0.06)]">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef1fc] text-[#5b6ee1]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#182033]">Working Hours</h2>
                  <p className="mt-1 text-sm text-[#52607a]">
                    Sunday – Friday: 10:00 AM – 6:00 PM
                  </p>
                </div>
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