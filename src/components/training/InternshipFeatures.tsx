"use client";

import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  ImageIcon,
  Star,
  Users,
} from "lucide-react";
import { EnrollModal, type TrainingProgramItem as ModalProgramItem } from "./EnrollModal";

export interface TrainingProgramItem {
  id: string;
  title: string;
  subtitle: string;
  level?: string;
  image?: string;
  imageAlt?: string;
  description?: string;
  extraInfo?: string;
  duration: string;
  students: string;
  rating: string;
  href?: string;
}

interface InternshipFeaturesProps {
  programs?: TrainingProgramItem[];
  eyebrow?: string;
  heading?: string;
  subheading?: string;
}

const DEFAULT_PROGRAMS: TrainingProgramItem[] = [
  {
    id: "fullstack",
    title: "Fullstack",
    subtitle: "Fullstack Development",
    level: "beginner",
    image: "/images/training/fullstack.jpg",
    imageAlt: "Fullstack Development visual",
    description:
      "Build complete applications across front-end interfaces, backend services, and databases with guided mentorship.",
    extraInfo:
      "Includes API design, state management, database modeling, and deployment workflows.",
    duration: "1 hours",
    students: "10+ students",
    rating: "4.5 rating",
    href: "/contact?program=fullstack",
  },
  {
    id: "frontend",
    title: "FrontEnd",
    subtitle: "FrontEnd Development",
    level: "beginner",
    image: "/images/training/frontend.jpg",
    imageAlt: "FrontEnd Development visual",
    description:
      "Create responsive, clean, and interactive user interfaces with strong layout structure and component polish.",
    extraInfo:
      "Covers modern markup, styling systems, responsiveness, accessibility, and interactive UI patterns.",
    duration: "1 hours",
    students: "7+ students",
    rating: "4.5 rating",
    href: "/contact?program=frontend",
  },
  {
    id: "cyber-security",
    title: "Cyber Security",
    subtitle: "Get to learn about cyber security",
    level: "beginner",
    image: "/images/training/cybersecurity.jpg",
    imageAlt: "Cyber Security visual",
    description:
      "Learn core security fundamentals, threat awareness, access protection, and safe engineering practices.",
    extraInfo:
      "Focuses on common application risks, authentication hygiene, network basics, and defensive habits.",
    duration: "1 hours",
    students: "4+ students",
    rating: "4.5 rating",
    href: "/contact?program=cyber-security",
  },
  {
    id: "ai-training",
    title: "Artificial Intelligence Training",
    subtitle:
      "Our Artificial Intelligence Training program introduces learners to the fundamentals of AI, machine learning, data analysis, and intelligent...",
    level: "beginner",
    image: "/images/training/ai.jpg",
    imageAlt: "Artificial Intelligence Training visual",
    description:
      "Explore practical AI concepts, data workflows, model basics, and real-world problem solving.",
    extraInfo:
      "Covers prompt/data preparation, model evaluation fundamentals, and applied project building.",
    duration: "1 hours",
    students: "2+ students",
    rating: "4.5 rating",
    href: "/contact?program=ai-training",
  },
  {
    id: "devops",
    title: "DevOps",
    subtitle:
      "Our DevOps Training program is designed to help learners understand modern software development, deployment, automation, and...",
    level: "beginner",
    image: "/images/training/devp.jpg",
    imageAlt: "DevOps visual",
    description:
      "Understand version control, build pipelines, containerization, and reliable cloud releases.",
    extraInfo:
      "Includes CI/CD concepts, environment configuration, monitoring basics, and release workflows.",
    duration: "60 hours",
    students: "4+ students",
    rating: "4.5 rating",
    href: "/contact?program=devops",
  },
];

export function InternshipFeatures({
  programs = DEFAULT_PROGRAMS,
  eyebrow = "Our Programs",
  heading = "Comprehensive Training Programs",
  subheading = "Industry-aligned courses designed to make you job-ready",
}: InternshipFeaturesProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [selectedProgram, setSelectedProgram] =
    useState<ModalProgramItem | null>(null);

  const toggleSeeMore = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="internship-features"
      className="overflow-x-clip border-b border-[#a9c4e3]/40 bg-gradient-to-b from-[#f7f8fb] via-[#eef4fc]/55 to-[#ffffff] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Header */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/55 bg-[#eef4fc] px-3.5 py-1 text-xs font-semibold tracking-wider text-[#537ca9] uppercase">
            <span className="text-[#3569a6]">✳</span>
            <span>{eyebrow}</span>
          </span>

          <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#10243d] sm:text-4xl lg:text-[2.65rem]">
            {heading.includes("Training") ? (
              <>
                Comprehensive{" "}
                <span className="font-serif italic font-semibold text-[#3569a6]">
                  Training
                </span>{" "}
                <span className="text-[#0d2038]">Programs</span>
              </>
            ) : (
              heading
            )}
          </h2>

          <p className="mt-2.5 text-sm text-[#64758a] sm:text-base">
            {subheading}
          </p>
        </div>

        {/* 3-Column Card Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((program) => {
            const isExpanded = !!expandedIds[program.id];
            const showImage = !!program.image && !brokenImages[program.id];

            return (
              <article
                key={program.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-4 shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)]"
              >
                <div>
                  {/* Custom Image Slot */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#dce5f1] bg-[#eef4fc]">
                    {showImage ? (
                      <img
                        src={program.image}
                        alt={program.imageAlt ?? `${program.title} image`}
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [program.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#537ca9]">
                        <ImageIcon className="h-6 w-6 text-[#3569a6]" />
                        <span className="font-mono text-[11px] font-semibold">
                          Put your image path here
                        </span>
                      </div>
                    )}

                    {program.level && (
                      <span className="absolute top-3 right-3 rounded-full border border-[#83a9d7]/60 bg-[#eef4fc]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#3569a6] shadow-xs">
                        {program.level}
                      </span>
                    )}
                  </div>

                  {/* Title & Subtitle */}
                  <div className="pt-4">
                    <h3 className="text-lg font-extrabold text-[#10243d]">
                      {program.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64758a] sm:text-sm">
                      {program.subtitle}
                    </p>
                  </div>

                  {/* Stats Row */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#dce5f1] pt-3 text-xs font-medium">
                    <span className="inline-flex items-center gap-1 text-[#4c617a]">
                      <Clock className="h-3.5 w-3.5 text-[#3569a6]" />
                      <span>{program.duration}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#4c617a]">
                      <Users className="h-3.5 w-3.5 text-[#3569a6]" />
                      <span>{program.students}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#3569a6]">
                      <Star className="h-3.5 w-3.5 text-[#4778ae]" />
                      <span>{program.rating}</span>
                    </span>
                  </div>

                  {/* Expandable "See more" */}
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => toggleSeeMore(program.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#537ca9] transition hover:text-[#10243d]"
                    >
                      <span>{isExpanded ? "See less" : "See more"}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-2.5 space-y-1.5 rounded-xl border border-[#a9c4e3]/60 bg-[#eef4fc]/70 p-3 text-xs leading-relaxed text-[#10243d]">
                        {program.description && <p>{program.description}</p>}
                        {program.extraInfo && (
                          <p className="text-[#4c617a]">{program.extraInfo}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Enroll Button */}
                <div className="mt-4 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedProgram({
                        id: program.id,
                        title: program.title,
                      })
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10243d] px-4 py-2.5 text-sm font-semibold text-[#ffffff] shadow-[0_8px_18px_rgba(16,36,61,0.16)] transition-all hover:bg-[#0d2038]"
                  >
                    <span>Enroll Now</span>
                    <ArrowRight className="h-4 w-4 text-[#a9c4e3]" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <EnrollModal
        program={selectedProgram}
        onClose={() => setSelectedProgram(null)}
      />
    </section>
  );
}