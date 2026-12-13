import React from "react";
import type { ServiceCapability } from "../../data/servicesData";

interface ServiceEditorialRowProps {
  service: ServiceCapability;
  reversed?: boolean;
}

export const ServiceEditorialRow: React.FC<ServiceEditorialRowProps> = ({
  service,
  reversed = false,
}) => {
  return (
    <article
      id={service.slug}
      className="scroll-mt-28 border-t border-[#CBD9EC] py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
    >
      {/* Text & Description Side (No Card Box) */}
      <div
        className={`lg:col-span-7 ${
          reversed ? "lg:order-2" : "lg:order-1"
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-serif italic text-xl font-bold text-[#2B65A8]">
            {service.id}
          </span>
          <span className="h-[1px] w-8 bg-[#9BB9DC]" />
          <div className="flex flex-wrap gap-2">
            {service.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B6391]"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <h3 className="mt-4 text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold tracking-[-0.025em] leading-[1.14] text-[#081C34]">
          {service.title}
        </h3>

        <p className="mt-4 text-sm sm:text-base font-medium leading-[1.8] text-[#485B72] max-w-2xl">
          {service.description}
        </p>
      </div>

      {/* Image Slot Side (Drop Your Own Picture Here) */}
      <div
        className={`lg:col-span-5 ${
          reversed ? "lg:order-1" : "lg:order-2"
        }`}
      >
        <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#D4E2F2] bg-gradient-to-br from-[#E6F0FA] via-[#F2F7FD] to-[#DCE9F7]">
          {service.imageSrc ? (
            <img
              src={service.imageSrc}
              alt={service.imageAlt}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center px-4 text-center">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#5D7A9B]">
                Add Image: {service.slug}
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default ServiceEditorialRow;