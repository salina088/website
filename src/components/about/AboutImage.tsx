interface AboutImageProps {
  src: string;
  alt: string;
  variant?: "stepped" | "curved";
}

export function AboutImage({
  src,
  alt,
  variant = "stepped",
}: AboutImageProps) {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-violet-600/25 via-purple-500/15 to-cyan-500/15 blur-2xl" />

      {variant === "stepped" ? (
        <div className="relative z-10 grid h-[380px] grid-cols-3 gap-3 sm:h-[420px]">
          <div className="mt-14 overflow-hidden rounded-t-[2.25rem] rounded-b-2xl border border-violet-400/25 bg-[#120d26] shadow-[0_0_30px_rgba(109,40,217,0.25)]">
            <img
              src={src}
              alt={alt}
              className="h-full w-full object-cover object-left"
            />
          </div>
          <div className="mt-7 overflow-hidden rounded-t-[2.25rem] rounded-b-2xl border border-violet-400/30 bg-[#120d26] shadow-[0_0_35px_rgba(139,92,246,0.3)]">
            <img
              src={src}
              alt={alt}
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="overflow-hidden rounded-t-[2.25rem] rounded-b-2xl border border-violet-400/25 bg-[#120d26] shadow-[0_0_30px_rgba(109,40,217,0.25)]">
            <img
              src={src}
              alt={alt}
              className="h-full w-full object-cover object-right"
            />
          </div>
        </div>
      ) : (
        <div className="relative z-10 overflow-hidden rounded-t-[2.5rem] rounded-br-[2.5rem] rounded-bl-2xl border border-violet-400/30 bg-[#120d26] p-2 shadow-[0_0_40px_rgba(124,58,237,0.3)]">
          <img
            src={src}
            alt={alt}
            className="h-56 w-full rounded-t-[2rem] rounded-br-[2rem] rounded-bl-xl object-cover sm:h-64"
          />
        </div>
      )}
    </div>
  );
}