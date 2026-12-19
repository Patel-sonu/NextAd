"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  Compass,
  Map,
  Rocket,
  SlidersHorizontal,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

type ProcessStep = {
  num: string;
  tag: string;
  title: string;
  description: string;
  Icon: LucideIcon;
};

const steps: ProcessStep[] = [
  {
    num: "01",
    tag: "Audit & Research",
    title: "Discover",
    description:
      "We learn about your business, audience, goals, and current challenges.",
    Icon: Compass,
  },
  {
    num: "02",
    tag: "Focused Roadmap",
    title: "Plan",
    description:
      "We build a focused strategy with clear priorities and success measures.",
    Icon: Map,
  },
  {
    num: "03",
    tag: "Campaign Rollout",
    title: "Launch",
    description:
      "We put the right campaigns and digital experiences into action.",
    Icon: Rocket,
  },
  {
    num: "04",
    tag: "Continuous Tuning",
    title: "Optimise",
    description:
      "We use performance insights to keep improving the work continuously.",
    Icon: SlidersHorizontal,
  },
  {
    num: "05",
    tag: "Compounding Scale",
    title: "Grow",
    description:
      "We share results, identify opportunities, and build on your progress.",
    Icon: TrendingUp,
  },
];

export default function Process() {
  const reduceMotion = !!useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const bgInView = useInView(sectionRef, { amount: "some" });
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });
  const activeInView = useInView(sectionRef, { amount: 0.35 });

  const [activeStep, setActiveStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduceMotion || !activeInView || paused) return;
    const id = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [reduceMotion, activeInView, paused]);

  const gridMask =
    "radial-gradient(ellipse 80% 70% at 50% 50%, #000 25%, transparent 78%)";

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="relative isolate overflow-hidden border-t border-white/10 bg-[#030814] px-4 py-16 text-white sm:px-8 sm:py-24"
    >
      {/* Background: matches Hero / Services / WhyChooseUs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: gridMask,
            WebkitMaskImage: gridMask,
          }}
        />
        <div
          className="absolute left-1/4 top-12 h-[440px] w-[440px] -translate-x-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(243,41,44,0.18) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-0 right-1/4 h-[420px] w-[420px] translate-x-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,155,0,0.14) 0%, transparent 70%)",
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,#030814_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={reduceMotion ? false : { y: 18 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-semibold text-white/80 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              {!reduceMotion && bgInView && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F3292C] opacity-75" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F3292C]" />
            </span>
            <span className="text-[#FF9B00]">Our process</span>
          </p>

          <h2
            id="process-heading"
            className="mt-5 font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl"
          >
            A Clear Path from{" "}
            <span className="bg-gradient-to-r from-[#F3292C] via-[#FF6036] to-[#FF9B00] bg-clip-text text-transparent">
              Idea to Impact.
            </span>
          </h2>

          <p className="mt-4 text-base leading-relaxed text-white/65 sm:text-lg">
            We keep the work focused, collaborative, and connected to the outcomes
            that matter to your business.
          </p>
        </motion.div>

        {/* Timeline + Step Cards */}
        <ol
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="mx-auto mt-14 flex max-w-2xl flex-col gap-5 lg:mt-16 lg:grid lg:max-w-none lg:grid-cols-5 lg:gap-6"
        >
          {steps.map((step, index) => {
            const { Icon } = step;
            const hasNext = index < steps.length - 1;
            const isActive = index === activeStep;
            const isLit = index <= activeStep;

            return (
              <motion.li
                key={step.title}
                initial={reduceMotion ? false : { y: 20 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.45,
                  delay: reduceMotion ? 0 : index * 0.06,
                  ease: EASE,
                }}
                onMouseEnter={() => setActiveStep(index)}
                onFocus={() => {
                  setPaused(true);
                  setActiveStep(index);
                }}
                onBlur={() => setPaused(false)}
                className="relative flex gap-3.5 sm:gap-5 lg:flex-col lg:gap-0"
              >
                {/* Node + Connector rail */}
                <div className="relative flex shrink-0 flex-col items-center lg:mb-6 lg:w-full">
                  {/* Desktop horizontal connector to next step center (exact center-to-center) */}
                  {hasNext && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[2px] w-[calc(100%+1.5rem)] -translate-y-1/2 overflow-hidden rounded-full bg-white/10 lg:block"
                    >
                      {/* Entrance draw animation */}
                      <motion.div
                        className="h-full w-full origin-left bg-gradient-to-r from-[#F3292C] via-[#FF6036] to-[#FF9B00]"
                        initial={reduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                        animate={{ scaleX: inView ? 1 : 0 }}
                        transition={{
                          duration: 0.55,
                          delay: reduceMotion ? 0 : 0.2 + index * 0.18,
                          ease: EASE,
                        }}
                        style={{ opacity: isLit && index < activeStep ? 0.95 : 0.35 }}
                      />

                      {/* Traveling light pulse moving across each segment */}
                      {!reduceMotion && bgInView && (
                        <motion.span
                          className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white to-[#FF9B00]"
                          initial={{ x: "-100%", opacity: 0 }}
                          animate={{
                            x: ["-100%", "220%"],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            duration: 1.4,
                            delay: index * 0.35,
                            repeat: Infinity,
                            repeatDelay: 2.2,
                            ease: "easeInOut",
                          }}
                        />
                      )}
                    </div>
                  )}

                  {/* Mobile / Tablet vertical connector to next step */}
                  {hasNext && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-12 bottom-[-1.25rem] w-[2px] -translate-x-1/2 overflow-hidden rounded-full bg-white/10 lg:hidden"
                    >
                      <motion.div
                        className="h-full w-full origin-top bg-gradient-to-b from-[#F3292C] to-[#FF9B00]"
                        initial={reduceMotion ? { scaleY: 1 } : { scaleY: 0 }}
                        animate={{ scaleY: inView ? 1 : 0 }}
                        transition={{
                          duration: 0.5,
                          delay: reduceMotion ? 0 : 0.15 + index * 0.15,
                          ease: EASE,
                        }}
                      />
                    </div>
                  )}

                  {/* Step Number Node */}
                  <motion.button
                    type="button"
                    onClick={() => setActiveStep(index)}
                    aria-label={`Step ${step.num}: ${step.title}`}
                    aria-current={isActive ? "step" : undefined}
                    whileHover={reduceMotion ? undefined : { scale: 1.08 }}
                    transition={{ type: "spring", stiffness: 360, damping: 22 }}
                    className={`relative z-10 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border text-xs sm:text-sm font-black tabular-nums transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF9B00] ${
                      isActive
                        ? "border-[#FF9B00] bg-gradient-to-br from-[#F3292C] to-[#FF6036] text-white shadow-[0_0_28px_rgba(243,41,44,0.65)]"
                        : isLit
                          ? "border-[#FF9B00]/50 bg-[#0B1733] text-[#FF9B00] shadow-[0_0_16px_rgba(255,155,0,0.2)]"
                          : "border-white/15 bg-[#071126] text-white/70 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {!reduceMotion && bgInView && isActive && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full border border-[#FF9B00]"
                        animate={{ scale: [1, 1.55], opacity: [0.65, 0] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                      />
                    )}
                    <span className="relative font-[family-name:var(--font-playfair)]">
                      {step.num}
                    </span>
                  </motion.button>
                </div>

                {/* Glass Step Card */}
                <div
                  className={`group relative flex flex-1 flex-col overflow-hidden rounded-2xl p-[1px] transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-b from-[#FF9B00]/70 via-[#F3292C]/40 to-white/10 shadow-[0_24px_60px_-20px_rgba(243,41,44,0.35)]"
                      : "bg-gradient-to-b from-white/15 via-white/[0.06] to-white/[0.04] hover:from-white/25"
                  }`}
                >
                  <div className="relative flex flex-1 flex-col overflow-hidden rounded-[15px] bg-[#071126]/95 p-4 sm:p-6">
                    {/* Subtle active top glow */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl transition-opacity duration-500 ${
                        isActive
                          ? "bg-[#F3292C]/25 opacity-100"
                          : "bg-[#FF9B00]/15 opacity-0 group-hover:opacity-60"
                      }`}
                    />

                    <div className="relative flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors duration-300 ${
                          isActive
                            ? "border-[#FF9B00]/40 bg-[#F3292C]/15 text-[#FF9B00]"
                            : "border-white/10 bg-white/[0.04] text-white/65 group-hover:text-white"
                        }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
                        {step.tag}
                      </span>
                    </div>

                    <h3
                      className={`relative mt-4 font-[family-name:var(--font-playfair)] text-xl font-bold transition-colors duration-300 ${
                        isActive ? "text-white" : "text-white/90 group-hover:text-white"
                      }`}
                    >
                      {step.title}
                    </h3>

                    <p className="relative mt-2 text-sm leading-relaxed text-white/65">
                      {step.description}
                    </p>

                    {/* Bottom accent progress bar */}
                    <div className="relative mt-auto pt-5">
                      <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <motion.div
                          className="h-full origin-left bg-gradient-to-r from-[#F3292C] to-[#FF9B00]"
                          initial={false}
                          animate={{ scaleX: isActive ? 1 : 0 }}
                          transition={{
                            duration: isActive && !paused && !reduceMotion ? 2.4 : 0.3,
                            ease: isActive && !paused ? "linear" : EASE,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
