import Link from 'next/link';
import {
  ArrowRight,
  Cloud,
  BrainCircuit,
  ShieldCheck,
  Globe,
  Database,
  Share2,
  Zap,
} from 'lucide-react';

const partners = [
  { name: 'QUANTUM', icon: Globe },
  { name: 'CYBERFLOW', icon: Zap },
  { name: 'APEX DATA', icon: Database },
  { name: 'CLOUDSCALE', icon: Cloud },
  { name: 'SYNAPSE', icon: Share2 },
];

const capabilities = [
  {
    title: 'Cloud Architecture & DevOps',
    description:
      'Resilient multi-cloud deployments, automated CI/CD pipelines, and containerized microservices engineered for zero downtime.',
    icon: Cloud,
  },
  {
    title: 'AI & Machine Learning',
    description:
      'Custom LLM integrations, predictive analytics engines, and intelligent automation workflows tailored to enterprise data.',
    icon: BrainCircuit,
  },
  {
    title: 'Cybersecurity & Zero-Trust',
    description:
      'End-to-end threat intelligence, penetration testing, and zero-trust network architectures protecting critical infrastructure.',
    icon: ShieldCheck,
  },
];

export default function Capabilities() {
  return (
    <>
      {/* Trusted Enterprises Strip */}
      <section className="border-y border-white/10 bg-[#0e0720]/70 py-10">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-gray-400 uppercase">
            Trusted by Leading Global Enterprises
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-8 sm:gap-14">
            {partners.map((partner) => {
              const Icon = partner.icon;
              return (
                <div
                  key={partner.name}
                  className="flex items-center gap-2.5 text-gray-400 transition-colors hover:text-purple-300"
                >
                  <Icon className="h-5 w-5 text-purple-400" />
                  <span className="text-sm font-bold tracking-wider">{partner.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 01 | Specialized Capabilities Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <span className="text-xs font-bold tracking-[0.2em] text-purple-400 uppercase">
              01 | Specialized Capabilities
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Full-Spectrum IT & AI Solutions
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-2xl border border-[#2b1d4d] bg-[#150d2b]/80 p-7 transition-all hover:-translate-y-1 hover:border-purple-500/60 hover:shadow-[0_0_30px_rgba(124,58,237,0.2)]"
                >
                  <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-purple-500/30 bg-purple-950/60 text-purple-400 group-hover:text-purple-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-gray-400">
                    {item.description}
                  </p>
                  <Link
                    href="/services"
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-purple-400 transition-colors group-hover:text-purple-300"
                  >
                    Explore Solution
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}