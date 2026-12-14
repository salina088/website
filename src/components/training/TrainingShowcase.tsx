"use client";

import { useState } from "react";
import { ArrowRight, Clock, Sparkles, Star, Users } from "lucide-react";
import { trainingData } from "../../data/training";
import { ScrollReveal } from "../about/ScrollReveal";
import { EnrollModal, type TrainingProgramItem } from "./EnrollModal";

interface CourseItem {
  id: string;
  title: string;
  level: string;
  summary: string;
  duration: string;
  students: string;
  rating: string;
  image: string;
  imageAlt: string;
}

const TRAINING_PROGRAMS: CourseItem[] = [
  {
    id: "fullstack",
    title: "Fullstack",
    level: "beginner",
    summary:
      "Fullstack Development covering modern frontend interfaces, backend APIs, and database workflows.",
    duration: "120 hours",
    students: "10+ students",
    rating: "4.5 rating",
    image: "/images/training/fullstack.jpg",
    imageAlt: "Fullstack Development program",
  },
  {
    id: "frontend",
    title: "FrontEnd",
    level: "beginner",
    summary:
      "FrontEnd Development with semantic HTML, modern CSS, responsive layouts, and interactive UI.",
    duration: "80 hours",
    students: "7+ students",
    rating: "4.5 rating",
    image: "/images/training/frontend.jpg",
    imageAlt: "FrontEnd Development program",
  },
  {
    id: "cyber-security",
    title: "Cyber Security",
    level: "beginner",
    summary:
      "Get to learn about cyber security fundamentals, threat awareness, and defensive best practices.",
    duration: "60 hours",
    students: "4+ students",
    rating: "4.5 rating",
    image: "/images/training/cybersecurity.jpg",
    imageAlt: "Cyber Security training program",
  },
  {
    id: "ai-training",
    title: "Artificial Intelligence Training",
    level: "beginner",
    summary:
      "Our Artificial Intelligence Training program introduces learners to AI fundamentals, data workflows, and practical applications.",
    duration: "80 hours",
    students: "2+ students",
    rating: "4.5 rating",
    image: "/images/training/ai.jpg",
    imageAlt: "Artificial Intelligence Training program",
  },
  {
    id: "devops",
    title: "DevOps",
    level: "beginner",
    summary:
      "Our DevOps Training program helps learners understand modern deployment, automation, and cloud operations.",
    duration: "60 hours",
    students: "4+ students",
    rating: "4.5 rating",
    image: "/images/training/devp.jpg",
    imageAlt: "DevOps training program",
  },
];

export function TrainingShowcase() {
  const { showcase } = trainingData;
  const [selectedProgram, setSelectedProgram] =
    useState<TrainingProgramItem | null>(null);

  return (
    <section
      id="training-programs"
      className="relative overflow-hidden border-b border-[#a9c4e3]/40 bg-gradient-to-b from-[#ffffff] via-[#f7f8fb] to-[#eef4fc]/55 py-16 sm:py-24"
    >
      <div className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-[#83a9d7]/20 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        {/* Top Studio Showcase */}
        <ScrollReveal variant="up" delayMs={60}>
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-[#83a9d7]/55 bg-[#ffffff] p-2.5 shadow-[0_20px_50px_rgba(16,36,61,0.09)]">
                <img
                  src="/images/training/lecture.jpg"
                  alt={showcase.imageAlt}
                  className="h-72 w-full rounded-2xl border border-[#dce5f1] bg-[#eef4fc] object-cover sm:h-96"
                />
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#537ca9] uppercase">
                  <span className="text-[#3569a6]">✳</span>
                  <span>{showcase.kicker}</span>
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[#10243d] sm:text-4xl">
                  {showcase.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#64758a] sm:text-base">
                  {showcase.description}
                </p>
              </div>

              <div className="space-y-3.5">
                {showcase.pillars.map((pillar, index) => (
                  <ScrollReveal
                    key={pillar.num}
                    variant="up"
                    delayMs={90 + index * 70}
                  >
                    <div className="group flex items-start gap-4 rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-4 shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)]">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#10243d] font-mono text-xs font-extrabold text-[#ffffff] transition-colors group-hover:bg-[#0d2038]">
                        {pillar.num}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#0d2038] sm:text-base">
                          {pillar.label}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#4c617a] sm:text-sm">
                          {pillar.detail}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Comprehensive Training Programs Grid */}
        <div className="mt-20">
          <ScrollReveal variant="up" delayMs={80}>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/55 bg-[#ffffff] px-3.5 py-1 font-mono text-xs font-semibold tracking-[0.2em] text-[#537ca9] uppercase shadow-[0_6px_16px_rgba(16,36,61,0.04)]">
                <Sparkles className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>OUR PROGRAMS</span>
              </span>

              <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#10243d] sm:text-4xl">
                Comprehensive{" "}
                <span className="font-serif italic font-semibold text-[#3569a6]">
                  Training
                </span>{" "}
                <span className="text-[#0d2038]">Programs</span>
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#64758a] sm:text-base">
                Industry-aligned courses designed to make you job-ready.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TRAINING_PROGRAMS.map((course, index) => (
              <ScrollReveal
                key={course.id}
                variant="up"
                delayMs={100 + index * 80}
              >
                <article className="group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#83a9d7]/50 bg-[#ffffff] p-4 shadow-[0_14px_36px_rgba(16,36,61,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3569a6]/70 hover:shadow-[0_20px_44px_rgba(16,36,61,0.11)]">
                  <div>
                    <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-[#dce5f1] bg-gradient-to-br from-[#eef4fc] to-[#10243d]">
                      <img
                        src={course.image}
                        alt={course.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-3 right-3 rounded-full border border-[#83a9d7]/55 bg-[#ffffff]/95 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#3569a6] shadow-xs">
                        {course.level}
                      </span>
                    </div>

                    <h3 className="mt-4 font-[family-name:var(--font-heading)] text-lg font-extrabold text-[#10243d]">
                      {course.title}
                    </h3>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#64758a] sm:text-sm">
                      {course.summary}
                    </p>
                  </div>

                  <div className="mt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dce5f1] pt-3 text-xs text-[#64758a]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#3569a6]" />
                        <span>{course.duration}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#3569a6]" />
                        <span>{course.students}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-[#3569a6]" />
                        <span>{course.rating}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedProgram({ id: course.id, title: course.title })
                      }
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10243d] px-4 py-2.5 text-xs font-semibold text-[#ffffff] shadow-[0_10px_20px_rgba(16,36,61,0.16)] transition-all hover:bg-[#0d2038] sm:text-sm"
                    >
                      <span>Enroll Now</span>
                      <ArrowRight className="h-4 w-4 text-[#a9c4e3]" />
                    </button>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      <EnrollModal
        program={selectedProgram}
        onClose={() => setSelectedProgram(null)}
      />
    </section>
  );
}