"use client";

import { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Sparkles,
} from "lucide-react";
import { ScrollReveal } from "../about/ScrollReveal";

interface JobOpening {
  id: string;
  code: string;
  title: string;
  department: "Engineering" | "Design" | "Internship";
  location: string;
  type: string;
  experience: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  href: string;
}

const OPEN_ROLES: JobOpening[] = [
  {
    id: "frontend-developer",
    code: "SB-01",
    title: "Frontend Developer (React / Next.js)",
    department: "Engineering",
    location: "Butwal / Hybrid",
    type: "Full-Time",
    experience: "1–2 Years",
    summary:
      "Build responsive, accessible, high-craft web interfaces using React, Next.js, TypeScript, and Tailwind CSS.",
    responsibilities: [
      "Build modular UI components and clean responsive layouts from design specs.",
      "Integrate REST APIs and maintain predictable client-side state.",
      "Partner with designers and backend engineers on performance and UX polish.",
    ],
    requirements: [
      "Strong hands-on experience with React, Next.js, TypeScript, and Tailwind CSS.",
      "Keen eye for typography, spacing, and cross-device responsiveness.",
      "Familiarity with Git branching workflows and pull request reviews.",
    ],
    href: "/contact?role=frontend-developer",
  },
  {
    id: "fullstack-developer",
    code: "SB-02",
    title: "Full-Stack Web Developer",
    department: "Engineering",
    location: "Butwal / Hybrid",
    type: "Full-Time",
    experience: "1–3 Years",
    summary:
      "Develop end-to-end web applications spanning modern frontends, Node.js APIs, and database architectures.",
    responsibilities: [
      "Design and maintain scalable APIs, authentication flows, and database models.",
      "Build clean client-side interfaces and real-time application workflows.",
      "Deploy, monitor, and troubleshoot production cloud environments.",
    ],
    requirements: [
      "Experience with Node.js, TypeScript, React/Next.js, and MongoDB or PostgreSQL.",
      "Solid understanding of RESTful design, security hygiene, and Git.",
      "Strong debugging and collaborative problem-solving habits.",
    ],
    href: "/contact?role=fullstack-developer",
  },
  {
    id: "ui-ux-designer",
    code: "SB-03",
    title: "UI/UX & Brand Designer",
    department: "Design",
    location: "Butwal / Hybrid",
    type: "Full-Time",
    experience: "1+ Years",
    summary:
      "Design intuitive user journeys, cohesive design systems, and crisp brand visuals for web and mobile products.",
    responsibilities: [
      "Create wireframes, interactive prototypes, and scalable Figma component libraries.",
      "Collaborate closely with frontend developers for pixel-accurate implementation.",
      "Craft brand identities, editorial graphics, and marketing assets.",
    ],
    requirements: [
      "Strong portfolio showcasing modern web UI/UX and typography systems.",
      "Fluency in Figma and component-based design thinking.",
      "Clear communication and openness to iterative studio feedback.",
    ],
    href: "/contact?role=ui-ux-designer",
  },
  {
    id: "software-intern",
    code: "SB-04",
    title: "Software Engineering Intern",
    department: "Internship",
    location: "Butwal (On-Site)",
    type: "Internship",
    experience: "Freshers / Final Year",
    summary:
      "Kickstart your engineering career working alongside senior mentors on real client codebases and UI systems.",
    responsibilities: [
      "Assist in building UI sections, resolving bugs, and writing clean component code.",
      "Participate in daily standups, code reviews, and sprint planning.",
      "Document features and write structured test cases.",
    ],
    requirements: [
      "Foundational knowledge of HTML, CSS, JavaScript/TypeScript, and Git.",
      "Eagerness to learn fast, take constructive feedback, and write clean code.",
      "Pursuing or recently completed a degree in CS/IT or equivalent.",
    ],
    href: "/contact?role=software-intern",
  },
];

const DEPARTMENTS = ["All", "Engineering", "Design", "Internship"] as const;

export function OpenPositions() {
  const [selectedDept, setSelectedDept] =
    useState<(typeof DEPARTMENTS)[number]>("All");
  const [expandedId, setExpandedId] = useState<string | null>(
    "frontend-developer"
  );

  const filteredRoles =
    selectedDept === "All"
      ? OPEN_ROLES
      : OPEN_ROLES.filter((role) => role.department === selectedDept);

  return (
    <section
      id="open-positions"
      className="relative overflow-hidden border-b border-[#a9c4e3]/40 bg-gradient-to-b from-[#eef4fc]/65 via-[#f7f8fb] to-[#ffffff] py-16 sm:py-24"
    >
      {/* Ambient Ice-Blue Glow */}
      <div className="pointer-events-none absolute top-20 right-1/4 h-80 w-80 rounded-full bg-[#83a9d7]/20 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        {/* Section Header */}
        <ScrollReveal variant="up" delayMs={60}>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/55 bg-[#ffffff] px-3.5 py-1 font-mono text-xs font-semibold tracking-[0.2em] text-[#537ca9] uppercase shadow-[0_6px_16px_rgba(16,36,61,0.04)]">
              <Sparkles className="h-3.5 w-3.5 text-[#3569a6]" />
              <span>OPEN POSITIONS</span>
            </span>

            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#10243d] sm:text-4xl">
              Current{" "}
              <span className="font-serif italic font-semibold text-[#3569a6]">
                Opportunities
              </span>{" "}
              <span className="text-[#0d2038]">at SynthBit</span>
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#64758a] sm:text-base">
              Filter by team and inspect full role details before applying.
              Don&apos;t see an exact match? Send us a general application.
            </p>
          </div>
        </ScrollReveal>

        {/* Department Filter Pills */}
        <ScrollReveal variant="up" delayMs={120}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            {DEPARTMENTS.map((dept) => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                    active
                      ? "bg-[#10243d] text-[#ffffff] shadow-[0_10px_22px_rgba(16,36,61,0.18)]"
                      : "border border-[#83a9d7]/55 bg-[#ffffff] text-[#4c617a] hover:border-[#3569a6] hover:bg-[#eef4fc] hover:text-[#10243d]"
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Roles Accordion Stack */}
        <div className="mt-10 space-y-4">
          {filteredRoles.map((role, index) => {
            const isOpen = expandedId === role.id;

            return (
              <ScrollReveal
                key={role.id}
                variant="up"
                delayMs={100 + index * 80}
              >
                <article className="overflow-hidden rounded-3xl border border-[#83a9d7]/50 bg-[#ffffff] shadow-[0_14px_36px_rgba(16,36,61,0.06)] transition-all duration-200 hover:border-[#3569a6]/70 hover:shadow-[0_20px_44px_rgba(16,36,61,0.1)]">
                  <div className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#10243d] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#ffffff]">
                          {role.code}
                        </span>
                        <span className="rounded-full border border-[#83a9d7]/55 bg-[#eef4fc] px-3 py-0.5 text-xs font-semibold text-[#3569a6]">
                          {role.department}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64758a]">
                          <MapPin className="h-3.5 w-3.5 text-[#3569a6]" />
                          <span>{role.location}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64758a]">
                          <Briefcase className="h-3.5 w-3.5 text-[#3569a6]" />
                          <span>{role.type}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64758a]">
                          <Clock className="h-3.5 w-3.5 text-[#3569a6]" />
                          <span>{role.experience}</span>
                        </span>
                      </div>

                      <h3 className="font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#10243d]">
                        {role.title}
                      </h3>

                      <p className="max-w-2xl text-sm leading-relaxed text-[#64758a]">
                        {role.summary}
                      </p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isOpen ? null : role.id)
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-[#10243d] px-5 py-2.5 text-xs font-semibold text-[#ffffff] shadow-[0_10px_20px_rgba(16,36,61,0.16)] transition-all hover:bg-[#0d2038] sm:text-sm"
                      >
                        <span>{isOpen ? "Hide Details" : "Role Details"}</span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-[#a9c4e3]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-[#a9c4e3]" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expandable Responsibilities & Requirements Drawer */}
                  {isOpen && (
                    <div className="border-t border-[#dce5f1] bg-gradient-to-br from-[#f7f8fb] to-[#eef4fc]/55 px-6 py-6">
                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="rounded-2xl border border-[#83a9d7]/40 bg-[#ffffff] p-5">
                          <h4 className="font-mono text-xs font-semibold tracking-[0.18em] text-[#537ca9] uppercase">
                            WHAT YOU&apos;LL DO
                          </h4>
                          <ul className="mt-3.5 space-y-2.5">
                            {role.responsibilities.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4c617a] sm:text-sm"
                              >
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3569a6]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-2xl border border-[#83a9d7]/40 bg-[#ffffff] p-5">
                          <h4 className="font-mono text-xs font-semibold tracking-[0.18em] text-[#537ca9] uppercase">
                            WHAT WE LOOK FOR
                          </h4>
                          <ul className="mt-3.5 space-y-2.5">
                            {role.requirements.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4c617a] sm:text-sm"
                              >
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4778ae]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* General Talent Banner */}
        <ScrollReveal variant="up" delayMs={160}>
          <div className="mt-10 rounded-3xl border border-[#83a9d7]/55 bg-gradient-to-r from-[#eef4fc] via-[#ffffff] to-[#eef4fc]/70 p-6 shadow-[0_14px_34px_rgba(16,36,61,0.06)] sm:p-8">
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#537ca9] uppercase">
              OPEN TALENT POOL
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#10243d]">
              Don&apos;t see your exact role listed?
            </h3>
            <p className="mt-1 text-sm text-[#64758a]">
              Send your resume and GitHub/portfolio—we&apos;re always excited
              to meet thoughtful builders.
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}