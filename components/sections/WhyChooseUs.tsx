"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  MotionConfig,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  FlaskConical,
  MessageSquareText,
  Palette,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import AnimatedFeatureCard from "@/components/ui/AnimatedFeatureCard";

const EASE = [0.16, 1, 0.3, 1] as const;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */
type PrincipleKind = "experiment" | "clarity" | "creative" | "outcomes" | "expansion";

type Value = {
  title: string;
  tag: string;
  statement: string;
  description: string;
  points: string[];
  outcome: string;
  words: string[];
  kind: PrincipleKind;
  Icon: LucideIcon;
};

const values: Value[] = [
  {
    title: "Growth mindset",
    tag: "Test, learn, improve",
    statement: "We treat every campaign as an experiment.",
    description:
      "We test creatives, audiences and offers in small batches, keep what works and drop what does not.",
    points: [
      "A test plan for creatives and audiences",
      "Winners scaled, weak ideas retired early",
      "Learnings shared with you every month",
    ],
    outcome: "Steady improvement, not one-off spikes.",
    words: ["Test", "Learn", "Scale"],
    kind: "experiment",
    Icon: FlaskConical,
  },
  {
    title: "Clarity over jargon",
    tag: "Plain-language plans",
    statement: "You should never need a dictionary to read our report.",
    description:
      "We explain the plan, the deliverables and the results in simple words, so you always know what is being built and why.",
    points: [
      "Scope and costs agreed up front",
      "Reports that explain what changed and why",
      "One point of contact who replies directly",
    ],
    outcome: "You know where every rupee goes.",
    words: ["Plain words", "Fixed scope", "Open reports"],
    kind: "clarity",
    Icon: MessageSquareText,
  },
  {
    title: "Creativity with purpose",
    tag: "Creative with a job",
    statement: "Every visual and every line of copy has a job to do.",
    description:
      "No vanity visuals. We build hooks and ad creatives around one goal at a time: attention, trust or an inquiry.",
    points: [
      "Hooks written for your specific customer",
      "Reels and ad creatives tied to one goal",
      "A clear call to action on every asset",
    ],
    outcome: "Creative that earns attention and action.",
    words: ["Hook", "Story", "Action"],
    kind: "creative",
    Icon: Palette,
  },
  {
    title: "Accountable execution",
    tag: "Outcomes over activity",
    statement: "We report outcomes, not activity.",
    description:
      "Impressions and clicks are not the goal. We track the inquiries that matter and say so when something underperforms.",
    points: [
      "Calls, forms and WhatsApp inquiries tracked",
      "Cost per qualified lead, not just clicks",
      "Straight talk when results fall short",
    ],
    outcome: "Reports you can take to your own team.",
    words: ["Leads", "Cost per lead", "Honest reports"],
    kind: "outcomes",
    Icon: BadgeCheck,
  },
  {
    title: "Local roots, broad ambition",
    tag: "Indore roots",
    statement: "Indore market knowledge, with a modern playbook.",
    description:
      "We understand how local customers search, compare and decide, and apply current digital practice to help you grow beyond the city.",
    points: [
      "Local search and Google Business Profile focus",
      "Messaging that fits how Indore buyers decide",
      "A plan that scales when you enter new cities",
    ],
    outcome: "Local trust with room to grow.",
    words: ["Indore", "Local search", "Next city"],
    kind: "expansion",
    Icon: Sprout,
  },
];

const N = values.length;

/* ------------------------------------------------------------------ */
/* Principle visual: tailored animated widget matching Services card   */
/* ------------------------------------------------------------------ */
function PrincipleVisual({
  kind,
  words,
  play,
}: {
  kind: PrincipleKind;
  words: string[];
  play: boolean;
}) {
  const reduceMotion = !!useReducedMotion();
  const activePlay = play && !reduceMotion;

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
      {kind === "experiment" && (
        <div className="space-y-2.5">
          {[
            { label: "Batch A", width: "42%", winner: false },
            { label: "Batch B", width: "64%", winner: false },
            { label: "Winner", width: "92%", winner: true },
          ].map((row, i) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-medium">
                <span className={row.winner ? "text-[#FF9B00]" : "text-white/55"}>
                  {row.label}
                </span>
                <span className={row.winner ? "text-white" : "text-white/40"}>
                  {row.winner ? "Scaled" : "Tested"}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                <motion.div
                  className={`h-full w-full origin-left rounded-full ${row.winner
                    ? "bg-gradient-to-r from-[#F3292C] to-[#FF9B00] shadow-[0_0_16px_rgba(255,155,0,0.5)]"
                    : "bg-white/25"
                    }`}
                  style={{ willChange: "transform" }}
                  initial={{ scaleX: 0.12 }}
                  animate={{ scaleX: play ? parseFloat(row.width) / 100 : 0.12 }}
                  transition={{ duration: 0.42, delay: i * 0.06, ease: EASE }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {kind === "clarity" && (
        <div className="space-y-2">
          {words.map((word, i) => (
            <motion.div
              key={word}
              initial={{ opacity: 0.55, x: -6 }}
              animate={{ opacity: play ? 1 : 0.65, x: play ? 0 : -6 }}
              transition={{ duration: 0.45, delay: i * 0.12, ease: EASE }}
              className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0B1530]/80 px-3 py-1.5"
            >
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  {activePlay && (
                    <motion.span
                      className="absolute inline-flex h-full w-full rounded-full bg-[#FF9B00]"
                      animate={{ scale: [1, 2], opacity: [0.7, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.45 }}
                    />
                  )}
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF9B00]" />
                </span>
                <span className="text-xs font-medium text-white/85">{word}</span>
              </div>
              <div className="h-1.5 w-12 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#F3292C] to-[#FF9B00]"
                  style={{ willChange: "transform" }}
                  initial={{ scaleX: 0.2 }}
                  animate={{ scaleX: play ? 1 : 0.2 }}
                  transition={{ duration: 0.4, delay: 0.06 + i * 0.06, ease: EASE }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {kind === "creative" && (
        <svg viewBox="0 0 220 92" className="h-auto w-full" aria-hidden="true">
          <defs>
            <linearGradient id="why-creative-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F3292C" />
              <stop offset="50%" stopColor="#FF6036" />
              <stop offset="100%" stopColor="#FF9B00" />
            </linearGradient>
          </defs>
          <path
            d="M 24 64 C 68 64, 72 24, 110 24 C 148 24, 152 64, 196 42"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={2}
            strokeDasharray="4 5"
          />
          <motion.path
            d="M 24 64 C 68 64, 72 24, 110 24 C 148 24, 152 64, 196 42"
            fill="none"
            stroke="url(#why-creative-line)"
            strokeWidth={2.5}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: play ? 1 : 0.15 }}
            transition={{ duration: 0.55, ease: EASE }}
          />
          {[
            { cx: 24, cy: 64, color: "#F3292C" },
            { cx: 110, cy: 24, color: "#FF6036" },
            { cx: 196, cy: 42, color: "#FF9B00" },
          ].map((node, i) => (
            <g key={i}>
              {activePlay && (
                <motion.circle
                  cx={node.cx}
                  cy={node.cy}
                  r={7}
                  fill="none"
                  stroke={node.color}
                  strokeWidth={1.5}
                  animate={{ scale: [1, 2], opacity: [0.7, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
              )}
              <circle cx={node.cx} cy={node.cy} r={6} fill="#071126" stroke={node.color} strokeWidth={2.5} />
              <circle cx={node.cx} cy={node.cy} r={2.2} fill="#fff" />
            </g>
          ))}
        </svg>
      )}

      {kind === "outcomes" && (
        <svg viewBox="0 0 220 92" className="h-auto w-full" aria-hidden="true">
          <defs>
            <linearGradient id="why-outcome-bar" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#F3292C" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#FF9B00" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          {[0.28, 0.42, 0.56, 0.68, 0.84, 0.96].map((v, i) => {
            const bw = 24;
            const gap = 12;
            const x = 8 + i * (bw + gap);
            const h = v * 72;
            const y = 84 - h;
            return (
              <motion.rect
                key={i}
                x={x}
                y={y}
                width={bw}
                height={h}
                rx={4}
                fill="url(#why-outcome-bar)"
                style={{ transformBox: "fill-box", transformOrigin: "bottom", willChange: "transform" }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: play ? 1 : 0 }}
                transition={{ duration: 0.38, delay: i * 0.04, ease: EASE }}
              />
            );
          })}
          <motion.polyline
            points="20,60 56,50 92,40 128,31 164,19 200,11"
            fill="none"
            stroke="#fff"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: play ? 1 : 0, opacity: play ? 0.95 : 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: "easeOut" }}
          />
          <motion.circle
            cx={200}
            cy={11}
            r={4.5}
            fill="#FF9B00"
            stroke="#fff"
            strokeWidth={1.5}
            initial={{ scale: 0 }}
            animate={{ scale: play ? 1 : 0 }}
            transition={{ delay: 0.48, type: "spring", stiffness: 360, damping: 18 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        </svg>
      )}

      {kind === "expansion" && (
        <svg viewBox="0 0 220 92" className="h-auto w-full" aria-hidden="true">
          {/* Concentric reach rings */}
          <circle cx="56" cy="46" r="20" fill="none" stroke="rgba(255,155,0,0.28)" strokeDasharray="3 5" />
          <circle cx="56" cy="46" r="38" fill="none" stroke="rgba(255,255,255,0.09)" />

          {/* Connecting routes to new markets */}
          {[
            "M 56 46 Q 115 16 182 22",
            "M 56 46 Q 120 46 192 48",
            "M 56 46 Q 115 76 176 74",
          ].map((d, i) => (
            <motion.path
              key={d}
              d={d}
              fill="none"
              stroke="rgba(255,155,0,0.65)"
              strokeWidth={1.6}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: play ? 1 : 0.2 }}
              transition={{ duration: 0.45, delay: i * 0.07, ease: EASE }}
            />
          ))}

          {/* Indore hub pulse */}
          {activePlay && (
            <motion.circle
              cx={56}
              cy={46}
              r={9}
              fill="none"
              stroke="#F3292C"
              strokeWidth={1.5}
              animate={{ scale: [1, 2.3], opacity: [0.75, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />
          )}
          <circle cx="56" cy="46" r="9" fill="#F3292C" />
          <circle cx="56" cy="46" r="3.5" fill="#fff" />

          {/* Destination nodes */}
          {[
            { cx: 182, cy: 22 },
            { cx: 192, cy: 48 },
            { cx: 176, cy: 74 },
          ].map((pt, i) => (
            <motion.circle
              key={i}
              cx={pt.cx}
              cy={pt.cy}
              r={4.5}
              fill="#071126"
              stroke="#FF9B00"
              strokeWidth={2}
              initial={{ scale: 0.6, opacity: 0.4 }}
              animate={{ scale: play ? 1 : 0.6, opacity: play ? 1 : 0.4 }}
              transition={{ duration: 0.28, delay: 0.22 + i * 0.06 }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />
          ))}
        </svg>
      )}

      {/* Clean non-overlapping keyword pills */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2.5">
        {words.map((word, i) => (
          <motion.span
            key={word}
            initial={{ opacity: 0.6, y: 4 }}
            animate={{ opacity: play ? 1 : 0.65, y: play ? 0 : 4 }}
            transition={{ duration: 0.35, delay: 0.1 + i * 0.08, ease: EASE }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-white/85"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF9B00]" aria-hidden="true" />
            {word}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */
function CardBody({
  value,
  index,
  play,
  interactive = true,
  fillHeight = false,
}: {
  value: Value;
  index: number;
  play: boolean;
  interactive?: boolean;
  fillHeight?: boolean;
}) {
  return (
    <AnimatedFeatureCard
      Icon={value.Icon}
      badge={value.tag}
      title={value.title}
      statement={value.statement}
      description={value.description}
      points={value.points}
      play={play}
      interactive={interactive}
      compact
      className={fillHeight ? "h-full" : ""}
      surfaceClassName="p-6 sm:p-7 xl:p-8"
      visual={<PrincipleVisual kind={value.kind} words={value.words} play={play} />}
      footer={
        <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5">
          <div className="border-l-2 border-[#FF9B00] pl-3">
            <p className="text-[11px] text-white/50">What you will see</p>
            <p className="mt-0.5 font-[family-name:var(--font-playfair)] text-sm font-bold text-white sm:text-base">
              {value.outcome}
            </p>
          </div>
          <p className="shrink-0 text-xs tabular-nums text-white/45 sm:text-sm">
            {index + 1} of {N}
          </p>
        </div>
      }
    />
  );
}

/* Scroll mode: a card that slides over the previous one */
function StackCard({
  value,
  index,
  q,
  active,
}: {
  value: Value;
  index: number;
  q: MotionValue<number>;
  active: number;
}) {
  const isCurrent = active === index;
  const y = useTransform(q, (v) => {
    const enter = clamp((v - (index - 0.72)) / 0.72);
    const cover = clamp((v - index) / 0.72);
    return `${(1 - enter) * 105 - cover * 3}%`;
  });
  const scale = useTransform(q, (v) => 1 - clamp((v - index) / 0.72) * 0.055);
  const dim = useTransform(q, [index, index + 0.72], [0, 0.58]);

  return (
    <motion.div
      aria-hidden={!isCurrent}
      style={{
        y,
        scale,
        zIndex: index,
        transformOrigin: "top center",
        willChange: "transform",
        backfaceVisibility: "hidden",
      }}
      className="absolute inset-0 transform-gpu"
    >
      <CardBody
        value={value}
        index={index}
        play={isCurrent}
        interactive={isCurrent}
        fillHeight
      />
      <motion.div
        aria-hidden="true"
        style={{ opacity: dim, willChange: "opacity" }}
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[#030814]"
      />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* List with a progress rail                                           */
/* ------------------------------------------------------------------ */
function ListRow({
  value,
  isActive,
  onSelect,
}: {
  value: Value;
  isActive: boolean;
  onSelect: () => void;
}) {
  const { Icon } = value;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isActive ? "true" : undefined}
      className={`group relative z-10 flex w-full items-center gap-4 rounded-2xl px-2 py-2.5 pr-5 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] ${isActive ? "bg-gradient-to-r from-white/10 to-transparent" : "hover:bg-white/[0.04]"
        }`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-[#030814] transition-all duration-300 ${isActive
          ? "border-[#FF9B00] text-[#FF9B00] shadow-[0_0_24px_rgba(255,155,0,0.45)]"
          : "border-white/15 text-white/50 group-hover:text-white/80"
          }`}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span
          className={`block text-base font-semibold transition-colors duration-300 ${isActive ? "text-white" : "text-white/60 group-hover:text-white/90"
            }`}
        >
          {value.title}
        </span>
        <span
          className={`mt-0.5 block text-sm transition-colors duration-300 ${isActive ? "text-[#FF9B00]" : "text-white/35"
            }`}
        >
          {value.tag}
        </span>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Background: same near-black base and grid as Hero / Services,       */
/* with glows that travel as you move through the principles           */
/* ------------------------------------------------------------------ */
function Background({ q }: { q: MotionValue<number> }) {
  const stops = [0, 1, 2, 3, 4];
  const redX = useTransform(q, stops, ["58vw", "70vw", "54vw", "72vw", "60vw"]);
  const redY = useTransform(q, stops, ["20vh", "55vh", "70vh", "30vh", "50vh"]);
  const redOpacity = useTransform(q, stops, [0.3, 0.14, 0.3, 0.14, 0.3]);
  const orangeX = useTransform(q, stops, ["78vw", "56vw", "76vw", "52vw", "74vw"]);
  const orangeY = useTransform(q, stops, ["70vh", "30vh", "25vh", "68vh", "28vh"]);
  const orangeOpacity = useTransform(q, stops, [0.12, 0.26, 0.12, 0.26, 0.12]);

  const mask = "radial-gradient(ellipse 85% 75% at 60% 50%, #000 25%, transparent 78%)";

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#030814]">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
      <motion.div
        className="absolute left-0 top-0 -ml-[310px] -mt-[310px] h-[620px] w-[620px] rounded-full"
        style={{
          x: redX,
          y: redY,
          opacity: redOpacity,
          willChange: "transform",
          background:
            "radial-gradient(circle, rgba(243,41,44,0.95) 0%, rgba(243,41,44,0.35) 38%, transparent 72%)",
        }}
      />
      <motion.div
        className="absolute left-0 top-0 -ml-[280px] -mt-[280px] h-[560px] w-[560px] rounded-full"
        style={{
          x: orangeX,
          y: orangeY,
          opacity: orangeOpacity,
          willChange: "transform",
          background:
            "radial-gradient(circle, rgba(255,155,0,0.95) 0%, rgba(255,155,0,0.35) 38%, transparent 72%)",
        }}
      />
      {/* Soft vignette so the edges settle into the page */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,#030814_100%)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

function Heading({ reduceMotion = false }: { reduceMotion?: boolean }) {
  return (
    <div>
      <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-semibold text-white/80 backdrop-blur-sm">
        <span className="relative flex h-2 w-2">
          {!reduceMotion && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F3292C] opacity-75" />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F3292C]" />
        </span>
        <span className="text-[#FF9B00]">Why NextAd</span>
      </p>
      <h2
        id="why-nextad-heading"
        className="mt-4 font-[family-name:var(--font-playfair)] text-[1.85rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl xl:text-[42px]"
      >
        Five principles behind every campaign.
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-white/65 sm:text-base">
        We help ambitious businesses attract attention, earn trust and turn it
        into growth you can measure.
      </p>
    </div>
  );
}

const COMPACT_HIGHLIGHTS = [
  { label: "Clear direction", value: values[1] },
  { label: "Relevant creative", value: values[2] },
  { label: "Measurable progress", value: values[3] },
  { label: "Local roots", value: values[4] },
];

function SimpleCard({ value, index }: { value: Value; index: number }) {
  const [play, setPlay] = useState(false);
  return (
    <motion.div
      initial={{ y: 24 }}
      whileInView={{ y: 0 }}
      onViewportEnter={() => setPlay(true)}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, ease: EASE }}
    >
      <CardBody value={value} index={index} play={play} />
    </motion.div>
  );
}

function WhyChooseUsScrollLayout({
  reduceMotion,
}: {
  reduceMotion: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  // Light spring smooths discrete mouse-wheel ticks for buttery 60fps card glides
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    mass: 0.35,
  });
  // 0 .. N-1 across the first 90% of the scroll, then a short pause on the last card
  const q = useTransform(smoothProgress, [0, 0.9], [0, N - 1]);
  const railFill = useTransform(q, [0, N - 1], [0, 1]);
  const [active, setActive] = useState(0);

  useMotionValueEvent(q, "change", (v) => {
    const next = Math.max(0, Math.min(N - 1, Math.round(v)));
    setActive((prev) => (prev === next ? prev : next));
  });

  const jumpTo = (index: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const distance = el.offsetHeight - window.innerHeight;
    const progress = (index / (N - 1)) * 0.9;
    window.scrollTo({ top: top + progress * distance + 2, behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="why-nextad"
        ref={sectionRef}
        aria-labelledby="why-nextad-heading"
        className="relative border-t border-white/10 bg-[#030814]"
        style={{ height: `${N * 52}vh` }}
      >
        <div
          className="sticky top-0 h-screen overflow-hidden"
          style={{ contain: "layout paint" }}
        >
          <Background q={q} />

          <div className="relative z-10 mx-auto flex h-full max-w-[1380px] items-center px-6 pb-6 pt-20 lg:px-10 xl:pb-8 xl:pt-24">
            <div className="grid w-full items-center gap-12 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[370px_minmax(0,1fr)] xl:gap-28">
              {/* Left: heading + list with progress rail */}
              <div>
                <Heading reduceMotion={reduceMotion} />

                <div className="relative mt-6">
                  {/* Rail runs through the icon centers */}
                  <div aria-hidden="true" className="absolute bottom-6 left-7 top-6 w-px bg-white/10">
                    <motion.div
                      style={{ scaleY: railFill }}
                      className="h-full origin-top bg-gradient-to-b from-[#F3292C] to-[#FF9B00]"
                    />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {values.map((value, index) => (
                      <ListRow
                        key={value.title}
                        value={value}
                        isActive={index === active}
                        onSelect={() => jumpTo(index)}
                      />
                    ))}
                  </div>
                </div>

                <Link
                  href="/about-us"
                  className="group mt-5 inline-flex items-center gap-2 pl-2 text-sm font-semibold text-[#FF9B00] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF9B00]"
                >
                  Know more about NextAd
                  <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              {/* Right: overlapping cards (shifted right with generous gap from list) */}
              <div className="relative h-[565px] w-full lg:ml-auto lg:max-w-[740px] xl:h-[580px]">
                {values.map((value, index) => (
                  <StackCard key={value.title} value={value} index={index} q={q} active={active} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default function WhyChooseUs({
  variant = "full",
}: {
  variant?: "full" | "compact";
}) {
  const reduceMotion = !!useReducedMotion();
  const desktop = useSyncExternalStore(subscribe, getDesktop, () => false);
  const scrollMode = variant === "full" && desktop && !reduceMotion;

  /* ---------- Compact home overview: single-screen 4-pillar summary ---------- */
  if (variant === "compact") {
    return (
      <MotionConfig reducedMotion="user">
        <section
          id="why-nextad"
          aria-labelledby="why-nextad-heading"
          className="relative isolate overflow-hidden border-t border-white/10 bg-[#030814] px-4 py-16 text-white sm:px-8 sm:py-24 lg:px-10"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute -left-24 top-12 h-[420px] w-[420px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(243,41,44,0.16) 0%, transparent 70%)",
              }}
            />
            <div
              className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,155,0,0.12) 0%, transparent 70%)",
              }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,#030814_100%)]" />
          </div>

          <div className="relative z-10 mx-auto max-w-[1380px]">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <Heading reduceMotion={reduceMotion} />
              <Link
                href="/about-us"
                className="group inline-flex w-fit items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-[#FF9B00] transition-colors hover:border-[#FF9B00]/50 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                Know more about NextAd
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {COMPACT_HIGHLIGHTS.map(({ label, value }, index) => {
                const Icon = value.Icon;
                return (
                  <motion.div
                    key={label}
                    initial={reduceMotion ? false : { y: 16 }}
                    whileInView={{ y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ duration: 0.45, delay: index * 0.05, ease: EASE }}
                    className="rounded-2xl border border-white/10 bg-[#0B1530]/70 p-4 backdrop-blur-sm transition-colors hover:border-[#FF9B00]/35 sm:p-7"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#FF9B00]">
                          <Icon size={20} aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FF9B00]">
                            {value.tag}
                          </p>
                          <h3 className="mt-0.5 font-[family-name:var(--font-playfair)] text-xl font-bold text-white sm:text-2xl">
                            {label}
                          </h3>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-white/35">
                        0{index + 1}
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">
                      {value.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </MotionConfig>
    );
  }

  /* ---------- Simple layout: phones, tablets, reduced motion ---------- */
  if (!scrollMode) {
    return (
      <MotionConfig reducedMotion="user">
        <section
          id="why-nextad"
          aria-labelledby="why-nextad-heading"
          className="relative isolate overflow-hidden border-t border-white/10 bg-[#030814] px-4 py-16 sm:px-8 sm:py-24"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute -left-24 top-12 h-[420px] w-[420px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(243,41,44,0.16) 0%, transparent 70%)",
              }}
            />
            <div
              className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,155,0,0.12) 0%, transparent 70%)",
              }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,#030814_100%)]" />
          </div>
          <div className="relative z-10 mx-auto max-w-4xl">
            <Heading reduceMotion={reduceMotion} />
            <div className="mt-12 space-y-8">
              {values.map((value, index) => (
                <SimpleCard key={value.title} value={value} index={index} />
              ))}
            </div>
            <Link
              href="/about-us"
              className="group mt-10 inline-flex items-center gap-2 text-base font-semibold text-[#FF9B00] transition-colors hover:text-white"
            >
              Know more about NextAd
              <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </section>
      </MotionConfig>
    );
  }

  /* ---------- Scroll layout: sticky screen, cards overlap on scroll ---------- */
  return <WhyChooseUsScrollLayout reduceMotion={reduceMotion} />;
}