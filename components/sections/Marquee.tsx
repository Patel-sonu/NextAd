"use client";

import { useReducedMotion } from "framer-motion";

const textItems = [
  "SEO & LOCAL SEARCH",
  "GOOGLE ADS",
  "META ADS",
  "PERFORMANCE MARKETING",
  "LEAD GENERATION",
  "CREATIVE CONTENT",
  "STRATEGY & DIRECTION",
  "MEASURABLE PROGRESS",
];

export default function Marquee() {
  const reduce = !!useReducedMotion();
  const items = [...textItems, ...textItems, ...textItems, ...textItems];

  return (
    <section
      id="marquee"
      aria-label="Core capabilities"
      className="group relative w-full select-none overflow-hidden bg-[#FF9B00] py-3.5 sm:py-4"
    >
      <style jsx>{`
        @keyframes nextad-marquee {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .nextad-marquee-track {
          animation: nextad-marquee 26s linear infinite;
        }
        .group:hover .nextad-marquee-track {
          animation-play-state: paused;
        }
      `}</style>

      {/* Edge fades matching orange */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#FF9B00] to-transparent sm:w-20 md:w-36"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#FF9B00] to-transparent sm:w-20 md:w-36"
      />

      <div className="flex items-center overflow-hidden">
        <div
          className={`flex shrink-0 items-center whitespace-nowrap ${
            reduce ? "" : "nextad-marquee-track"
          }`}
        >
          {items.map((item, index) => (
            <div key={index} className="mx-3 flex items-center sm:mx-8">
              <span className="font-[family-name:var(--font-playfair)] text-base font-extrabold uppercase tracking-widest text-[#071B3A] sm:text-2xl md:text-3xl">
                {item}
              </span>
              <span className="mx-3 text-base font-black text-[#071B3A] sm:mx-8 sm:text-2xl">
                •
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
