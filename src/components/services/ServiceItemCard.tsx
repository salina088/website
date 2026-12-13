import React from "react";
import type { ServiceDescriptionItem } from "../../data/servicesData";

interface ServiceItemCardProps {
  item: ServiceDescriptionItem;
}

export const ServiceItemCard: React.FC<ServiceItemCardProps> = ({ item }) => {
  return (
    <article className="border-t border-[#C5D6EB] pt-7">
      <div className="flex items-center gap-3">
        <span className="font-serif italic text-lg font-bold text-[#2B65A8]">
          {item.id}
        </span>
        <span className="h-[1px] w-10 bg-[#9BB9DC]" />
      </div>

      <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] leading-[1.15] text-[#081C34]">
        {item.title}
      </h2>

      <p className="mt-3.5 text-[15px] sm:text-base font-medium leading-[1.78] text-[#485B72]">
        {item.description}
      </p>
    </article>
  );
};

export default ServiceItemCard;