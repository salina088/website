"use client";

import { useEffect, useState } from "react";

interface AboutImageProps {
  src?: string | null;
  alt: string;
  variant?: "stepped" | "curved";
  fallbackSrc?: string;
}

const DEFAULT_IMAGE = "/images/about/Collaborate.jpg";

function resolveImageSrc(src: string | null | undefined, fallbackSrc: string): string {
  if (typeof src !== "string") return fallbackSrc;
  const trimmed = src.trim();
  return trimmed.length > 0 ? trimmed : fallbackSrc;
}

export function AboutImage({
  src,
  alt,
  variant = "stepped",
  fallbackSrc = DEFAULT_IMAGE,
}: AboutImageProps) {
  const safeFallback = resolveImageSrc(fallbackSrc, DEFAULT_IMAGE);
  const [currentSrc, setCurrentSrc] = useState(() => resolveImageSrc(src, safeFallback));

  useEffect(() => {
    setCurrentSrc(resolveImageSrc(src, safeFallback));
  }, [src, safeFallback]);

  const handleError = () => {
    if (currentSrc !== safeFallback) {
      setCurrentSrc(safeFallback);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#83a9d7]/25 via-[#eef4fc]/40 to-[#4778ae]/15 blur-2xl" />

      {variant === "stepped" ? (
        <div className="relative z-10 grid h-[380px] grid-cols-3 gap-3 sm:h-[420px]">
          <div className="mt-14 overflow-hidden rounded-t-[2.25rem] rounded-b-2xl border border-[#83a9d7]/55 bg-[#eef4fc] p-1 shadow-[0_14px_32px_rgba(16,36,61,0.08)]">
            <img
              src={currentSrc}
              alt={alt}
              onError={handleError}
              className="h-full w-full rounded-t-[2rem] rounded-b-xl border border-[#dce5f1] object-cover object-left"
            />
          </div>
          <div className="mt-7 overflow-hidden rounded-t-[2.25rem] rounded-b-2xl border border-[#3569a6]/45 bg-[#ffffff] p-1 shadow-[0_18px_40px_rgba(16,36,61,0.11)]">
            <img
              src={currentSrc}
              alt={alt}
              onError={handleError}
              className="h-full w-full rounded-t-[2rem] rounded-b-xl border border-[#dce5f1] object-cover object-center"
            />
          </div>
          <div className="overflow-hidden rounded-t-[2.25rem] rounded-b-2xl border border-[#83a9d7]/55 bg-[#eef4fc] p-1 shadow-[0_14px_32px_rgba(16,36,61,0.08)]">
            <img
              src={currentSrc}
              alt={alt}
              onError={handleError}
              className="h-full w-full rounded-t-[2rem] rounded-b-xl border border-[#dce5f1] object-cover object-right"
            />
          </div>
        </div>
      ) : (
        <div className="relative z-10 overflow-hidden rounded-t-[2.5rem] rounded-br-[2.5rem] rounded-bl-2xl border border-[#83a9d7]/55 bg-[#ffffff] p-2 shadow-[0_18px_42px_rgba(16,36,61,0.09)]">
          <img
            src={currentSrc}
            alt={alt}
            onError={handleError}
            className="h-56 w-full rounded-t-[2rem] rounded-br-[2rem] rounded-bl-xl border border-[#dce5f1] object-cover sm:h-64"
          />
        </div>
      )}
    </div>
  );
}