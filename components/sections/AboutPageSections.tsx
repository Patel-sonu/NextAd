"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Compass,
  FileText,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import SectionBackground from "@/components/ui/SectionBackground";
import { useHeavyVisuals } from "@/src/lib/useHeavyVisuals";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

const ThreeParticleWave = dynamic(
  () => import("@/components/ui/ThreeParticleWave"),
  { ssr: false, loading: () => null },
);

const EASE = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ */
/* Scroll thread: a thin line on the left edge that fills as you read  */
/* ------------------------------------------------------------------ */

export function ScrollThread() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });
  const top = useTransform(progress, [0, 1], ["0%", "100%"]);

  if (reduce) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-28 left-5 top-28 z-30 hidden w-px xl:block 2xl:left-8"
    >
      <div className="absolute inset-0 bg-white/10" />
      <motion.div
        style={{ scaleY: progress }}
        className="absolute inset-0 origin-top bg-gradient-to-b from-[#F3292C] to-[#FF9B00]"
      />
      <motion.span
        style={{ top }}
        className="absolute -left-[3px] h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-[#FF9B00] shadow-[0_0_14px_3px_rgba(255,155,0,0.7)]"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero: Three.js 3D interactive particle wave + orbital sculpture     */
/* ------------------------------------------------------------------ */

const inquirySources = [
  { Icon: Phone, title: "Call from Google Ads", meta: "Search campaign" },
  { Icon: WhatsAppIcon, title: "WhatsApp inquiry", meta: "Meta lead ad" },
  { Icon: FileText, title: "Form submission", meta: "Landing page" },
  { Icon: Search, title: "Directions request", meta: "Google Business Profile" },
];

function InquiryFeed({ reduce }: { reduce: boolean }) {
  const [items, setItems] = useState<{ id: number }[]>([
    { id: 2 },
    { id: 1 },
    { id: 0 },
  ]);

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => {
      setItems((prev) => [{ id: prev[0].id + 1 }, ...prev.slice(0, 2)]);
    }, 2800);
    return () => clearInterval(timer);
  }, [reduce]);

  return (
    <div>
      <ul className="space-y-2.5" aria-label="Examples of inquiry sources">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map(({ id }, index) => {
            const { Icon, title, meta } =
              inquirySources[id % inquirySources.length];
            return (
              <motion.li
                key={id}
                layout
                initial={{ opacity: 0, y: -18, scale: 0.96 }}
                animate={{ opacity: 1 - index * 0.28, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#071126]/90 px-3.5 py-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)] backdrop-blur-md"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#F3292C] to-[#FF6036] text-white shadow-[0_0_18px_rgba(243,41,44,0.4)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-white">
                    {title}
                  </span>
                  <span className="block truncate text-xs text-white/55">
                    {meta}
                  </span>
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      <p className="mt-2.5 text-[11px] text-white/40">
        Illustration of how inquiries reach you
      </p>
    </div>
  );
}

const headlineLines = ["Your Growth-Focused", "Digital Partner in"];

export function AboutHero() {
  const reduce = !!useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const showWave = useHeavyVisuals({ requireIdle: true, active: inView });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about-nextad"
      aria-labelledby="about-heading"
      className="relative isolate flex items-center overflow-hidden bg-[#030814] px-4 pb-16 pt-28 text-white sm:px-8 sm:pb-24 sm:pt-36 lg:min-h-[92vh] lg:px-10 lg:pb-28 lg:pt-40"
    >
      {/* 3D WebGL Particle Wave Field */}
      {showWave && <ThreeParticleWave reduce={reduce} active={inView} />}

      <div className="relative z-10 mx-auto w-full max-w-[1380px]">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs text-white/55 sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-white">
            Home
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" className="font-medium text-white/90">
            About Us
          </span>
        </nav>

        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-10">
          {/* Left: editorial headline & story */}
          <div className="lg:col-span-7">
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-semibold text-white/80 backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2">
                {!reduce && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F3292C] opacity-75" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F3292C]" />
              </span>
              <span className="text-[#FF9B00]">About NextAd</span>
            </motion.p>

            <h1
              id="about-heading"
              className="mt-6 font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
            >
              {headlineLines.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span
                    className="block"
                    initial={reduce ? false : { y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.12 }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
              <span className="block overflow-hidden pb-2">
                <motion.span
                  className="block bg-gradient-to-r from-[#F3292C] via-[#FF6036] to-[#FF9B00] bg-clip-text text-transparent"
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.39 }}
                >
                  Indore.
                </motion.span>
              </span>
            </h1>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.7 }}
            >
              <div className="mt-6 max-w-xl space-y-4 text-base leading-relaxed text-white/80 sm:text-[17px]">
                <p>
                  Good service. Low visibility? Let&apos;s fix the gap. NextAd
                  was founded to help ambitious businesses move beyond
                  inconsistent marketing and build a digital presence that
                  actually converts.
                </p>
                <p>
                  We build a system, not just deliverables: clear strategy,
                  purposeful creative, and accountable execution, with every
                  decision tied to a measurable business objective.
                </p>
              </div>

              {/* Glass micro-metric strip */}
              <div className="mt-7 grid max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
                {[
                  { stat: "6+ Years", label: "Growth Focus" },
                  { stat: "50+ Brands", label: "Campaigns Led" },
                  { stat: "100%", label: "Plain Reports" },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-white/10 bg-[#071126]/80 px-3.5 py-3 backdrop-blur-md"
                  >
                    <p className="font-[family-name:var(--font-playfair)] text-lg font-extrabold text-white sm:text-xl">
                      {m.stat}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#FF9B00]">
                      {m.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="#the-gap"
                  className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-7 py-3.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(243,41,44,0.45)] transition-all duration-300 hover:shadow-[0_0_44px_rgba(243,41,44,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                >
                  See How We Work
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link
                  href="/#services"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white/90 transition-colors hover:border-[#FF9B00]/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                >
                  Explore Services
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Right: animated Growth System visual hub + live inquiry feed */}
          <div
            style={{ perspective: 1200 }}
            className="relative mx-auto flex w-full max-w-[480px] items-center justify-center lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-[340px] w-[340px] rounded-full opacity-35 sm:h-[440px] sm:w-[440px]"
              style={{
                background:
                  "radial-gradient(circle, #FF9B00 0%, rgba(255,155,0,0) 70%)",
              }}
            />
            <motion.div
              aria-hidden="true"
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute h-[280px] w-[280px] rounded-full border border-white/[0.12] sm:h-[470px] sm:w-[470px]"
            >
              <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F3292C] shadow-[0_0_18px_5px_rgba(243,41,44,0.8)]" />
              <span className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#FF9B00] shadow-[0_0_14px_4px_rgba(255,155,0,0.75)]" />
            </motion.div>
            <motion.div
              aria-hidden="true"
              animate={reduce ? undefined : { rotate: -360 }}
              transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute h-[230px] w-[230px] rounded-full border border-dashed border-[#FF9B00]/30 sm:h-[390px] sm:w-[390px]"
            >
              <span className="absolute right-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-white shadow-[0_0_14px_4px_rgba(255,255,255,0.7)]" />
            </motion.div>

            <motion.div
              animate={
                reduce
                  ? undefined
                  : {
                      y: [0, -12, 0, 8, 0],
                      rotateY: [-7, 7, -7],
                      rotateX: [4, -4, 4],
                      rotateZ: [-2.5, 2.5, -2.5],
                    }
              }
              transition={{
                y: { repeat: Infinity, duration: 6, ease: "easeInOut" },
                rotateY: { repeat: Infinity, duration: 7, ease: "easeInOut" },
                rotateX: { repeat: Infinity, duration: 5.5, ease: "easeInOut" },
                rotateZ: { repeat: Infinity, duration: 8, ease: "easeInOut" },
              }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative w-full overflow-hidden rounded-3xl bg-white/10 p-[1.5px] shadow-[0_32px_90px_-24px_rgba(243,41,44,0.45)]"
            >
              {/* Spinning gradient border beam chasing round & round the card */}
              <motion.div
                aria-hidden="true"
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                className="absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2"
                style={{
                  background:
                    "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #F3292C 290deg, #FF9B00 340deg, transparent 360deg)",
                }}
              />
              <div className="relative overflow-hidden rounded-[22px] bg-[#071126]/95 p-4 sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#F3292C]/15 blur-3xl"
                />

                {/* Top System Header */}
                <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 sm:gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#FF9B00]">
                      NextAd Growth System
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-playfair)] text-lg font-bold text-white">
                      Channels → Inquiries
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF9B00]/30 bg-[#FF9B00]/10 px-3 py-1 text-[11px] font-semibold text-[#FF9B00]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF9B00]" />
                    Connected
                  </span>
                </div>

                {/* Animated Signal Flow SVG */}
                <div className="relative my-5 rounded-2xl border border-white/10 bg-[#040B1C] p-4">
                  <svg
                    viewBox="0 0 360 130"
                    className="h-auto w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="hub-flow-1" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#F3292C" />
                        <stop offset="100%" stopColor="#FF9B00" />
                      </linearGradient>
                    </defs>

                    {/* Base faint tracks */}
                    {[
                      "M 92 24 C 165 24, 175 65, 245 65",
                      "M 92 65 L 245 65",
                      "M 92 106 C 165 106, 175 65, 245 65",
                    ].map((d) => (
                      <path
                        key={d}
                        d={d}
                        fill="none"
                        stroke="rgba(255,255,255,0.09)"
                        strokeWidth={2}
                      />
                    ))}

                    {/* Animated gradient flow lines */}
                    {[
                      { d: "M 92 24 C 165 24, 175 65, 245 65", delay: 0 },
                      { d: "M 92 65 L 245 65", delay: 0.35 },
                      { d: "M 92 106 C 165 106, 175 65, 245 65", delay: 0.7 },
                    ].map((path) => (
                      <motion.path
                        key={path.d}
                        d={path.d}
                        fill="none"
                        stroke="url(#hub-flow-1)"
                        strokeWidth={2}
                        strokeDasharray="6 6"
                        initial={{ pathLength: 0, opacity: 0.4 }}
                        animate={
                          reduce
                            ? { pathLength: 1, opacity: 0.9 }
                            : {
                                pathLength: 1,
                                opacity: [0.45, 1, 0.45],
                                strokeDashoffset: [0, -24],
                              }
                        }
                        transition={{
                          pathLength: { duration: 0.9, delay: path.delay },
                          opacity: { duration: 2.6, repeat: Infinity, delay: path.delay },
                          strokeDashoffset: { duration: 1.4, repeat: Infinity, ease: "linear" },
                        }}
                      />
                    ))}

                    {/* Left Channel Pills */}
                    {[
                      { y: 12, label: "SEO & Maps" },
                      { y: 53, label: "Google Ads" },
                      { y: 94, label: "Meta & Reels" },
                    ].map((ch) => (
                      <g key={ch.label}>
                        <rect
                          x={6}
                          y={ch.y}
                          width={86}
                          height={24}
                          rx={12}
                          fill="#0B1733"
                          stroke="rgba(255,255,255,0.16)"
                        />
                        <text
                          x={49}
                          y={ch.y + 15.5}
                          textAnchor="middle"
                          fill="rgba(255,255,255,0.88)"
                          fontSize="10"
                          fontWeight="600"
                        >
                          {ch.label}
                        </text>
                      </g>
                    ))}

                    {/* Right Hub Node */}
                    {!reduce && (
                      <motion.circle
                        cx={294}
                        cy={65}
                        r={34}
                        fill="none"
                        stroke="#FF9B00"
                        strokeWidth={1.5}
                        animate={{ scale: [0.95, 1.3], opacity: [0.65, 0] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                        style={{ transformBox: "fill-box", transformOrigin: "center" }}
                      />
                    )}
                    <rect
                      x={245}
                      y={39}
                      width={106}
                      height={52}
                      rx={14}
                      fill="url(#hub-flow-1)"
                    />
                    <text
                      x={298}
                      y={61}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="11"
                      fontWeight="800"
                    >
                      Qualified
                    </text>
                    <text
                      x={298}
                      y={76}
                      textAnchor="middle"
                      fill="rgba(255,255,255,0.92)"
                      fontSize="10"
                      fontWeight="600"
                    >
                      Leads &amp; Calls
                    </text>
                  </svg>
                </div>

                {/* Live Rotating Inquiry Feed */}
                <InquiryFeed reduce={reduce} />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The gap: GSAP scroll-choreographed problem-to-system cards          */
/* ------------------------------------------------------------------ */

const gapPairs = [
  {
    num: "01",
    label: "Strategy",
    problem: "Random social posts and ad boosts with no funnel behind them",
    fix: "Focused strategy aligned to your market, offer, and sales cycle",
  },
  {
    num: "02",
    label: "Tracking",
    problem: "Monthly reports packed with impressions and clicks, not inquiries",
    fix: "Calls, forms, and WhatsApp inquiries tracked down to cost per lead",
  },
  {
    num: "03",
    label: "Communication",
    problem: "Confusing agency jargon instead of clear next steps",
    fix: "Plain-language updates and one accountable point of contact",
  },
  {
    num: "04",
    label: "Creative",
    problem: "Creative visuals that look nice but fail to earn customer action",
    fix: "Purpose-built hooks, reels, and landing pages engineered to convert",
  },
];

export function GapSection() {
  const reduce = !!useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduce || !listRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>(".gap-row");
      rows.forEach((row) => {
        const left = row.querySelector(".gap-left");
        const right = row.querySelector(".gap-right");
        const bridge = row.querySelector(".gap-bridge");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: "top 85%",
            once: true,
          },
        });

        tl.fromTo(
          left,
          { opacity: 0, x: -32 },
          { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" },
        )
          .fromTo(
            bridge,
            { scaleX: 0, opacity: 0 },
            { scaleX: 1, opacity: 1, duration: 0.4, ease: "power2.out" },
            "-=0.25",
          )
          .fromTo(
            right,
            { opacity: 0, x: 32, scale: 0.97 },
            { opacity: 1, x: 0, scale: 1, duration: 0.6, ease: "power3.out" },
            "-=0.2",
          );
      });
    }, listRef);

    return () => ctx.revert();
  }, [reduce]);

  return (
    <section
      id="the-gap"
      aria-labelledby="gap-heading"
      className="relative isolate overflow-hidden border-t border-[#071B3A]/10 bg-[#F2F4F7] px-4 py-16 text-[#071B3A] sm:px-8 sm:py-24 lg:px-10"
    >
      <SectionBackground variant="beams" tone="light" vignette={false} />

      <div className="relative z-10 mx-auto max-w-[1220px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-[#071B3A]/15 bg-white px-4 py-1.5 text-sm font-semibold text-[#F3292C] shadow-sm">
            Why businesses switch
          </p>
          <h2
            id="gap-heading"
            className="mt-5 font-[family-name:var(--font-playfair)] text-3xl font-extrabold leading-tight text-[#071B3A] sm:text-4xl lg:text-5xl"
          >
            Closing the Gap Between{" "}
            <span className="bg-gradient-to-r from-[#F3292C] to-[#FF9B00] bg-clip-text text-transparent">
              Effort and Outcome.
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Most growing businesses do not lack effort. They lack a connected
            system that turns visibility into qualified conversations.
          </p>
        </div>

        <div ref={listRef} className="mt-14">
          <div className="mb-3 hidden grid-cols-[1fr_96px_1fr] lg:grid">
            <p className="px-1 text-sm font-semibold text-slate-500">
              Disconnected marketing
            </p>
            <span />
            <p className="px-1 text-sm font-bold text-[#071B3A]">
              The NextAd growth system
            </p>
          </div>

          <div className="space-y-6 lg:space-y-5">
            {gapPairs.map((pair) => (
              <div
                key={pair.label}
                className="gap-row grid items-stretch gap-2 lg:grid-cols-[1fr_96px_1fr] lg:gap-0"
              >
                {/* Left: Problem Card (Clean White) */}
                <div className="gap-left relative flex items-start gap-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-2 font-[family-name:var(--font-playfair)] text-4xl font-black text-[#071B3A]/[0.05]"
                  >
                    {pair.num}
                  </span>
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <div className="pr-8">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Before • {pair.label}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {pair.problem}
                    </p>
                  </div>
                </div>

                {/* Bridge */}
                <div className="gap-bridge hidden origin-left items-center lg:flex">
                  <span className="h-[2px] flex-1 bg-gradient-to-r from-slate-300 via-[#F3292C] to-[#FF9B00]" />
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F3292C] to-[#FF6036] text-white shadow-[0_6px_18px_rgba(243,41,44,0.45)]">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="flex justify-center lg:hidden">
                  <span className="h-6 w-[2px] bg-gradient-to-b from-slate-300 to-[#FF9B00]" />
                </div>

                {/* Right: NextAd Solution Card (Rich Navy) */}
                <div className="gap-right group relative rounded-2xl bg-gradient-to-br from-[#F3292C]/70 via-[#FF9B00]/50 to-[#071B3A] p-[1.5px] shadow-[0_20px_50px_-20px_rgba(7,27,58,0.45)] transition-transform duration-300 hover:-translate-y-0.5">
                  <div className="relative flex h-full items-start gap-4 overflow-hidden rounded-[14px] bg-[#071B3A] p-5 sm:p-6">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#FF9B00]/15 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F3292C] to-[#FF9B00] text-white shadow-[0_0_12px_rgba(255,155,0,0.4)]">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FF9B00]">
                        NextAd • {pair.label}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-white/95 sm:text-base">
                        {pair.fix}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Values: interactive Bento glass cards over flowing waves + ripples  */
/* ------------------------------------------------------------------ */

const values = [
  {
    Icon: TrendingUp,
    tag: "Experiment & scale",
    title: "Growth Mindset",
    outcome: "Steady compounding wins",
    desc: "Test, learn, and improve continuously. We adapt our strategies to market realities and what real campaign data reveals.",
  },
  {
    Icon: Compass,
    tag: "Zero jargon",
    title: "Clarity Over Noise",
    outcome: "Plain-English monthly reports",
    desc: "Every plan, deliverable, and monthly report is written plainly so you always know what is being built and why.",
  },
  {
    Icon: Sparkles,
    tag: "Purposeful craft",
    title: "Creativity with Purpose",
    outcome: "Hooks built to convert",
    desc: "Every creative choice supports a clear business objective, built to attract attention and convert real customers.",
  },
  {
    Icon: ShieldCheck,
    tag: "True outcomes",
    title: "Accountable Execution",
    outcome: "Calls & leads over clicks",
    desc: "Honest reporting that separates activity from impact, focusing on leads, inquiries, and sustainable momentum.",
  },
  {
    Icon: MapPin,
    tag: "Indore to beyond",
    title: "Local Roots, Broad Ambition",
    outcome: "Indore insight, national playbook",
    desc: "Deep understanding of the Indore market paired with modern performance marketing frameworks ready to scale across cities.",
  },
];

function Ripples({ reduce }: { reduce: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -right-[22%] top-1/2 h-[680px] w-[680px] -translate-y-1/2"
    >
      {[0, 1, 2, 3].map((i) =>
        reduce ? (
          <span
            key={i}
            className="absolute inset-0 rounded-full border border-[#FF9B00]/15"
            style={{ transform: `scale(${0.3 + i * 0.22})` }}
          />
        ) : (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border border-[#FF9B00]/35"
            initial={{ scale: 0.15, opacity: 0 }}
            animate={{ scale: [0.15, 1.3], opacity: [0, 0.65, 0] }}
            transition={{
              duration: 10,
              delay: i * 2.5,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        ),
      )}
      <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F3292C] shadow-[0_0_24px_6px_rgba(243,41,44,0.6)]" />
    </div>
  );
}

export function ValuesSection() {
  const reduce = !!useReducedMotion();
  const [active, setActive] = useState(0);

  return (
    <section
      id="principles"
      aria-labelledby="values-heading"
      className="relative isolate overflow-hidden border-t border-white/10 bg-[#071B3A] px-4 py-16 text-white sm:px-8 sm:py-24 lg:px-10"
    >
      <SectionBackground variant="waves" vignette={false} />
      <Ripples reduce={reduce} />

      <div className="relative z-10 mx-auto max-w-[1380px]">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Sticky left intro */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-semibold text-[#FF9B00] backdrop-blur-sm">
                Guiding principles
              </p>
              <h2
                id="values-heading"
                className="mt-5 font-[family-name:var(--font-playfair)] text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[2.75rem]"
              >
                The Values That Shape Every Campaign
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65 sm:text-base">
                How we partner with ambitious businesses in Indore and across
                India to create lasting digital momentum.
              </p>
              <Link
                href="/#services"
                className="group mt-7 inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(243,41,44,0.45)] transition-all duration-300 hover:shadow-[0_0_44px_rgba(243,41,44,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                See these values in our services
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right: Interactive Bento Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {values.map(({ Icon, tag, title, outcome, desc }, i) => {
              const isSelected = active === i;
              const isWide = i === 4;
              return (
                <motion.button
                  key={title}
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  initial={reduce ? false : { y: 18 }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.45, delay: i * 0.05, ease: EASE }}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl p-[1.5px] text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] ${
                    isWide ? "sm:col-span-2" : ""
                  } ${
                    isSelected
                      ? "bg-gradient-to-br from-[#FF9B00]/75 via-[#F3292C]/50 to-white/15 shadow-[0_24px_60px_-20px_rgba(243,41,44,0.4)]"
                      : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[14px] bg-[#0B2249]/95 p-6 backdrop-blur-md">
                    <Icon
                      aria-hidden="true"
                      strokeWidth={0.8}
                      className={`pointer-events-none absolute -right-5 -top-5 h-32 w-32 transition-all duration-500 ${
                        isSelected
                          ? "scale-110 text-[#FF9B00]/10"
                          : "text-white/[0.03] group-hover:text-white/[0.06]"
                      }`}
                    />

                    <div className="relative flex items-center justify-between gap-3">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 ${
                          isSelected
                            ? "bg-gradient-to-br from-[#F3292C] to-[#FF6036] text-white shadow-[0_0_24px_rgba(243,41,44,0.5)]"
                            : "border border-white/15 bg-white/5 text-white/70"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full border border-[#FF9B00]/30 bg-[#FF9B00]/10 px-3 py-1 text-xs font-semibold text-[#FF9B00]">
                        {tag}
                      </span>
                    </div>

                    <h3 className="relative mt-5 font-[family-name:var(--font-playfair)] text-2xl font-bold text-white">
                      {title}
                    </h3>
                    <p className="relative mt-2 text-sm leading-relaxed text-white/70">
                      {desc}
                    </p>

                    <div className="relative mt-6 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                      <span className="font-semibold text-white/85">
                        {outcome}
                      </span>
                      <span className="tabular-nums text-white/40">
                        0{i + 1}
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Closing CTA with a light travelling around the border               */
/* ------------------------------------------------------------------ */

export function ClosingCta() {
  const reduce = !!useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden border-t border-[#071B3A]/10 bg-[#050505] px-4 py-16 text-white sm:px-8 sm:py-24 lg:px-10">
      <SectionBackground variant="aurora" vignette={false} />
      <div className="relative z-10 mx-auto max-w-5xl">
        <motion.div
          initial={reduce ? false : { y: 20 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="relative overflow-hidden rounded-3xl bg-white/10 p-[1.5px] shadow-[0_30px_90px_-24px_rgba(243,41,44,0.35)]"
        >
          <motion.div
            aria-hidden="true"
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-[100%]"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 250deg, #F3292C 310deg, #FF9B00 350deg, transparent 360deg)",
            }}
          />
          <div className="relative overflow-hidden rounded-[22px] bg-[#071126] px-5 py-10 text-center sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-64 w-96 -translate-x-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse, rgba(255,155,0,0.18) 0%, transparent 70%)",
              }}
            />
            <p className="relative text-sm font-semibold text-[#FF9B00]">
              Your next step
            </p>
            <h2 className="relative mx-auto mt-3 max-w-2xl font-[family-name:var(--font-playfair)] text-3xl font-extrabold leading-tight sm:text-4xl">
              Ready to Build a Marketing System That Actually Converts?
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/70">
              Let&apos;s review where your digital presence stands today and map
              out practical next steps. No pressure, no fluff.
            </p>
            <div className="relative mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/contact-us"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-7 py-4 text-sm font-bold text-white shadow-[0_0_28px_rgba(243,41,44,0.45)] transition-all duration-300 hover:shadow-[0_0_44px_rgba(243,41,44,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                Book a Free Strategy Call
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 text-sm font-semibold text-white/90 transition-colors hover:border-[#FF9B00]/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                View Our Portfolio
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}