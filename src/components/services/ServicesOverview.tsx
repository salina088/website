"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { servicesData, methodologySteps, pillarsData } from "../../data/servicesData";

const INDEX_MARKS = ["✳", "✦", "◇", "✧"];

export const ServicesOverview: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [selectedStep, setSelectedStep] = useState<number>(0);
  const [activePillar, setActivePillar] = useState<number>(0);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const elements = sectionRef.current?.querySelectorAll(".sb-reveal");
    if (!elements || elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const currentMethod = methodologySteps[selectedStep] ?? methodologySteps[0];

  return (
    <section
      ref={sectionRef}
      id="services"
      className="sb-section relative scroll-mt-24 overflow-hidden"
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500;1,600;1,700&display=swap"
      />

      <style>{`
        .sb-section {
          background: linear-gradient(180deg, #eef4fc 0%, #f7f8fb 45%, #ffffff 100%);
          color: #10243d;
          font-family: 'Manrope', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .sb-heading {
          font-family: 'Manrope', sans-serif;
          letter-spacing: -0.06em;
          font-weight: 800;
        }

        .sb-serif {
          font-family: 'Cormorant Garamond', serif;
          font-weight: 600;
          letter-spacing: -0.025em;
        }

        .sb-reveal {
          opacity: 0;
          transform: translateY(32px);
          transition:
            opacity 0.8s cubic-bezier(.22, 1, .36, 1),
            transform 0.8s cubic-bezier(.22, 1, .36, 1);
        }

        .sb-reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        @keyframes sbOrbDrift {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          50% {
            transform: translate3d(-18px, 24px, 0) scale(1.06);
          }
        }

        .sb-orb {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(71, 120, 174, 0.22),
            rgba(128, 166, 221, 0) 70%
          );
          pointer-events: none;
          animation: sbOrbDrift 11s ease-in-out infinite;
        }

        .sb-orb-alt {
          animation-delay: -5.5s;
        }

        .sb-image-wrap {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          background: #dce5f1;
          border-radius: 5px 90px 5px 90px;
          transition:
            border-radius .7s cubic-bezier(.22, 1, .36, 1),
            transform .7s cubic-bezier(.22, 1, .36, 1),
            box-shadow .7s cubic-bezier(.22, 1, .36, 1);
        }

        .sb-image-wrap img {
          width: 100%;
          height: 100%;
          min-height: 260px;
          object-fit: cover;
          transition:
            transform 1s cubic-bezier(.22, 1, .36, 1),
            filter .7s ease;
        }

        .sb-service:hover .sb-image-wrap {
          border-radius: 90px 5px 90px 5px;
          transform: translateY(-6px);
          box-shadow: 0 24px 50px -24px rgba(16, 36, 61, 0.25);
        }

        .sb-service:hover .sb-image-wrap img {
          transform: scale(1.09);
          filter: saturate(1.14);
        }

        .sb-image-wrap::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 1;
          background: linear-gradient(
            120deg,
            transparent 22%,
            rgba(255,255,255,.32) 50%,
            transparent 78%
          );
          transform: translateX(-125%);
          transition: transform .95s cubic-bezier(.22, 1, .36, 1);
          pointer-events: none;
        }

        .sb-service:hover .sb-image-wrap::after {
          transform: translateX(125%);
        }

        .sb-number {
          color: rgba(30, 74, 126, .10);
          transition:
            color .5s ease,
            transform .55s cubic-bezier(.22, 1, .36, 1);
        }

        .sb-service:hover .sb-number {
          color: rgba(71, 120, 174, .28);
          transform: translateY(-10px) scale(1.03);
        }

        .sb-mark {
          display: inline-block;
          transition: transform .55s cubic-bezier(.22, 1, .36, 1), color .35s ease;
        }

        .sb-service:hover .sb-mark {
          transform: rotate(135deg) scale(1.25);
          color: #1e569a;
        }

        .sb-title {
          transition: transform .5s cubic-bezier(.22, 1, .36, 1), color .35s ease;
        }

        .sb-service:hover .sb-title {
          transform: translateX(8px);
          color: #0b1d33;
        }

        .sb-line {
          width: 42px;
          height: 1.5px;
          background: linear-gradient(90deg, #4778ae, #9ab9df);
          transition: width .55s cubic-bezier(.22, 1, .36, 1);
        }

        .sb-service:hover .sb-line {
          width: 92px;
        }

        @keyframes sbStageSlide {
          0% {
            transform: translateY(16px);
          }
          100% {
            transform: translateY(0);
          }
        }

        @keyframes sbPulseRing {
          0%, 100% {
            transform: scale(1);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.45);
            opacity: 0.08;
          }
        }

        @keyframes sbOrbitSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes sbFloatSlow {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-7px);
          }
        }

        @keyframes sbShineBeam {
          0% {
            transform: translateX(-130%) skewX(-20deg);
          }
          100% {
            transform: translateX(240%) skewX(-20deg);
          }
        }

        @keyframes sbCtaFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          50% {
            transform: translate3d(18px, -16px, 0) scale(1.07);
          }
        }

        .sb-stage-enter {
          animation: sbStageSlide 0.45s cubic-bezier(.22, 1, .36, 1) forwards;
        }

        .sb-pulse-ring {
          animation: sbPulseRing 2.4s ease-in-out infinite;
        }

        .sb-orbit-ring {
          animation: sbOrbitSpin 14s linear infinite;
        }

        .sb-pillar-float {
          animation: sbFloatSlow 5.2s ease-in-out infinite;
        }

        .sb-cta-orb {
          animation: sbCtaFloat 9.5s ease-in-out infinite;
        }

        .sb-pillar-card {
          position: relative;
          overflow: hidden;
        }

        .sb-pillar-card::before {
          content: "";
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.55),
            transparent
          );
          opacity: 0;
          pointer-events: none;
        }

        .sb-pillar-card:hover::before {
          opacity: 1;
          animation: sbShineBeam 0.85s cubic-bezier(.22, 1, .36, 1) forwards;
        }

        .sb-cta-btn {
          position: relative;
          overflow: hidden;
        }

        .sb-cta-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.35),
            transparent
          );
          opacity: 0;
          pointer-events: none;
        }

        .sb-cta-btn:hover::before {
          opacity: 1;
          animation: sbShineBeam 0.8s cubic-bezier(.22, 1, .36, 1) forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .sb-reveal {
            opacity: 1;
            transform: none;
            transition: none;
          }

          .sb-section *,
          .sb-section *::before,
          .sb-section *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="relative px-6 py-24 sm:px-10 sm:py-32 lg:px-16">
        {/* Decorative drifting orbs */}
        <div className="sb-orb -right-48 top-10 h-[520px] w-[520px]" />
        <div className="sb-orb sb-orb-alt -left-48 top-[45%] h-[460px] w-[460px]" />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* ================= WHAT WE DELIVER ================= */}
          <header className="sb-reveal mx-auto mb-24 max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-3 text-[10.5px] font-extrabold uppercase tracking-[.36em] text-[#537ca9]">
              <span className="h-px w-9 bg-[#83a9d7]" />
              What We Do
              <span className="h-px w-9 bg-[#83a9d7]" />
            </div>

            <h2 className="sb-heading text-5xl leading-[1.02] sm:text-7xl lg:text-[6.1rem]">
              What We
              <span className="sb-serif mt-1 block italic text-[1.12em] leading-[0.98] text-[#4778ae]">
                Deliver.
              </span>
            </h2>

            <p className="mx-auto mt-7 max-w-xl text-sm font-medium leading-8 text-[#64758a] sm:text-[1.05rem]">
              We turn ambitious ideas into meaningful digital experiences
              through thoughtful design, intelligent technology, and
              purposeful innovation.
            </p>

            <div className="mx-auto mt-9 h-12 w-px bg-gradient-to-b from-[#7da5d4] to-transparent" />
          </header>

          <div className="space-y-28 sm:space-y-36">
            {servicesData.map((item, index) => {
              const isHovered = activeIndex === index;
              const isReverse = index % 2 !== 0;

              return (
                <article
                  key={item.id}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className="sb-service sb-reveal relative grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
                >
                  <div
                    className={`relative z-10 lg:col-span-6 ${
                      isReverse ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <div className="relative">
                      <span
                        aria-hidden="true"
                        className="sb-heading sb-number pointer-events-none absolute -left-3 -top-16 select-none text-[110px] leading-none sm:text-[152px]"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="relative">
                        <div className="mb-6 flex items-center gap-3">
                          <span className="sb-mark text-xl text-[#4778ae]">
                            {INDEX_MARKS[index % INDEX_MARKS.length]}
                          </span>

                          <span className="text-[10.5px] font-extrabold uppercase tracking-[.32em] text-[#6c829e]">
                            {item.id} / Services
                          </span>
                        </div>

                        <h3 className="sb-heading sb-title max-w-lg text-3xl leading-[1.08] sm:text-4xl lg:text-[2.95rem]">
                          {item.title}
                        </h3>

                        <div className="sb-line mt-6 mb-6" />

                        <p className="max-w-lg text-sm font-normal leading-[2.05] text-[#63758a] sm:text-[1.02rem]">
                          {item.description}
                        </p>

                        <div className="mt-8 flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-[#315f95] transition-transform duration-300 group-hover:translate-x-1">
                          <span className="text-lg transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                            ↗
                          </span>
                          <span className="uppercase">Explore our expertise</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`relative lg:col-span-6 ${
                      isReverse ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <div className="absolute -right-4 -top-4 h-full w-full rounded-[5px_90px_5px_90px] border border-[#a9c4e3]/60 transition-transform duration-700 ease-out sm:-right-6 sm:-top-6" />

                    <div className="sb-image-wrap aspect-[5/3]">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className={isHovered ? "scale-105" : ""}
                      />

                      <div className="absolute bottom-5 left-5 z-10 rounded-full border border-white/30 bg-[#10243d]/45 px-4 py-2 text-[10px] font-bold uppercase tracking-[.24em] text-white backdrop-blur-md">
                        {String(index + 1).padStart(2, "0")} — 09
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* ================= OUR METHODOLOGY ================= */}
          <section
            id="methodology"
            className="sb-reveal relative mt-40 scroll-mt-24 border-t border-[#dce5ef] pt-28 sm:mt-48 sm:pt-36"
          >
            <header className="mx-auto mb-20 max-w-4xl text-center">
              <div className="mb-6 inline-flex items-center gap-3 text-[10.5px] font-extrabold uppercase tracking-[.36em] text-[#537ca9]">
                <span className="h-px w-9 bg-[#83a9d7]" />
                Our Methodology
                <span className="h-px w-9 bg-[#83a9d7]" />
              </div>

              <h2 className="sb-heading text-4xl leading-[1.05] sm:text-6xl lg:text-[5.3rem]">
                How We Bring
                <span className="sb-serif mt-2 block italic text-[1.14em] leading-[1.02] text-[#4778ae]">
                  Ideas to Life.
                </span>
              </h2>

              <p className="mx-auto mt-6 max-w-xl text-sm font-medium leading-8 text-[#64758a] sm:text-[1.05rem]">
                A proven, transparent process that delivers results.
              </p>
            </header>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-b border-[#d6e2ef] pb-6">
              {methodologySteps.map((step, idx) => {
                const isSelected = selectedStep === idx;
                return (
                  <button
                    key={step.step}
                    type="button"
                    onClick={() => setSelectedStep(idx)}
                    onMouseEnter={() => setSelectedStep(idx)}
                    className="group/tab relative pb-4 text-left cursor-pointer transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="relative flex h-3 w-3 items-center justify-center">
                        {isSelected && (
                          <span className="sb-pulse-ring absolute inset-0 rounded-full bg-[#4778ae]" />
                        )}
                        <span
                          className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                            isSelected
                              ? "bg-[#10243d]"
                              : "bg-[#9ab9df] group-hover/tab:bg-[#4778ae]"
                          }`}
                        />
                      </span>
                      <span
                        className={`sb-heading text-xs tracking-[0.18em] uppercase transition-colors duration-300 ${
                          isSelected
                            ? "text-[#10243d]"
                            : "text-[#7a92ae] group-hover/tab:text-[#4778ae]"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>

                    <p
                      className={`sb-heading mt-2 text-lg leading-snug sm:text-xl transition-transform duration-300 ${
                        isSelected
                          ? "text-[#10243d] translate-x-0.5"
                          : "text-[#5c728d] group-hover/tab:text-[#10243d] group-hover/tab:translate-x-0.5"
                      }`}
                    >
                      {step.phase}
                    </p>

                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-0 h-[2.5px] bg-gradient-to-r from-[#10243d] via-[#4778ae] to-[#83a9d7] transition-all duration-500 ease-out ${
                        isSelected ? "w-full" : "w-0"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div
              key={currentMethod.step}
              className="sb-stage-enter mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
            >
              <div className="lg:col-span-5 flex items-center gap-6">
                <div className="relative flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="sb-orbit-ring pointer-events-none absolute -inset-3 rounded-full border border-dashed border-[#8fb3dc]/70"
                  />
                  <span className="sb-serif italic text-7xl sm:text-8xl lg:text-[8.2rem] leading-none text-[#4778ae]">
                    {String(selectedStep + 1).padStart(2, "0")}
                  </span>
                </div>

                <div>
                  <span className="inline-flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[.3em] text-[#537ca9]">
                    <span className="sb-mark text-sm">
                      {INDEX_MARKS[selectedStep % INDEX_MARKS.length]}
                    </span>
                    <span>{currentMethod.deliverable}</span>
                  </span>
                  <h3 className="sb-heading mt-2 text-2xl leading-[1.08] sm:text-4xl lg:text-[2.6rem] text-[#10243d]">
                    {currentMethod.phase}
                  </h3>
                </div>
              </div>

              <div className="lg:col-span-7 lg:border-l lg:border-[#d6e2ef] lg:pl-12">
                <p className="text-base sm:text-lg font-normal leading-[1.95] text-[#4e627a]">
                  {currentMethod.summary}
                </p>

                <div className="mt-7 flex items-center gap-3">
                  {methodologySteps.map((s, i) => (
                    <button
                      key={s.step}
                      type="button"
                      aria-label={`Select step ${i + 1}`}
                      onClick={() => setSelectedStep(i)}
                      className={`h-2 rounded-full transition-all duration-400 cursor-pointer ${
                        i === selectedStep
                          ? "w-10 bg-[#10243d]"
                          : "w-2 bg-[#b9d0ea] hover:bg-[#4778ae]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ================= WHAT MAKES US DIFFERENT ================= */}
          <section
            id="what-makes-us-different"
            className="sb-reveal relative mt-40 scroll-mt-24 border-t border-[#dce5ef] pt-28 sm:mt-48 sm:pt-36"
          >
            <header className="mx-auto mb-16 max-w-4xl text-center">
              <div className="mb-6 inline-flex items-center gap-3 text-[10.5px] font-extrabold uppercase tracking-[.36em] text-[#537ca9]">
                <span className="h-px w-9 bg-[#83a9d7]" />
                The SynthBit Edge
                <span className="h-px w-9 bg-[#83a9d7]" />
              </div>

              <h2 className="sb-heading text-4xl leading-[1.04] sm:text-6xl lg:text-[5.2rem]">
                What Makes Us
                <span className="sb-serif mt-2 block italic font-bold text-[1.16em] leading-[1.0] text-[#3569a6]">
                  Different.
                </span>
              </h2>

              <p className="mx-auto mt-6 max-w-2xl text-sm sm:text-[1.08rem] font-semibold leading-8 text-[#4e637c]">
                We combine technical excellence with business acumen to deliver
                solutions that drive real results.
              </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {pillarsData.map((pillar, idx) => {
                const isHighlighted = activePillar === idx;
                return (
                  <div
                    key={pillar.code}
                    onMouseEnter={() => setActivePillar(idx)}
                    onClick={() => setActivePillar(idx)}
                    style={{ animationDelay: `${idx * 420}ms` }}
                    className={`sb-pillar-float sb-pillar-card group/p relative rounded-[30px] border p-8 sm:p-9 cursor-pointer transition-all duration-500 ease-out ${
                      isHighlighted
                        ? "bg-gradient-to-br from-[#e4effc] via-[#f3f8fe] to-white border-[#3569a6]/65 shadow-[0_24px_50px_-24px_rgba(16,36,61,0.25)] -translate-y-1.5"
                        : "bg-white/85 border-[#d8e5f2] hover:border-[#6e9cd0] hover:-translate-y-1"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#e2eefb] px-3.5 py-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.22em] text-[#1d508b] transition-colors duration-300 group-hover/p:bg-[#10243d] group-hover/p:text-white">
                        <span className="sb-mark text-xs">
                          {INDEX_MARKS[idx % INDEX_MARKS.length]}
                        </span>
                        <span>{pillar.tag}</span>
                      </span>

                      <div className="relative flex h-11 w-11 items-center justify-center">
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 rounded-full border border-dashed transition-all duration-500 ${
                            isHighlighted
                              ? "sb-orbit-ring border-[#3569a6]/70 scale-105"
                              : "border-[#b3cde9]/60 group-hover/p:sb-orbit-ring"
                          }`}
                        />
                        <span className="sb-serif italic font-bold text-2xl leading-none text-[#3569a6] transition-transform duration-300 group-hover/p:scale-110">
                          {pillar.code}
                        </span>
                      </div>
                    </div>

                    <h3 className="sb-heading mt-7 text-2xl sm:text-[1.7rem] font-extrabold tracking-[-0.04em] text-[#0d2038] transition-transform duration-300 group-hover/p:translate-x-1">
                      {pillar.title}
                    </h3>

                    <p className="mt-3.5 text-sm sm:text-base font-medium leading-[1.85] text-[#4c617a]">
                      {pillar.detail}
                    </p>

                    <div className="mt-7 h-[2.5px] w-full overflow-hidden rounded-full bg-[#e3edf8]">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r from-[#10243d] via-[#3569a6] to-[#7aa9dc] transition-all duration-500 ease-out ${
                          isHighlighted ? "w-full" : "w-12 group-hover/p:w-28"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ================= CLOSING ================= */}
          <div className="sb-reveal mt-40 border-t border-[#dce5ef] pt-12 text-center">
            <span className="sb-serif text-3xl italic text-[#4778ae] sm:text-4xl">
              Thoughtfully created. Intentionally delivered.
            </span>
          </div>
        </div>
      </div>

      {/* ================= READY TO TRANSFORM YOUR BUSINESS? ================= */}
      <div className="sb-reveal relative overflow-hidden border-t border-[#d2e2f3] bg-gradient-to-br from-[#e3effc] via-[#f1f7fe] to-[#dcebfa] px-6 py-20 sm:px-10 sm:py-24 lg:px-16">
        <div
          aria-hidden="true"
          className="sb-cta-orb pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#4778ae]/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="sb-cta-orb pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#10243d]/10 blur-2xl"
          style={{ animationDelay: "-4.5s" }}
        />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <div className="mb-5 inline-flex items-center gap-3 text-[10.5px] font-extrabold uppercase tracking-[.34em] text-[#3569a6]">
            <span className="h-px w-8 bg-[#6e9cd0]" />
            <span>✦ Build With Intent</span>
            <span className="h-px w-8 bg-[#6e9cd0]" />
          </div>

          <h2 className="sb-heading text-3xl leading-[1.05] text-[#0d2038] sm:text-5xl lg:text-[4rem]">
            Got an Idea Worth
            <span className="sb-serif mt-1 block italic font-bold text-[1.14em] leading-[1.02] text-[#3569a6]">
              Scaling?
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm sm:text-base font-medium leading-8 text-[#4c617a]">
            Tell us what you&apos;re building and we&apos;ll map out the right
            architecture, design, and roadmap to get it moving.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="sb-cta-btn group/cta inline-flex items-center gap-2.5 rounded-full bg-[#10243d] px-7 py-3.5 text-xs sm:text-sm font-bold tracking-[0.04em] text-white shadow-[0_14px_30px_-12px_rgba(16,36,61,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1d3f69]"
            >
              <span>Start Your Project</span>
              <span className="transition-transform duration-300 group-hover/cta:translate-x-1">
                →
              </span>
            </Link>

            <Link
              href="/request-demo"
              className="sb-cta-btn inline-flex items-center gap-2 rounded-full border border-[#5d8ec4] bg-white/85 px-7 py-3.5 text-xs sm:text-sm font-bold tracking-[0.04em] text-[#10243d] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#10243d] hover:bg-white"
            >
              <span>Request a Demo</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesOverview;