'use client';

import { MapPin, Navigation, ExternalLink } from 'lucide-react';

const MAP_QUERY = 'SynthBit Technologies Pvt Ltd, 6 Amarpath, Butwal 32907, Nepal';
const EMBED_SRC = `https://www.google.com/maps?q=${encodeURIComponent(
  MAP_QUERY
)}&hl=en&z=16&output=embed`;
const EXTERNAL_MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  MAP_QUERY
)}`;

export default function SynthBitMap() {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[#5b6ee1]/15 bg-white shadow-[0_12px_36px_rgba(91,110,225,0.08)]">
      <div className="flex items-center justify-between gap-3 border-b border-[#5b6ee1]/15 bg-[#f8f9ff] px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#5b6ee1]/20 bg-white text-[#5b6ee1]">
            <MapPin className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-[#182033]">
              SynthBit Technologies Pvt. Ltd.
            </h3>
            <p className="truncate text-xs text-[#52607a]">
              6 Amarpath, Butwal 32907
            </p>
          </div>
        </div>

        <a
          href={EXTERNAL_MAP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#5b6ee1] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4f62d6]"
        >
          <Navigation className="h-3 w-3" />
          <span>Maps</span>
          <ExternalLink className="h-3 w-3 opacity-85" />
        </a>
      </div>

      <div className="relative h-[230px] w-full bg-[#f8f9ff] sm:h-[250px]">
        <iframe
          title="SynthBit Technologies Pvt Ltd Location Map"
          src={EMBED_SRC}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0"
          allowFullScreen
        />
      </div>
    </div>
  );
}