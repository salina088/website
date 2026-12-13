import React from "react";

interface ServicesHeroProps {
  headlineTop?: string;
  headlineBottom?: string;
  leadDescription: string;
}

export const ServicesHero: React.FC<ServicesHeroProps> = ({
  headlineTop = "Services Crafted",
  headlineBottom = "For Lasting Impact",
  leadDescription,
}) => {
  return (
    <div className="mx-auto max-w-5xl text-center">
      <h1
        id="services-title"
        className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-extrabold tracking-[-0.035em] leading-[0.98] text-[#081C34]"
      >
        <span className="block">{headlineTop}</span>
        <span className="mt-2 block font-serif italic font-bold tracking-[-0.01em] text-[1.08em] leading-[1.02] bg-gradient-to-r from-[#173F73] via-[#2B65A8] to-[#5B93CE] bg-clip-text text-transparent">
          {headlineBottom}
        </span>
      </h1>

      <p className="mx-auto mt-7 max-w-3xl text-lg sm:text-xl lg:text-[1.3rem] font-semibold leading-[1.65] tracking-[-0.01em] text-[#45586E]">
        {leadDescription}
      </p>
    </div>
  );
};

export default ServicesHero;