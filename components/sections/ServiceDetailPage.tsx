"use client";

import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import {
  getRelatedPostsForService,
  getRelatedServicesForService,
} from "@/data/seoLinks";
import { services } from "@/data/services";
import { serviceDetails } from "@/data/serviceDetails";

const EASE = [0.16, 1, 0.3, 1] as const;

function ServiceBackdrop({
  pattern,
  accent,
  secondary,
  reduceMotion,
}: {
  pattern: "network" | "wave" | "orbit" | "sparkles" | "bars" | "route";
  accent: string;
  secondary: string;
  reduceMotion: boolean;
}) {
  if (pattern === "orbit") {
    return (
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[22rem] -top-[22rem] h-[56rem] w-[56rem] rounded-full border"
        style={{ borderColor: `${accent}24` }}
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
      >
        <div
          className="absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed"
          style={{ borderColor: `${secondary}28` }}
        />
        <span
          className="absolute left-[13%] top-[20%] h-3 w-3 rounded-full shadow-[0_0_24px_currentColor]"
          style={{ backgroundColor: accent, color: accent }}
        />
      </motion.div>
    );
  }

  if (pattern === "wave") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 500"
        preserveAspectRatio="none"
        className="pointer-events-none absolute right-0 top-16 h-[32rem] w-[70%] opacity-40"
      >
        {[0, 1, 2].map((line) => (
          <motion.path
            key={line}
            d={`M -40 ${150 + line * 90} C 180 ${30 + line * 80}, 380 ${280 + line * 35}, 610 ${150 + line * 65} S 870 ${40 + line * 80}, 1040 ${160 + line * 60}`}
            fill="none"
            stroke={line === 1 ? secondary : accent}
            strokeOpacity={0.45 - line * 0.08}
            strokeWidth={line === 1 ? 2 : 1}
            strokeDasharray="12 18"
            animate={reduceMotion ? undefined : { strokeDashoffset: [0, -180] }}
            transition={{
              duration: 18 + line * 5,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </svg>
    );
  }

  if (pattern === "network" || pattern === "route") {
    const points: [number, number][] =
      pattern === "network"
        ? [
            [190, 130],
            [380, 80],
            [530, 190],
            [330, 290],
            [570, 370],
            [160, 390],
          ]
        : [
            [150, 100],
            [330, 100],
            [330, 240],
            [520, 240],
            [520, 390],
            [690, 390],
          ];
    const path =
      pattern === "network"
        ? "M190 130 380 80 530 190 330 290 570 370 160 390 190 130"
        : "M150 100 H330 V240 H520 V390 H690";

    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 800 520"
        className="pointer-events-none absolute right-0 top-24 h-[30rem] w-[56%] opacity-35"
      >
        <motion.path
          d={path}
          fill="none"
          stroke={accent}
          strokeWidth={pattern === "route" ? 2 : 1.5}
          strokeDasharray="7 12"
          animate={reduceMotion ? undefined : { strokeDashoffset: [0, -150] }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
        />
        {points.map(([cx, cy], index) => (
          <motion.circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={pattern === "route" ? 5 : 4}
            fill={index % 2 === 0 ? accent : secondary}
            animate={
              reduceMotion ? undefined : { opacity: [0.35, 1, 0.35], scale: [1, 1.35, 1] }
            }
            transition={{
              duration: 3 + (index % 3),
              repeat: Infinity,
              delay: index * 0.2,
              ease: "easeInOut",
            }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        ))}
      </svg>
    );
  }

  if (pattern === "bars") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 right-8 flex h-72 items-end gap-3 opacity-35 sm:right-16"
      >
        {[36, 58, 44, 75, 62, 94, 70, 100, 82].map((height, index) => (
          <motion.span
            key={index}
            className="w-3 rounded-t-full sm:w-4"
            animate={
              reduceMotion
                ? undefined
                : { scaleY: [0.78, 1, 0.86], opacity: [0.35, 0.75, 0.45] }
            }
            transition={{
              duration: 4 + (index % 4),
              repeat: Infinity,
              delay: index * 0.12,
              ease: "easeInOut",
            }}
            style={{
              height: `${height}%`,
              background:
                index % 2 === 0
                  ? `linear-gradient(to top, ${accent}10, ${accent})`
                  : `linear-gradient(to top, ${secondary}10, ${secondary})`,
              transformOrigin: "bottom",
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute right-8 top-24 h-80 w-80 opacity-40 sm:right-20"
      style={{
        backgroundImage: `radial-gradient(${secondary} 1.5px, transparent 1.5px)`,
        backgroundSize: "24px 24px",
        maskImage: "radial-gradient(circle, #000 5%, transparent 72%)",
      }}
    >
      {[0, 1, 2, 3].map((spark) => (
        <motion.span
          key={spark}
          className="absolute h-2 w-2 rounded-full"
          style={{
            left: `${18 + spark * 19}%`,
            top: `${25 + (spark % 2) * 32}%`,
            backgroundColor: spark % 2 ? accent : secondary,
          }}
          animate={
            reduceMotion
              ? undefined
              : { y: [0, -18, 0], opacity: [0.2, 1, 0.25], scale: [0.8, 1.3, 0.8] }
          }
          transition={{
            duration: 3 + spark,
            repeat: Infinity,
            delay: spark * 0.25,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export default function ServiceDetailPage({
  serviceId,
}: {
  serviceId: string;
}) {
  const reduceMotion = !!useReducedMotion();
  const service = services.find((item) => item.id === serviceId);
  const detail = serviceDetails[serviceId];

  if (!service || !detail) {
    throw new Error(`Missing service detail configuration for "${serviceId}".`);
  }

  const Icon: LucideIcon = service.icon;
  const fadeIn = reduceMotion
    ? false
    : { y: 18 };
  const reverseHero = detail.layout === "reverse";
  const editorialLayout = detail.layout === "editorial";
  const featuredLayout = detail.layout === "featured";
  const processSection = (
    <section
      aria-labelledby="service-process-heading"
      className="pt-24 sm:pt-32"
    >
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p
            className="text-xs font-bold uppercase tracking-[0.18em]"
            style={{ color: detail.accent }}
          >
            The process
          </p>
          <h2
            id="service-process-heading"
            className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-bold leading-tight text-white sm:text-4xl"
          >
            Clear steps. Shared progress.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/60">
            You will know what happens first, how the work moves forward, and
            when we review what the results are telling us.
          </p>
        </div>
        <div
          className={
            detail.layout === "timeline"
              ? "relative grid gap-3 md:grid-cols-3"
              : "space-y-3"
          }
        >
          {detail.process.map((step, index) => (
            <motion.div
              key={step.title}
              initial={fadeIn}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.45,
                delay: index * 0.08,
                ease: EASE,
              }}
              className="flex gap-4 rounded-2xl border p-5 sm:gap-6 sm:p-6"
              style={{
                borderColor: `${detail.accent}25`,
                backgroundColor: `${detail.surface}B0`,
              }}
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                style={{
                  backgroundColor: `${detail.accent}18`,
                  color: detail.accent,
                }}
              >
                0{index + 1}
              </span>
              <div>
                <h3 className="font-semibold text-white">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/60">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <main
      className="relative isolate min-h-screen overflow-hidden pb-24 pt-28 text-white sm:pb-32 sm:pt-36"
      style={{ backgroundColor: detail.background }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-80"
          style={{
            background: `radial-gradient(ellipse 75% 55% at 15% 12%, ${detail.accent}24, transparent 70%), radial-gradient(ellipse 60% 50% at 92% 78%, ${detail.secondary}16, transparent 70%)`,
          }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
            backgroundSize: detail.backgroundPattern === "network" ? "64px 64px" : "54px 54px",
            maskImage:
              "radial-gradient(ellipse 85% 70% at 50% 35%, #000 10%, transparent 90%)",
          }}
        />
        <motion.div
          className="absolute -left-40 top-20 h-[420px] w-[420px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${detail.accent}36 0%, transparent 70%)`,
          }}
          animate={
            reduceMotion
              ? undefined
              : { x: [0, 60, 0], y: [0, 30, 0], scale: [1, 1.08, 1] }
          }
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -right-36 top-[45%] h-[380px] w-[380px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${detail.secondary}24 0%, transparent 70%)`,
          }}
          animate={reduceMotion ? undefined : { x: [0, -50, 0], y: [0, 35, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />
        <ServiceBackdrop
          pattern={detail.backgroundPattern}
          accent={detail.accent}
          secondary={detail.secondary}
          reduceMotion={reduceMotion}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-8 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-9 flex flex-wrap items-center gap-2 text-xs text-white/55 sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-white">
            Home
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link href="/services" className="transition-colors hover:text-white">
            Services
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" className="font-medium text-white/85">
            {detail.title}
          </span>
        </nav>
        <section className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.div
            initial={fadeIn}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
            className={reverseHero ? "lg:order-2" : undefined}
          >
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75 backdrop-blur sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.16em]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: detail.accent }}
              />
              {detail.eyebrow}
            </div>
            <h1 className="mt-6 max-w-3xl font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {detail.title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
              {detail.intro}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact-us"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_35px_rgba(243,41,44,0.25)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                Discuss your goals
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href="#service-approach"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                Explore our approach
                <ChevronDown size={16} aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: EASE }}
            className={reverseHero ? "relative lg:order-1" : "relative"}
          >
            <div
              className="absolute -inset-4 rounded-[2rem] opacity-30 blur-2xl"
              style={{
                background: `linear-gradient(135deg, ${detail.accent}, transparent 65%)`,
              }}
            />
            <div
              className="relative overflow-hidden rounded-3xl border border-white/10 p-5 shadow-[0_30px_90px_rgba(0,0,0,0.35)] sm:p-9"
              style={{ backgroundColor: `${detail.surface}E8` }}
            >
              <Icon
                aria-hidden="true"
                className="absolute -right-5 -top-7 h-40 w-40 opacity-[0.08]"
                style={{ color: detail.accent }}
                strokeWidth={1}
              />
              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
                      Service focus
                    </p>
                    <h2 className="mt-2 font-[family-name:var(--font-playfair)] text-2xl font-bold text-white">
                      {service.metricValue}
                    </h2>
                  </div>
                  <motion.div
                    animate={
                      reduceMotion
                        ? undefined
                        : { y: [0, -6, 0], rotate: [0, 3, 0] }
                    }
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]"
                    style={{ color: detail.accent }}
                  >
                    <Icon size={28} aria-hidden="true" />
                  </motion.div>
                </div>

                <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/60">
                  {detail.focus}
                </p>

                <div className="mt-8 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
                  {detail.process.map((step, index) => (
                    <div
                      key={step.title}
                      className="rounded-xl border border-white/[0.08] p-3 sm:p-4"
                      style={{ backgroundColor: `${detail.background}A8` }}
                    >
                      <span
                        className="text-[10px] font-bold tracking-widest"
                        style={{ color: detail.accent }}
                      >
                        0{index + 1}
                      </span>
                      <p className="mt-1 text-xs font-semibold text-white sm:text-sm">
                        {step.title}
                      </p>
                    </div>
                  ))}
                </div>
                <div
                  className="mt-5 h-px w-full"
                  style={{
                    background: `linear-gradient(90deg, ${detail.accent}90, rgba(255,255,255,0.04))`,
                  }}
                />
                <p className="mt-4 text-xs text-white/45">
                  {service.metricLabel}
                </p>
              </div>
            </div>
          </motion.div>
        </section>

        {detail.layout === "process-first" && processSection}

        <section
          id="service-approach"
          aria-labelledby="service-approach-heading"
          className="scroll-mt-28 pt-24 sm:pt-32"
        >
          <motion.div
            initial={fadeIn}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="max-w-3xl"
          >
            <p
              className="text-xs font-bold uppercase tracking-[0.18em]"
              style={{ color: detail.accent }}
            >
              How we help
            </p>
            <h2
              id="service-approach-heading"
              className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-bold leading-tight text-white sm:text-4xl"
            >
              A considered approach to {service.title.toLowerCase()}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/60">
              We make the work clear from the start: what we are addressing,
              what the team will deliver, and how progress will be reviewed.
            </p>
          </motion.div>

          <div
            className={
              editorialLayout
                ? "mt-10 grid gap-4"
                : featuredLayout
                  ? "mt-10 grid gap-5 md:grid-cols-2"
                  : "mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
            }
          >
            {detail.sections.map((section, index) => (
              <motion.article
                key={section.title}
                initial={fadeIn}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                whileHover={reduceMotion ? undefined : { y: -5 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.07,
                  ease: EASE,
                }}
                className={`group relative h-full overflow-hidden rounded-2xl border p-6 transition-colors hover:border-white/20 sm:p-7 ${
                  editorialLayout
                    ? "grid gap-x-6 gap-y-3 sm:grid-cols-[56px_minmax(0,0.8fr)_minmax(0,1.2fr)] sm:items-start"
                    : featuredLayout && index === 0
                      ? "md:col-span-2 md:grid md:grid-cols-2 md:gap-x-10"
                      : "flex flex-col"
                }`}
                style={{
                  borderColor: `${detail.accent}24`,
                  backgroundColor: `${detail.surface}A8`,
                }}
              >
                <span
                  className={`text-xs font-bold tracking-[0.18em] ${
                    editorialLayout
                      ? "sm:row-span-2"
                      : featuredLayout && index === 0
                        ? "md:col-span-2"
                        : ""
                  }`}
                  style={{ color: detail.accent }}
                >
                  0{index + 1}
                </span>
                <h3
                  className={`font-[family-name:var(--font-playfair)] text-xl font-bold leading-snug text-white ${
                    editorialLayout
                      ? "sm:col-start-2 sm:row-start-1"
                      : featuredLayout && index === 0
                        ? "mt-4 md:col-span-2"
                        : "mt-4"
                  }`}
                >
                  {section.title}
                </h3>
                <p
                  className={`text-sm leading-relaxed text-white/60 ${
                    editorialLayout
                      ? "sm:col-start-2 sm:row-start-2"
                      : featuredLayout && index === 0
                        ? "mt-3 md:col-start-1"
                        : "mt-3"
                  }`}
                >
                  {section.description}
                </p>
                <ul
                  className={`space-y-3 ${
                    editorialLayout
                      ? "mt-2 border-t border-white/[0.08] pt-4 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0"
                      : featuredLayout && index === 0
                        ? "mt-5 border-t border-white/[0.08] pt-5 md:col-start-2 md:row-start-3 md:mt-3 md:border-l md:border-t-0 md:pl-6 md:pt-0"
                        : "mt-5 border-t border-white/[0.08] pt-5"
                  }`}
                >
                  {section.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-white/75"
                    >
                      <Check
                        size={16}
                        className="mt-0.5 shrink-0"
                        style={{ color: detail.accent }}
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>
        </section>

        {detail.layout !== "process-first" && processSection}

        <section
          aria-labelledby="service-outcomes-heading"
          className="mt-20 grid gap-8 rounded-3xl border p-5 sm:mt-32 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:p-12"
          style={{
            borderColor: `${detail.accent}30`,
            background: `linear-gradient(135deg, ${detail.surface}E8, ${detail.background}F5)`,
          }}
        >
          <div>
            <p
              className="text-xs font-bold uppercase tracking-[0.18em]"
              style={{ color: detail.accent }}
            >
              What good progress looks like
            </p>
            <h2
              id="service-outcomes-heading"
              className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-bold leading-tight text-white sm:text-4xl"
            >
              Useful outcomes, clearly measured.
            </h2>
          </div>
          <ul className="space-y-4">
            {detail.outcomes.map((outcome) => (
              <li
                key={outcome}
                className="flex items-start gap-3 text-sm leading-relaxed text-white/75 sm:text-base"
              >
                <span
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: `${detail.accent}18`,
                    color: detail.accent,
                  }}
                >
                  <Check size={14} aria-hidden="true" />
                </span>
                {outcome}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="service-faq-heading"
          className="mx-auto max-w-4xl pt-24 sm:pt-32"
        >
          <div className="text-center">
            <p
              className="text-xs font-bold uppercase tracking-[0.18em]"
              style={{ color: detail.accent }}
            >
              Common questions
            </p>
            <h2
              id="service-faq-heading"
              className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-bold text-white sm:text-4xl"
            >
              Before we get started
            </h2>
          </div>
          <div className="mt-8 space-y-3">
            {detail.faqs.map((faq, index) => (
              <motion.details
                key={faq.question}
                initial={fadeIn}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.4, delay: index * 0.05, ease: EASE }}
                className="group rounded-2xl border border-white/10 bg-white/[0.035] px-5 py-4 sm:px-6"
                style={{
                  borderColor: `${detail.accent}28`,
                  backgroundColor: `${detail.surface}B0`,
                }}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white marker:content-none">
                  {faq.question}
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-white/50 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="max-w-3xl pb-1 pt-3 text-sm leading-relaxed text-white/60">
                  {faq.answer}
                </p>
              </motion.details>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 text-sm font-semibold transition-colors hover:text-white"
              style={{ color: detail.accent }}
            >
              Read all digital marketing FAQs
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Related Services & Related Blog Posts (SEO Silo) */}
        <section
          aria-labelledby="related-services-heading"
          className="pt-20 sm:pt-24"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className="text-xs font-bold uppercase tracking-[0.18em]"
                style={{ color: detail.accent }}
              >
                Continue Exploring
              </p>
              <h2
                id="related-services-heading"
                className="mt-2 font-[family-name:var(--font-playfair)] text-2xl font-bold text-white sm:text-3xl"
              >
                Related Services
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/80 transition-colors hover:text-white"
            >
              View all services
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {getRelatedServicesForService(serviceId, 3).map((rel) => (
              <Link
                key={rel.id}
                href={rel.href}
                className="group rounded-2xl border border-white/10 p-6 transition-colors hover:border-white/30"
                style={{ backgroundColor: `${detail.surface}B0` }}
              >
                <h3 className="font-[family-name:var(--font-playfair)] text-lg font-bold text-white group-hover:text-[#FF9B00]">
                  {rel.anchorText}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/65">
                  {rel.description}
                </p>
                <span
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold"
                  style={{ color: detail.accent }}
                >
                  Explore service
                  <ArrowRight
                    size={13}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="service-related-articles-heading"
          className="pt-14 sm:pt-16"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="service-related-articles-heading"
              className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white sm:text-3xl"
            >
              Related Articles
            </h2>
            <Link
              href="/blog"
              className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/80 transition-colors hover:text-white"
            >
              Read all articles
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {getRelatedPostsForService(serviceId, undefined, 2).map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-2xl border border-white/10 p-6 transition-colors hover:border-white/30"
                style={{ backgroundColor: `${detail.surface}90` }}
              >
                <span
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: detail.accent }}
                >
                  {post.category}
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-playfair)] text-lg font-bold text-white group-hover:text-[#FF9B00]">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-white/65">
                  {post.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="service-cta-heading"
          className="mt-16 rounded-3xl border border-white/15 p-7 text-center sm:p-10"
          style={{
            background: `linear-gradient(135deg, ${detail.surface}, ${detail.background})`,
          }}
        >
          <h2
            id="service-cta-heading"
            className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white sm:text-3xl"
          >
            Ready to discuss {detail.title}?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
            Book a free strategy call to review your current digital presence
            and plan your next steps.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact-us"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_35px_rgba(243,41,44,0.25)] transition-transform hover:-translate-y-0.5"
            >
              Book a free strategy call
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10"
            >
              View all services
            </Link>
          </div>
        </section>

      </div>
    </main>
  );
}
