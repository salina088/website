"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  ImageIcon,
  Star,
  Users,
} from "lucide-react";
import {
  EnrollModal,
  type TrainingProgramItem as ModalProgramItem,
} from "./EnrollModal";
import type { ProgramsSectionContent } from "../../lib/enrollmentsContent.shared";

export interface TrainingProgramItem {
  id: string;
  title: string;
  subtitle: string;
  level?: string;
  image?: string;
  fallbackImage?: string;
  imageAlt?: string;
  description?: string;
  extraInfo?: string;
  duration: string;
  students: string;
  rating: string;
  href?: string;
}

type ProgramsSectionInput = Partial<ProgramsSectionContent> & {
  heading?: string;
  title?: string;
};

interface InternshipFeaturesProps {
  content?: ProgramsSectionInput;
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
    fallbackImage: "/images/training/fullstack.jpg",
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
    fallbackImage: "/images/training/frontend.jpg",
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
    fallbackImage: "/images/training/cybersecurity.jpg",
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
    fallbackImage: "/images/training/ai.jpg",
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
    fallbackImage: "/images/training/devp.jpg",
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

const FALLBACK_BY_ID = new Map(
  DEFAULT_PROGRAMS.map((p) => [p.id.toLowerCase(), p])
);

function pickText(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function resolveProgramImageUrl(
  rawUrl: string | undefined,
  fallback: string
): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return fallback;

  const normalized = trimmed.replace(/\\/g, "/");
  if (normalized.includes("/images/training/")) {
    return normalized.slice(normalized.indexOf("/images/training/"));
  }

  if (
    normalized.startsWith("/") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("http://")
  ) {
    return normalized;
  }

  return `/${normalized.replace(/^\/+/, "")}`;
}

export function InternshipFeatures({
  content,
  programs,
  eyebrow = "Our Programs",
  heading = "Comprehensive Training Programs",
  subheading = "Industry-aligned courses designed to make you job-ready",
}: InternshipFeaturesProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [selectedProgram, setSelectedProgram] =
    useState<ModalProgramItem | null>(null);

  const resolvedEyebrow = pickText(content?.badge, eyebrow);
  const resolvedHeading = pickText(
    content?.heading ?? content?.title,
    heading
  );
  const resolvedSubheading = pickText(content?.subtitle, subheading);

  const resolvedPrograms: TrainingProgramItem[] = useMemo(() => {
    const baseList: TrainingProgramItem[] =
      Array.isArray(content?.programs) && content.programs.length > 0
        ? content.programs.map((prog, idx) => {
            const key = (prog.id || prog.title || "").toLowerCase().trim();
            const fallback = FALLBACK_BY_ID.get(key) ?? DEFAULT_PROGRAMS[idx];
            const fallbackImg =
              fallback?.image ||
              DEFAULT_PROGRAMS[idx % DEFAULT_PROGRAMS.length]?.image ||
              "/images/training/fullstack.jpg";

            const id = pickText(prog.id, fallback?.id || `program-${idx}`);
            const title = pickText(prog.title, fallback?.title || "Program");

            return {
              id,
              title,
              subtitle: pickText(prog.subtitle, fallback?.subtitle || ""),
              level: pickText(prog.level, fallback?.level || "beginner"),
              image: resolveProgramImageUrl(prog.imageUrl, fallbackImg),
              fallbackImage: fallbackImg,
              imageAlt: `${title} visual`,
              description: pickText(
                prog.description,
                fallback?.description || ""
              ),
              extraInfo: fallback?.extraInfo,
              duration: pickText(prog.duration, fallback?.duration || "4 weeks"),
              students: pickText(
                prog.studentsLabel,
                fallback?.students || "10+ students"
              ),
              rating: pickText(
                prog.ratingLabel,
                fallback?.rating || "4.8 rating"
              ),
              href: fallback?.href,
            };
          })
        : programs && programs.length > 0
          ? programs.map((prog, idx) => {
              const key = (prog.id || prog.title || "").toLowerCase().trim();
              const fallback = FALLBACK_BY_ID.get(key) ?? DEFAULT_PROGRAMS[idx];
              const fallbackImg =
                prog.fallbackImage ||
                fallback?.image ||
                "/images/training/fullstack.jpg";

              return {
                ...prog,
                image: resolveProgramImageUrl(prog.image, fallbackImg),
                fallbackImage: fallbackImg,
              };
            })
          : DEFAULT_PROGRAMS;

    // Keep any CMS/backend programs and automatically append missing default tracks
    // (such as AI Training and DevOps) so partial DB docs never drop them.
    const presentKeys = new Set(
      baseList.map((p) => (p.id || p.title || "").toLowerCase().trim())
    );

    const missingDefaults = DEFAULT_PROGRAMS.filter(
      (def) =>
        !presentKeys.has(def.id.toLowerCase()) &&
        !presentKeys.has(def.title.toLowerCase())
    );

    return [...baseList, ...missingDefaults];
  }, [content?.programs, programs]);

  useEffect(() => {
    setBrokenImages({});
  }, [resolvedPrograms]);

  const toggleSeeMore = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="internship-features"
      className="overflow-x-clip border-b border-[#c9dcf0] bg-gradient-to-b from-[#f5f9fe] via-[#eef5fc] to-[#ffffff] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Header */}
        <div className="mx-auto mb-11 max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b9d2ec] bg-white px-4 py-1.5 text-xs font-semibold tracking-wider text-[#265685] uppercase shadow-[0_4px_14px_rgba(22,70,118,0.06)]">
            <span className="text-[#164676]">✦</span>
            <span>{resolvedEyebrow}</span>
          </span>

          <h2 className="mt-3.5 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#10243d] sm:text-4xl lg:text-[2.65rem]">
            {resolvedHeading.includes("Training") ? (
              <>
                Comprehensive{" "}
                <span className="font-serif italic font-semibold text-[#164676]">
                  Training
                </span>{" "}
                <span className="text-[#0d2038]">Programs</span>
              </>
            ) : (
              resolvedHeading
            )}
          </h2>

          <p className="mt-2.5 text-sm text-[#5f748d] sm:text-base">
            {resolvedSubheading}
          </p>
        </div>

        {/* 3-Column Card Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {resolvedPrograms.map((program) => {
            const isExpanded = !!expandedIds[program.id];
            const fallbackSrc =
              program.fallbackImage ||
              FALLBACK_BY_ID.get(program.id.toLowerCase())?.image ||
              "/images/training/fullstack.jpg";

            const primaryFailed = !!brokenImages[program.id];
            const fallbackFailed = !!brokenImages[`${program.id}-fallback`];

            const activeSrc = !primaryFailed
              ? program.image || fallbackSrc
              : !fallbackFailed && fallbackSrc !== program.image
                ? fallbackSrc
                : "";

            return (
              <article
                key={program.id}
                className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#c7dcf2] bg-white p-4 shadow-[0_12px_30px_rgba(22,70,118,0.07)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7da7d3] hover:shadow-[0_18px_38px_rgba(22,70,118,0.12)]"
              >
                <div>
                  {/* Image Slot */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#d6e5f5] bg-[#eff5fc]">
                    {activeSrc ? (
                      <img
                        src={activeSrc}
                        alt={program.imageAlt ?? `${program.title} image`}
                        onError={() => {
                          if (!primaryFailed) {
                            setBrokenImages((prev) => ({
                              ...prev,
                              [program.id]: true,
                            }));
                          } else {
                            setBrokenImages((prev) => ({
                              ...prev,
                              [`${program.id}-fallback`]: true,
                            }));
                          }
                        }}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#3569a6]">
                        <ImageIcon className="h-6 w-6 text-[#164676]" />
                        <span className="font-mono text-[11px] font-semibold">
                          Add image in public/images/training/
                        </span>
                      </div>
                    )}

                    {program.level && (
                      <span className="absolute top-3 right-3 rounded-full border border-[#b9d2ec] bg-white/95 px-3 py-0.5 text-[11px] font-semibold text-[#164676] shadow-xs">
                        {program.level}
                      </span>
                    )}
                  </div>

                  {/* Title & Subtitle */}
                  <div className="pt-4">
                    <h3 className="text-lg font-extrabold text-[#10243d]">
                      {program.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5f748d] sm:text-sm">
                      {program.subtitle}
                    </p>
                  </div>

                  {/* Stats Row */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e3eef9] pt-3 text-xs font-medium">
                    <span className="inline-flex items-center gap-1 text-[#465e78]">
                      <Clock className="h-3.5 w-3.5 text-[#164676]" />
                      <span>{program.duration}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#465e78]">
                      <Users className="h-3.5 w-3.5 text-[#164676]" />
                      <span>{program.students}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#164676]">
                      <Star className="h-3.5 w-3.5 text-[#265685]" />
                      <span>{program.rating}</span>
                    </span>
                  </div>

                  {/* Expandable "See more" */}
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => toggleSeeMore(program.id)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#265685] transition hover:text-[#10243d]"
                    >
                      <span>{isExpanded ? "See less" : "See more"}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-2.5 space-y-1.5 rounded-2xl border border-[#c7dcf2] bg-[#f4f9fe] p-3 text-xs leading-relaxed text-[#10243d]">
                        {program.description && <p>{program.description}</p>}
                        {program.extraInfo && (
                          <p className="text-[#4c617a]">{program.extraInfo}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Enroll Pill Button */}
                <div className="mt-4 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedProgram({
                        id: program.id,
                        title: program.title,
                      })
                    }
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#164676] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(22,70,118,0.22)] transition-all hover:bg-[#10355a]"
                  >
                    <span>Enroll Now</span>
                    <ArrowRight className="h-4 w-4 text-[#cfe1f5]" />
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