"use client";

import { motion, useReducedMotion } from "framer-motion";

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
  const reduceMotion = !!useReducedMotion();
  const items = [...textItems, ...textItems, ...textItems, ...textItems];

  return (
    // SECTION 2 — Orange bg, Navy text
    <section
      id="marquee"
      aria-label="Core capabilities"
      className="relative w-full overflow-hidden bg-[#FF9B00] py-5 sm:py-6 select-none"
    >
      {/* Edge fades matching orange */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-20 sm:w-36 bg-gradient-to-r from-[#FF9B00] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-20 sm:w-36 bg-gradient-to-l from-[#FF9B00] to-transparent z-10"
      />

      {/* Single scrolling row */}
      <div className="flex overflow-hidden items-center">
        <motion.div
          animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 24,
                  repeat: Infinity,
                  ease: "linear",
                }
          }
          className="flex shrink-0 items-center whitespace-nowrap"
        >
          {items.map((item, index) => (
            <div key={index} className="flex items-center mx-6 sm:mx-10">
              <span className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-widest text-[#071B3A]">
                {item}
              </span>
              {/* Navy dot separator */}
              <span className="mx-6 sm:mx-10 text-[#071B3A] text-2xl sm:text-3xl font-black">
                •
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
