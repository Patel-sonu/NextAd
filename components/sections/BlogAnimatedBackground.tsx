"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

const FLOW_LINES = [
  { d: "M -80 140 C 280 40, 580 240, 960 130 S 1340 40, 1520 150", dur: 14, op: 0.45 },
  { d: "M -80 320 C 320 220, 620 420, 980 310 S 1340 220, 1520 330", dur: 18, op: 0.35 },
  { d: "M -80 510 C 260 430, 560 580, 940 490 S 1320 420, 1520 520", dur: 22, op: 0.25 },
];

export default function BlogAnimatedBackground() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: "some" });
  const reduce = !!useReducedMotion() || !inView;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#110B29]"
    >
      {/* Unique Indigo-Violet depth wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 18% 12%, rgba(124, 58, 237, 0.26), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 85%, rgba(243, 41, 44, 0.16), transparent 65%)",
        }}
      />

      {/* Drifting aurora orbs */}
      <motion.div
        animate={reduce ? undefined : { x: [0, 80, -30, 0], y: [0, 50, 90, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-32 -top-24 h-[520px] w-[520px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(124,58,237,0.28) 0%, transparent 70%)",
        }}
      />
      <motion.div
        animate={reduce ? undefined : { x: [0, -90, 30, 0], y: [0, 60, -40, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-28 top-1/4 h-[480px] w-[480px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,155,0,0.18) 0%, transparent 70%)",
        }}
      />
      <motion.div
        animate={reduce ? undefined : { x: [0, 60, -60, 0], y: [0, -50, 30, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-140px] left-1/3 h-[460px] w-[460px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(243,41,44,0.17) 0%, transparent 70%)",
        }}
      />

      {/* Subtle dot mesh */}
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, #000 20%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, #000 20%, transparent 80%)",
        }}
      />

      {/* Flowing animated SVG gradient ribbons */}
      <svg
        viewBox="0 0 1440 640"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="blog-bg-wave" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0" />
            <stop offset="35%" stopColor="#A78BFA" stopOpacity="0.8" />
            <stop offset="68%" stopColor="#FF9B00" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#F3292C" stopOpacity="0" />
          </linearGradient>
        </defs>
        {FLOW_LINES.map((line) => (
          <g key={line.d}>
            <path
              d={line.d}
              fill="none"
              stroke="rgba(167, 139, 250, 0.14)"
              strokeWidth={1.2}
            />
            {!reduce && (
              <motion.path
                d={line.d}
                fill="none"
                stroke="url(#blog-bg-wave)"
                strokeWidth={2}
                opacity={line.op}
                strokeDasharray="160 1500"
                animate={{ strokeDashoffset: [1660, 0] }}
                transition={{
                  duration: line.dur,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
