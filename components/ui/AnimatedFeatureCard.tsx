"use client";

import type { ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { Check, type LucideIcon } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

export interface AnimatedFeatureCardProps {
  /** Key used by AnimatePresence when switching content in place. */
  contentKey?: string | number;
  /** Icon rendered inside the pulsing badge and as the background watermark. */
  Icon: LucideIcon;
  /** Pill label rendered beside the icon badge. */
  badge: string;
  /** Optional element rendered on the right side of the header row. */
  headerRight?: ReactNode;
  /** Card title. */
  title: string;
  /** Optional emphasized statement above the description. */
  statement?: string;
  /** Supporting description text. */
  description: string;
  /** Optional label above the bullet points list. */
  pointsHeading?: string;
  /** List of bullet points rendered with brand check icons. */
  points: string[];
  /** Visual element rendered in the right column of the middle grid. */
  visual?: ReactNode;
  /** Optional footer slot (e.g. CTA buttons or outcome strip). */
  footer?: ReactNode;
  /** Controls active animations (rotating gradient border, pulse rings). */
  play?: boolean;
  /** Animates inner content transitions when `contentKey` changes. */
  animateSwitch?: boolean;
  /** Enables cursor spotlight and 3D tilt on hover. */
  interactive?: boolean;
  /** Uses slightly tighter vertical spacing (ideal for fixed-height stack cards). */
  compact?: boolean;
  /** Extra classes for the outer perspective wrapper. */
  className?: string;
  /** Extra classes for the inner card surface. */
  surfaceClassName?: string;
  /** Optional accessibility attributes for the card container. */
  role?: string;
  id?: string;
  "aria-labelledby"?: string;
  "aria-label"?: string;
}

export default function AnimatedFeatureCard({
  contentKey,
  Icon,
  badge,
  headerRight,
  title,
  statement,
  description,
  pointsHeading,
  points,
  visual,
  footer,
  play = true,
  animateSwitch = false,
  interactive = true,
  compact = false,
  className = "",
  surfaceClassName = "",
  role,
  id,
  "aria-labelledby": ariaLabelledBy,
  "aria-label": ariaLabel,
}: AnimatedFeatureCardProps) {
  const reduceMotion = !!useReducedMotion();

  /* Cursor spotlight + gentle 3D tilt */
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);
  const spotX = useMotionValue(-400);
  const spotY = useMotionValue(-400);
  const rotateY = useSpring(useTransform(nx, [-0.5, 0.5], [-4, 4]), {
    stiffness: 140,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(ny, [-0.5, 0.5], [4, -4]), {
    stiffness: 140,
    damping: 18,
  });
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${spotX}px ${spotY}px, rgba(243,41,44,0.18), transparent 65%)`;

  const onCardMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    spotX.set(x);
    spotY.set(y);
    if (!reduceMotion) {
      nx.set(x / rect.width - 0.5);
      ny.set(y / rect.height - 0.5);
    }
  };

  const onCardLeave = () => {
    if (!interactive) return;
    nx.set(0);
    ny.set(0);
    spotX.set(-400);
    spotY.set(-400);
  };

  const ItemWrapper = animateSwitch ? motion.div : "div";
  const ListItemWrapper = animateSwitch ? motion.li : "li";
  const HeadingWrapper = animateSwitch ? motion.h3 : "h3";
  const ParaWrapper = animateSwitch ? motion.p : "p";

  const itemProps = animateSwitch ? { variants: rise } : {};

  const body = (
    <>
      {/* Icon with pulse rings + badge */}
      <ItemWrapper {...itemProps} className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <div
            className={`relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F3292C] to-[#FF6036] text-white shadow-[0_0_30px_rgba(243,41,44,0.5)] ${
              compact ? "h-11 w-11 sm:h-12 sm:w-12" : "h-12 w-12 sm:h-14 sm:w-14"
            }`}
          >
            {!reduceMotion && play && (
              <>
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl border border-[#F3292C]"
                  animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                />
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl border border-[#FF9B00]"
                  animate={{ scale: [1, 1.7], opacity: [0.5, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 1.1 }}
                />
              </>
            )}
            <Icon className={compact ? "relative h-5 w-5 sm:h-6 sm:w-6" : "relative h-6 w-6 sm:h-7 sm:w-7"} aria-hidden="true" />
          </div>
          <p className="rounded-full border border-[#FF9B00]/30 bg-[#FF9B00]/10 px-2.5 py-1 text-xs font-semibold text-[#FF9B00] sm:px-3 sm:text-sm">
            {badge}
          </p>
        </div>
        {headerRight}
      </ItemWrapper>

      <HeadingWrapper
        {...itemProps}
        className={`font-[family-name:var(--font-playfair)] font-bold leading-tight text-white ${
          compact
            ? "mt-3.5 text-xl sm:text-3xl xl:text-[34px]"
            : "mt-5 text-2xl sm:text-4xl"
        }`}
      >
        {title}
      </HeadingWrapper>

      {statement && (
        <ParaWrapper
          {...itemProps}
          className={`max-w-2xl font-medium leading-snug text-white/90 ${
            compact ? "mt-2 text-sm sm:text-base" : "mt-3 text-base sm:text-lg"
          }`}
        >
          {statement}
        </ParaWrapper>
      )}

      <ParaWrapper
        {...itemProps}
        className={`${
          statement ? (compact ? "mt-1.5" : "mt-2") : "mt-4"
        } max-w-xl text-sm leading-relaxed text-white/70 ${compact ? "" : "sm:text-base"}`}
      >
        {description}
      </ParaWrapper>

      <div
        className={`grid ${compact ? "mt-4 gap-5" : "mt-6 gap-6"} ${
          visual ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:items-center" : ""
        }`}
      >
        <div>
          {pointsHeading && (
            <ParaWrapper {...itemProps} className="mb-3 text-sm font-semibold text-white">
              {pointsHeading}
            </ParaWrapper>
          )}
          <ul className={compact ? "space-y-2.5" : "space-y-3"}>
            {points.map((point) => (
              <ListItemWrapper
                key={point}
                {...itemProps}
                className="flex items-start gap-3 text-sm leading-snug text-white/80"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F3292C]/15 text-[#FF6036]">
                  <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                </span>
                {point}
              </ListItemWrapper>
            ))}
          </ul>
        </div>

        {visual && <ItemWrapper {...itemProps}>{visual}</ItemWrapper>}
      </div>

      {footer && (
        <ItemWrapper {...itemProps} className={`mt-auto ${compact ? "pt-4" : "pt-7"}`}>
          {footer}
        </ItemWrapper>
      )}
    </>
  );

  return (
    <div style={{ perspective: 1400 }} className={`w-full ${className}`}>
      <motion.div
        role={role}
        id={id}
        aria-labelledby={ariaLabelledBy}
        aria-label={ariaLabel}
        onMouseMove={onCardMove}
        onMouseLeave={onCardLeave}
        style={
          interactive
            ? { rotateX, rotateY, transformStyle: "preserve-3d" }
            : undefined
        }
        className="relative h-full w-full overflow-hidden rounded-2xl p-[1.5px] shadow-[0_30px_80px_-20px_rgba(243,41,44,0.35)]"
      >
        {/* Rotating brand-gradient border */}
        <motion.div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2"
          style={{
            willChange: !reduceMotion && play ? "transform" : undefined,
            background:
              "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #F3292C 290deg, #FF9B00 335deg, transparent 360deg)",
          }}
          animate={!reduceMotion && play ? { rotate: 360 } : undefined}
          transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
        />

        {/* Card surface */}
        <div
          className={`relative flex h-full flex-col overflow-hidden rounded-[15px] bg-[#071126] p-5 sm:p-9 ${surfaceClassName}`}
        >
          {interactive && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ background: spotlight }}
            />
          )}

          <Icon
            aria-hidden="true"
            strokeWidth={0.8}
            className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 text-white/[0.04]"
          />

          {animateSwitch ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={contentKey}
                variants={stagger}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, y: -10, transition: { duration: 0.18 } }}
                className="relative flex flex-1 flex-col"
              >
                {body}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="relative flex flex-1 flex-col">{body}</div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
