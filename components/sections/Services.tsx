"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import AnimatedFeatureCard from "@/components/ui/AnimatedFeatureCard";
import { getServiceIcon } from "@/components/ui/ServiceIcon";
import type { FrontendServiceItem, ServiceIconKey } from "@/data/cmsService";
import { services as defaultStaticServices } from "@/data/services";

const EASE = [0.16, 1, 0.3, 1] as const;
const AUTOPLAY_SECONDS = 7;

/**
 * "What you get" copy for each service. Edit freely.
 * Keys match `id` in data/services.ts.
 */
const deliverables: Record<string, string[]> = {
  seo: [
    "Technical SEO audit and fixes",
    "Google Business Profile optimisation",
    "Local keyword and content plan",
    "Monthly ranking and traffic reports",
  ],
  "google-ads": [
    "Search campaign setup and structure",
    "Negative keyword management",
    "Call and form conversion tracking",
    "Weekly optimisation and reporting",
  ],
  "meta-ads": [
    "Instagram and Facebook campaign setup",
    "Structured audience testing",
    "Creative hooks and ad variations",
    "Retargeting for warm visitors",
  ],
  "creative-content": [
    "Short-form video reels",
    "Ad visuals and carousels",
    "Copy for offers, captions and CTAs",
    "Monthly content calendar",
  ],
  "performance-marketing": [
    "Funnel and conversion path analysis",
    "Cost-per-lead and ROI tracking",
    "Budget allocation across channels",
    "Plain-language performance dashboards",
  ],
  "lead-generation": [
    "Landing pages built to convert",
    "WhatsApp inquiry routing",
    "Lead qualification steps",
    "Follow-up tracking from inquiry to sale",
  ],
};

const STATIC_ICON_KEYS: Record<string, ServiceIconKey> = {
  seo: "search",
  "google-ads": "target",
  "meta-ads": "trending",
  "creative-content": "share",
  "performance-marketing": "chart",
  "lead-generation": "users",
};

const FALLBACK_FRONTEND_SERVICES: FrontendServiceItem[] = defaultStaticServices.map(
  (svc, idx) => ({
    id: svc.id,
    slug: svc.href.split("/").pop() || svc.id,
    title: svc.title,
    category: svc.category,
    description: svc.description,
    metricLabel: svc.metricLabel,
    metricValue: svc.metricValue,
    href: svc.href,
    iconKey: STATIC_ICON_KEYS[svc.id] ?? "sparkles",
    points: deliverables[svc.id] ?? [],
    sortOrder: idx + 1,
  }),
);

/** Decorative shapes only (not real data). One pattern per service. */
const growthShapes: Record<string, number[]> = {
  seo: [0.2, 0.28, 0.36, 0.5, 0.62, 0.8, 0.95],
  "google-ads": [0.3, 0.55, 0.4, 0.7, 0.6, 0.85, 0.92],
  "meta-ads": [0.25, 0.4, 0.65, 0.5, 0.8, 0.7, 0.96],
  "creative-content": [0.4, 0.3, 0.6, 0.55, 0.75, 0.9, 0.82],
  "performance-marketing": [0.15, 0.3, 0.45, 0.6, 0.72, 0.85, 1],
  "lead-generation": [0.2, 0.35, 0.3, 0.6, 0.75, 0.7, 0.95],
};

/** Fixed positions so server and client render the same markup. */
const particles = [
  { top: "12%", left: "8%", size: 3, delay: 0 },
  { top: "22%", left: "32%", size: 2, delay: 1.2 },
  { top: "68%", left: "6%", size: 2, delay: 2.1 },
  { top: "82%", left: "28%", size: 3, delay: 0.6 },
  { top: "16%", left: "62%", size: 2, delay: 1.8 },
  { top: "40%", left: "92%", size: 3, delay: 0.3 },
  { top: "74%", left: "70%", size: 2, delay: 2.6 },
  { top: "90%", left: "88%", size: 3, delay: 1.4 },
];

/* ------------------------------------------------------------------ */
/* Background: grid + drifting glows + orbit rings + particles        */
/* ------------------------------------------------------------------ */
function ServicesBackground({ active }: { active: boolean }) {
  const gridMask =
    "radial-gradient(ellipse 80% 70% at 50% 50%, #000 25%, transparent 78%)";

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Grid lines, same family as the Hero grid */}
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

      {/* Drifting brand glows */}
      <motion.div
        className="absolute -left-40 top-0 h-[560px] w-[560px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(243,41,44,0.22) 0%, transparent 70%)",
        }}
        animate={active ? { x: [0, 80, 0], y: [0, 50, 0] } : undefined}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-32 bottom-0 h-[520px] w-[520px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,155,0,0.18) 0%, transparent 70%)",
        }}
        animate={active ? { x: [0, -70, 0], y: [0, -40, 0] } : undefined}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Orbit rings, echoing the Hero's orrery */}
      <div className="absolute right-[-45%] top-[24%] h-[420px] w-[420px] -translate-y-1/2 opacity-90 sm:right-[-28%] sm:top-[35%] sm:h-[640px] sm:w-[640px] lg:right-[-18%] lg:top-1/2 lg:h-[980px] lg:w-[980px] lg:opacity-100">
        <motion.svg
          viewBox="0 0 800 800"
          className="absolute inset-0 h-full w-full"
          animate={active ? { rotate: 360 } : undefined}
          transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        >
          <circle cx="400" cy="400" r="380" fill="none" stroke="#FFB347" strokeOpacity="0.16" />
          <circle cx="400" cy="400" r="300" fill="none" stroke="#fff" strokeOpacity="0.08" strokeDasharray="3 10" />
          <circle cx="780" cy="400" r="6" fill="#F3292C" />
          <circle cx="400" cy="100" r="4" fill="#fff" fillOpacity="0.8" />
        </motion.svg>
        <motion.svg
          viewBox="0 0 800 800"
          className="absolute inset-0 h-full w-full"
          animate={active ? { rotate: -360 } : undefined}
          transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
        >
          <circle cx="400" cy="400" r="220" fill="none" stroke="#F3292C" strokeOpacity="0.18" />
          <circle cx="400" cy="400" r="140" fill="none" stroke="#fff" strokeOpacity="0.07" />
          <circle cx="620" cy="400" r="5" fill="#FF9B00" />
          <circle cx="400" cy="540" r="3" fill="#fff" fillOpacity="0.7" />
        </motion.svg>
      </div>

      {/* Floating particles */}
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-white/70"
          style={{ top: p.top, left: p.left, width: p.size, height: p.size }}
          animate={active ? { y: [0, -18, 0], opacity: [0.2, 0.9, 0.2] } : { opacity: 0.4 }}
          transition={{ duration: 5 + (i % 3), repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Decorative growth visual inside the card                           */
/* ------------------------------------------------------------------ */
function GrowthVisual({ shape, label, value }: { shape: number[]; label: string; value: string }) {
  const w = 220;
  const h = 110;
  const gap = 9;
  const bw = (w - gap * (shape.length - 1)) / shape.length;
  const maxH = h - 10;
  const tops = shape.map((v, i) => ({
    x: i * (bw + gap),
    cx: i * (bw + gap) + bw / 2,
    y: h - v * maxH,
    height: v * maxH,
  }));
  const line = tops.map((t) => `${t.cx},${t.y - 4}`).join(" ");
  const last = tops[tops.length - 1];

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-5">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" aria-hidden="true">
        <defs>
          <linearGradient id="svc-bar" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#F3292C" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FF9B00" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        {tops.map((t, i) => (
          <motion.rect
            key={i}
            x={t.x}
            width={bw}
            rx={3}
            fill="url(#svc-bar)"
            initial={{ y: h, height: 0 }}
            animate={{ y: t.y, height: t.height }}
            transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: EASE }}
          />
        ))}
        <motion.polyline
          points={line}
          fill="none"
          stroke="#fff"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.9 }}
          transition={{ duration: 0.9, delay: 0.45, ease: "easeOut" }}
        />
        <motion.circle
          cx={last.cx}
          cy={last.y - 4}
          r={4}
          fill="#fff"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.2, type: "spring", stiffness: 300, damping: 14 }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      </svg>
      <div className="mt-4 border-l-2 border-[#FF9B00] pl-3">
        <p className="text-xs text-white/50">{label}</p>
        <p className="mt-0.5 font-[family-name:var(--font-playfair)] text-base font-bold text-white">
          {value}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                            */
/* ------------------------------------------------------------------ */
const SLIDE_WINDOW_SIZE = 6;

export default function Services({
  initialServices,
}: {
  initialServices?: FrontendServiceItem[];
}) {
  const serviceItems =
    initialServices && initialServices.length > 0
      ? initialServices
      : FALLBACK_FRONTEND_SERVICES;

  const reduceMotion = !!useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const bgInView = useInView(sectionRef, { amount: "some" });
  const inView = useInView(sectionRef, { amount: 0.35 });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [locked, setLocked] = useState(false); // stops autoplay after the person picks a service

  const safeActiveIndex = activeIndex < serviceItems.length ? activeIndex : 0;
  const active = serviceItems[safeActiveIndex];
  const ActiveIcon = getServiceIcon(active.iconKey);
  const points =
    active.points.length > 0
      ? active.points
      : deliverables[active.id] ?? deliverables[active.slug] ?? [];
  const shape =
    growthShapes[active.id] ??
    growthShapes[active.slug] ??
    growthShapes.seo;

  const hasOverflow = serviceItems.length > SLIDE_WINDOW_SIZE;
  const totalSlides = Math.max(1, Math.ceil(serviceItems.length / SLIDE_WINDOW_SIZE));
  const currentSlide = Math.floor(safeActiveIndex / SLIDE_WINDOW_SIZE);
  const slideStart = currentSlide * SLIDE_WINDOW_SIZE;
  const visibleTabs = hasOverflow
    ? serviceItems.slice(slideStart, slideStart + SLIDE_WINDOW_SIZE)
    : serviceItems;

  /* Autoplay with a progress bar on the active row */
  const progress = useMotionValue(0);
  const autoplay = !reduceMotion && !locked;
  const running = autoplay && inView && !hovering;

  useEffect(() => {
    progress.set(0);
  }, [safeActiveIndex, progress]);

  useEffect(() => {
    if (!running || serviceItems.length <= 1) return;
    const remaining = AUTOPLAY_SECONDS * (1 - progress.get());
    const controls = animate(progress, 1, {
      duration: remaining,
      ease: "linear",
      onComplete: () =>
        setActiveIndex((i) => (i + 1) % serviceItems.length),
    });
    return () => controls.stop();
  }, [running, safeActiveIndex, progress, serviceItems.length]);

  const select = (index: number, moveFocus = false) => {
    const next = (index + serviceItems.length) % serviceItems.length;
    setLocked(true);
    setActiveIndex(next);
    if (moveFocus) tabRefs.current[next]?.focus();
  };

  const goSlide = (delta: -1 | 1) => {
    const nextSlide = (currentSlide + delta + totalSlides) % totalSlides;
    select(nextSlide * SLIDE_WINDOW_SIZE);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowDown: safeActiveIndex + 1,
      ArrowRight: safeActiveIndex + 1,
      ArrowUp: safeActiveIndex - 1,
      ArrowLeft: safeActiveIndex - 1,
      Home: 0,
      End: serviceItems.length - 1,
    };
    if (event.key in keys) {
      event.preventDefault();
      select(keys[event.key], true);
    }
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="relative isolate scroll-mt-24 overflow-hidden border-t border-white/10 bg-[#030814] px-4 py-12 sm:px-8 sm:py-20 lg:flex lg:min-h-screen lg:items-center lg:px-10 lg:py-24"
    >
      <ServicesBackground active={!reduceMotion && bgInView} />

      <div className="relative z-10 mx-auto w-full max-w-[1380px]">
        <div
          className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[390px_minmax(0,1fr)] xl:gap-28"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocus={() => setHovering(true)}
          onBlur={() => setHovering(false)}
        >
          {/* Left: heading + service list */}
          <div className="min-w-0">
            <motion.div
              initial={reduceMotion ? false : { y: 18 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-semibold text-white/80 backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  {!reduceMotion && bgInView && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F3292C] opacity-75" />
                  )}
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F3292C]" />
                </span>
                <span className="text-[#FF9B00]">Our core services</span>
              </p>
              <h2
                id="services-heading"
                className="mt-5 font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl"
              >
                Marketing that moves the needle.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg">
                Clear strategy, relevant creative and accountable execution to help
                your business attract attention, earn trust and convert.
              </p>
            </motion.div>

            <div className="mt-8 lg:mt-10">
              <div className="flex items-center gap-2 sm:gap-3 lg:block">
                <button
                  type="button"
                  onClick={() => select(safeActiveIndex - 1)}
                  aria-label="Previous service"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#0A1936] text-white shadow-md transition-colors hover:border-[#FF9B00] hover:bg-[#F3292C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] lg:hidden"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>

                <div
                  role="tablist"
                  aria-label="Core services"
                  aria-orientation="vertical"
                  onKeyDown={onKeyDown}
                  className="flex min-w-0 flex-1 flex-col gap-1"
                >
                  {visibleTabs.map((service, localIndex) => {
                    const index = slideStart + localIndex;
                    const Icon = getServiceIcon(service.iconKey);
                    const isActive = index === safeActiveIndex;
                    return (
                      <button
                        key={service.id}
                        ref={(el) => {
                          tabRefs.current[index] = el;
                        }}
                        role="tab"
                        type="button"
                        id={`service-tab-${service.id}`}
                        aria-selected={isActive}
                        aria-controls="service-panel"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => select(index)}
                        className={`group relative w-full items-center gap-3 overflow-hidden rounded-xl px-3.5 py-3 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] sm:gap-4 sm:px-4 sm:py-3.5 lg:px-5 lg:py-4 ${isActive
                            ? "flex justify-center bg-white/10 text-white lg:justify-start"
                            : "hidden text-white/60 hover:bg-white/5 hover:text-white lg:flex"
                          }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="service-marker"
                            aria-hidden="true"
                            transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                            className="absolute inset-y-2 left-0 hidden w-1 rounded-full bg-[#F3292C] lg:block"
                          />
                        )}
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-200 sm:h-10 sm:w-10 ${isActive
                              ? "bg-[#F3292C] text-white shadow-[0_0_24px_rgba(243,41,44,0.55)]"
                              : "bg-white/10 text-white/70 group-hover:text-white"
                            }`}
                        >
                          <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold sm:text-base lg:whitespace-normal">
                            {service.title}
                          </span>
                          <span
                            className={`mt-0.5 hidden text-sm lg:block ${isActive ? "text-[#FF9B00]" : "text-white/40"
                              }`}
                          >
                            {service.category}
                          </span>
                        </span>

                        {/* Autoplay progress */}
                        {isActive && autoplay && (
                          <motion.span
                            aria-hidden="true"
                            style={{ scaleX: progress }}
                            className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#F3292C] to-[#FF9B00]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => select(safeActiveIndex + 1)}
                  aria-label="Next service"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#0A1936] text-white shadow-md transition-colors hover:border-[#FF9B00] hover:bg-[#F3292C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] lg:hidden"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>

              <p className="mt-2.5 text-center text-xs font-semibold tracking-wider text-white/55 lg:hidden">
                {String(safeActiveIndex + 1).padStart(2, "0")} / {String(serviceItems.length).padStart(2, "0")}
              </p>
            </div>

            {hasOverflow && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 border-t border-white/10 pt-4 lg:mt-5 lg:justify-between">
                <div className="hidden items-center gap-2 lg:flex">
                  <button
                    type="button"
                    onClick={() => goSlide(-1)}
                    aria-label="Previous services slide"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-[#FF9B00]/60 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  <span className="px-1.5 text-xs font-semibold tracking-wider text-white/65">
                    {String(currentSlide + 1).padStart(2, "0")} / {String(totalSlides).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => goSlide(1)}
                    aria-label="Next services slide"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white/85 transition-colors hover:border-[#FF9B00]/60 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                  >
                    <span>Next</span>
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                </div>

                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#FF9B00]/45 bg-[#FF9B00]/15 px-3.5 py-2 text-xs font-bold text-[#FF9B00] transition-all hover:bg-[#FF9B00] hover:text-[#030814] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                >
                  <LayoutGrid size={14} aria-hidden="true" />
                  <span>All Services ({serviceItems.length})</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          {/* Right: detail card (shifted right with generous gap from list) */}
          <motion.div
            initial={reduceMotion ? false : { y: 24 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
            className="flex min-w-0 items-center lg:justify-end"
          >
            <AnimatedFeatureCard
              role="tabpanel"
              id="service-panel"
              aria-labelledby={`service-tab-${active.id}`}
              contentKey={active.id}
              Icon={ActiveIcon}
              badge={active.category}
              title={active.title}
              description={active.description}
              pointsHeading="What you get"
              points={points}
              animateSwitch
              className="lg:ml-auto lg:max-w-[740px]"
              surfaceClassName="sm:p-10 lg:min-h-[540px]"
              visual={<GrowthVisual shape={shape} label={active.metricLabel} value={active.metricValue} />}
              footer={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href={active.href}
                    className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(243,41,44,0.45)] transition-all duration-300 hover:shadow-[0_0_44px_rgba(243,41,44,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] sm:w-auto"
                  >
                    View service details
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              }
            />
          </motion.div>
        </div>

        {/* Closing prompt */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <p className="text-base text-white/70">
            Not sure which service fits your business? We will help you pick.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#FF9B00]/60 hover:text-[#FF9B00] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF9B00]"
            >
              <LayoutGrid size={15} aria-hidden="true" />
              View all services
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              href="/contact-us"
              className="inline-flex items-center gap-2 text-base font-semibold text-[#FF9B00] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF9B00]"
            >
              Book a free strategy call
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}