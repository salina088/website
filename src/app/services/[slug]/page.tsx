import Link from "next/link";
import { notFound } from "next/navigation";
import { servicesData } from "../../../data/servicesData";
import {
  buildDefaultCapabilities,
  buildDefaultDeliverables,
  DEFAULT_DETAIL_LABELS,
  type ServiceItemCms,
} from "../../../lib/services-cms";
import {
  getServicesPageData,
  slugifyService,
} from "../../../lib/services-cms-server";

export const dynamic = "force-dynamic";

interface TrackDetail {
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  pills: string[];
  details: string[];
}

const trackDetails: TrackDetail[] = [
  {
    slug: "track-01",
    number: "01",
    title: "Data Analytics & Business Intelligence",
    subtitle: "Clarity across every daily metric",
    description:
      "Interactive reporting dashboards and structured data pipelines that turn daily records into clear, actionable insights for faster decisions.",
    image: "/images/data.jpg",
    pills: ["Live KPI Dashboards", "Automated Reports", "Trend Forecasting"],
    details: [
      "Consolidate sales, operations, and customer metrics into one reliable dashboard.",
      "Automate recurring daily, weekly, and monthly reports to save manual spreadsheet work.",
      "Spot performance trends early so teams can adjust strategy with confidence.",
    ],
  },
  {
    slug: "track-02",
    number: "02",
    title: "IT Consulting & Maintenance Support",
    subtitle: "Steady care that keeps teams moving",
    description:
      "Proactive infrastructure audits, preventive maintenance, and responsive local technical care designed to keep your operations running smoothly.",
    image: "/images/It.jpg",
    pills: ["System Health Audits", "Scheduled Backups", "Dedicated Support"],
    details: [
      "Identify bottlenecks and security gaps before they disrupt daily team workflows.",
      "Maintain regular backups and timely updates across workstations and servers.",
      "Get fast, practical troubleshooting when issues come up.",
    ],
  },
  {
    slug: "track-03",
    number: "03",
    title: "Graphic Design & Branding Solutions",
    subtitle: "Visual identity built to stand out",
    description:
      "Cohesive brand identities, typography systems, and clean visual layouts crafted to give your organization a memorable presence everywhere.",
    image: "/images/design.jpg",
    pills: ["Brand Identity", "UI Design Systems", "Campaign Visuals"],
    details: [
      "Build a consistent visual language across logos, color palettes, and typography.",
      "Create reusable design components and templates for marketing and digital products.",
      "Deliver clear, print- and web-ready assets that represent your brand accurately.",
    ],
  },
  {
    slug: "track-04",
    number: "04",
    title: "Cloud Computing & DevOps",
    subtitle: "Resilient hosting and effortless releases",
    description:
      "Dependable cloud architecture and streamlined deployment pipelines that keep your applications online, secure, and ready to scale.",
    image: "/images/devop.jpg",
    pills: ["Managed Cloud Setup", "Smooth Deployments", "Uptime & Security"],
    details: [
      "Configure clean, scalable hosting environments tailored to your application load.",
      "Automate builds and deployments to reduce release errors and downtime.",
      "Monitor uptime, access controls, and environment configuration continuously.",
    ],
  },
];

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

function cleanList(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
    .filter(Boolean);
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const normalized = decodeURIComponent(slug).toLowerCase().trim();
  const cmsData = await getServicesPageData();
  const cmsServices = cmsData.services;
  const labels = cmsData.detailLabels ?? DEFAULT_DETAIL_LABELS;

  let serviceIndex = cmsServices.findIndex(
    (item) =>
      item.id.toLowerCase() === normalized ||
      slugifyService(item.title) === normalized
  );

  if (serviceIndex === -1) {
    const num = Number(normalized);
    if (
      !Number.isNaN(num) &&
      Number.isInteger(num) &&
      num >= 1 &&
      num <= cmsServices.length
    ) {
      serviceIndex = num - 1;
    }
  }

  if (serviceIndex !== -1) {
    const service = cmsServices[serviceIndex] as ServiceItemCms & {
      imageSrc?: string;
      highlights?: string[];
    };
    const fallback = servicesData[serviceIndex] as
      | (ServiceItemCms & { imageSrc?: string; highlights?: string[] })
      | undefined;

    const serviceNumber = String(serviceIndex + 1).padStart(2, "0");
    const totalNumber = String(cmsServices.length).padStart(2, "0");

    const imageUrl =
      service.image ||
      service.imageSrc ||
      fallback?.image ||
      fallback?.imageSrc ||
      "";

    const idealFor = service.idealFor ?? fallback?.idealFor;

    const cmsCapabilities = cleanList(service.capabilities);
    const fallbackCapabilities = cleanList(
      fallback?.capabilities ?? fallback?.highlights
    );
    const highlights =
      cmsCapabilities.length > 0
        ? cmsCapabilities
        : fallbackCapabilities.length > 0
          ? fallbackCapabilities
          : buildDefaultCapabilities(service.title);

    const cmsDeliverables = cleanList(service.deliverables);
    const fallbackDeliverables = cleanList(fallback?.deliverables);
    const deliverables =
      cmsDeliverables.length > 0
        ? cmsDeliverables
        : fallbackDeliverables.length > 0
          ? fallbackDeliverables
          : buildDefaultDeliverables(service.title);

    return (
      <main className="min-h-screen bg-gradient-to-b from-[#eef4fc] via-[#f7f8fb] to-white px-6 py-28 text-[#03203D] sm:px-10 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#639CC5]/30 pb-6">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.22em] text-[#2B638E] transition-colors hover:text-[#03203D]"
            >
              <span>←</span>
              <span>Back to Services</span>
            </Link>

            <span className="rounded-full border border-[#639CC5]/40 bg-white px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#03203D]">
              Service {serviceNumber} / {totalNumber}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {cmsServices.map((item, idx) => {
              const isCurrent = idx === serviceIndex;
              const numLabel = String(idx + 1).padStart(2, "0");
              return (
                <Link
                  key={`${item.id}-${idx}`}
                  href={`/services/${encodeURIComponent(item.id)}`}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                    isCurrent
                      ? "bg-[#03203D] text-white shadow-sm"
                      : "border border-[#639CC5]/35 bg-white/85 text-[#4c617a] hover:border-[#2B638E] hover:text-[#03203D]"
                  }`}
                >
                  {numLabel} · {item.title}
                </Link>
              );
            })}
          </div>

          <div className="mt-12 grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-block text-[11px] font-extrabold uppercase tracking-[0.3em] text-[#2B638E]">
                {service.id} / Expertise Detail
              </span>

              <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#03203D] sm:text-5xl lg:text-6xl">
                {service.title}
              </h1>

              <div className="my-6 h-[2px] w-20 bg-gradient-to-r from-[#03203D] to-[#639CC5]" />

              <p className="text-base leading-relaxed text-[#4c617a] sm:text-lg">
                {service.description}
              </p>

              {idealFor && (
                <p className="mt-4 rounded-2xl border border-[#639CC5]/30 bg-white/85 p-4 text-sm font-medium text-[#2B638E]">
                  <strong className="font-extrabold text-[#03203D]">
                    Best for:{" "}
                  </strong>
                  {idealFor}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/start-project"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#03203D] px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_14px_30px_-12px_rgba(3,32,61,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#174673]"
                >
                  <span>Start Your Project</span>
                  <span>→</span>
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[#639CC5]/50 bg-white px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#03203D] transition-colors hover:bg-[#eef4fc]"
                >
                  <span>Contact Us</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[24px_90px_24px_90px] border border-[#639CC5]/45 bg-white shadow-[0_24px_50px_-24px_rgba(3,32,61,0.25)]">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={service.title}
                    className="aspect-[5/3] h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[5/3] w-full items-center justify-center bg-[#eef4fc] p-6 text-center text-sm font-bold text-[#4c617a]">
                    {service.title}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-2">
            <section className="rounded-3xl border border-[#639CC5]/30 bg-white p-8 shadow-xs">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.26em] text-[#2B638E]">
                {labels.capabilitiesEyebrow}
              </h2>
              <h3 className="mt-2 text-2xl font-extrabold text-[#03203D]">
                {labels.capabilitiesHeading}
              </h3>
              <ul className="mt-6 space-y-3.5 text-sm leading-relaxed text-[#4c617a] sm:text-base">
                {highlights.map((point, i) => (
                  <li key={`${point}-${i}`} className="flex items-start gap-3">
                    <span className="mt-1 text-xs font-black text-[#2B638E]">
                      ✦
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-3xl border border-[#639CC5]/30 bg-white p-8 shadow-xs">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.26em] text-[#2B638E]">
                {labels.deliverablesEyebrow}
              </h2>
              <h3 className="mt-2 text-2xl font-extrabold text-[#03203D]">
                {labels.deliverablesHeading}
              </h3>
              <ul className="mt-6 space-y-3.5 text-sm leading-relaxed text-[#4c617a] sm:text-base">
                {deliverables.map((item, i) => (
                  <li key={`${item}-${i}`} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e2eefb] text-[10px] font-extrabold text-[#03203D]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    );
  }

  const matchedTrack = trackDetails.find((t) => t.slug === normalized);
  if (!matchedTrack) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#eef4fc] via-[#f7f8fb] to-white px-6 py-28 text-[#03203D] sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#639CC5]/30 pb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.22em] text-[#2B638E] transition-colors hover:text-[#03203D]"
          >
            <span>←</span>
            <span>Back to Home</span>
          </Link>

          <span className="rounded-full border border-[#639CC5]/40 bg-white px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#03203D]">
            Track {matchedTrack.number} / 04
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {trackDetails.map((item) => {
            const isCurrent = item.slug === matchedTrack.slug;
            return (
              <Link
                key={item.slug}
                href={`/services/${item.slug}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                  isCurrent
                    ? "bg-[#03203D] text-white shadow-sm"
                    : "border border-[#639CC5]/35 bg-white/85 text-[#4c617a] hover:border-[#2B638E] hover:text-[#03203D]"
                }`}
              >
                {item.number} · {item.title}
              </Link>
            );
          })}
        </div>

        <div className="mt-12 grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-block text-[11px] font-extrabold uppercase tracking-[0.3em] text-[#2B638E]">
              {matchedTrack.subtitle}
            </span>

            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#03203D] sm:text-5xl">
              {matchedTrack.title}
            </h1>

            <div className="my-6 h-[2px] w-20 bg-gradient-to-r from-[#03203D] to-[#639CC5]" />

            <p className="text-base leading-relaxed text-[#4c617a] sm:text-lg">
              {matchedTrack.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {matchedTrack.pills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-[#639CC5]/35 bg-[#E6EFF6] px-4 py-1.5 text-xs font-bold text-[#03203D]"
                >
                  {pill}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/start-project"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#03203D] px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_14px_30px_-12px_rgba(3,32,61,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#174673]"
              >
                <span>Start Your Project</span>
                <span>→</span>
              </Link>

              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-[#639CC5]/50 bg-white px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#03203D] transition-colors hover:bg-[#eef4fc]"
              >
                <span>All Services</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[24px_90px_24px_90px] border border-[#639CC5]/45 bg-white shadow-[0_24px_50px_-24px_rgba(3,32,61,0.25)]">
              <img
                src={matchedTrack.image}
                alt={matchedTrack.title}
                className="aspect-[5/3] h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <section className="mt-14 rounded-3xl border border-[#639CC5]/30 bg-white p-8 shadow-xs">
          <h2 className="text-xs font-extrabold uppercase tracking-[0.26em] text-[#2B638E]">
            What This Track Covers
          </h2>
          <h3 className="mt-2 text-2xl font-extrabold text-[#03203D]">
            Detailed Breakdown
          </h3>
          <ul className="mt-6 space-y-3.5 text-sm leading-relaxed text-[#4c617a] sm:text-base">
            {matchedTrack.details.map((point, i) => (
              <li key={`${point}-${i}`} className="flex items-start gap-3">
                <span className="mt-1 text-xs font-black text-[#2B638E]">
                  ✦
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}