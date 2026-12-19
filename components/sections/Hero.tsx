"use client";

import { Suspense, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronRight } from "lucide-react";
import { DEFAULT_HERO_CONTENT } from "@/src/lib/heroDefaults";
import { useHeavyVisuals } from "@/src/lib/useHeavyVisuals";

const OrbitingWordSystem = dynamic(
  () => import("@crazygl/hero-orbiting-word-system"),
  { ssr: false, loading: () => null }
);

const MechanicalOrrery = dynamic(
  () => import("@crazygl/hero-orrery"),
  { ssr: false, loading: () => null }
);

const PixelGridBackground = dynamic(
  () => import("@/components/ui/PixelGridBackground"),
  { ssr: false }
);

export default function Hero({
  title = DEFAULT_HERO_CONTENT.title,
  description = DEFAULT_HERO_CONTENT.description,
}: {
  title?: string;
  description?: string;
}) {
  const reduceMotion = !!useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const heroInView = useInView(heroRef, { amount: "some" });
  const showAmbientVisuals = useHeavyVisuals({ requireIdle: true, active: heroInView });

  // Floating Text Data
  const floatingTexts = [
    { text: "SEO", top: "15%", left: "10%", delay: 0 },
    { text: "Social Media", top: "25%", right: "12%", delay: 1 },
    { text: "PPC", bottom: "20%", left: "15%", delay: 2 },
    { text: "Analytics", bottom: "30%", right: "10%", delay: 0.5 },
    { text: "Branding", top: "45%", left: "5%", delay: 1.5 },
    { text: "Strategy", top: "60%", right: "6%", delay: 2.5 },
  ];

  const orbitWords =
    "SEO\nSocial Media\nPPC\nContent\nAnalytics\nBranding\nStrategy\nGrowth\nLeads";

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#030814] pt-24 pb-16 text-white sm:pt-36 sm:pb-24"
    >

      {/* 1. Dark Grid Background */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: "#030814",
            backgroundImage:
              "linear-gradient(#0A1936 1px, transparent 1px), linear-gradient(90deg, #0A1936 1px, transparent 1px)",
            backgroundSize: "34px 34px",
          }}
        />
        {showAmbientVisuals && (
          <PixelGridBackground
            tileSize={34}
            bgColor="#030814"
            tileColor="#061024"
            borderColor="#0A1936"
          />
        )}
        {!showAmbientVisuals && (
          <>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 top-10 h-[320px] w-[320px] rounded-full sm:h-[440px] sm:w-[440px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(243,41,44,0.28) 0%, transparent 70%)",
              }}
              animate={
                !reduceMotion && heroInView
                  ? { x: [0, 48, 0], y: [0, 32, 0] }
                  : undefined
              }
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 bottom-8 h-[300px] w-[300px] rounded-full sm:h-[420px] sm:w-[420px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,155,0,0.22) 0%, transparent 70%)",
              }}
              animate={
                !reduceMotion && heroInView
                  ? { x: [0, -40, 0], y: [0, -28, 0] }
                  : undefined
              }
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            />
          </>
        )}
      </div>

      {/* 2. BIG ORBITING WORDS (Highlight & Bright) */}
      <div className="absolute inset-[-20%] z-10 pointer-events-none flex items-center justify-center">
        {/* Opacity 30% se badha kar 70% kar diya taaki sharp dikhe */}
        {showAmbientVisuals && (
          <div className="w-full h-full relative pointer-events-auto opacity-70">
            <Suspense fallback={null}>
              <OrbitingWordSystem
                heading=" "
                subheading=" "
                ctaLabel=""
                orbitWords={orbitWords}
                orbitSpeed={0.15}
                orbitDirection="mixed"
                transparent={true}
                starfieldDensity={0}
                orbitWordColor="#ffffff" // White highlight
                orbitWordHoverColor="#F3292C"
                bgColor="transparent"
              />
            </Suspense>
          </div>
        )}
      </div>

      {/* 3. BIG MECHANICAL ORRERY (Highlighted) */}
      <div className="absolute inset-[-10%] z-15 pointer-events-none flex items-center justify-center opacity-70 lg:opacity-60">
        {showAmbientVisuals ? (
          <div className="w-full h-full relative">
            <Suspense fallback={null}>
              <MechanicalOrrery
                heading=" "
                subheading=" "
                orbitCount={6}
                tilt={0.6}
                ringColor="#FFB347" // Golden color ko aur bright kar diya
                planetColor="#ffffff"
                accentColor="#F3292C"
                bgTop="transparent"
                bgBottom="transparent"
                speed={0.1}
              />
            </Suspense>
          </div>
        ) : (
          <div className="relative flex h-[340px] w-[340px] items-center justify-center sm:h-[540px] sm:w-[540px]">
            {/* Outer tilted ring + orbiting words */}
            <motion.div
              className="absolute inset-0 rounded-full border border-[#FFB347]/35"
              animate={!reduceMotion && heroInView ? { rotate: 360 } : undefined}
              transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F3292C] shadow-[0_0_12px_3px_rgba(243,41,44,0.8)]" />
              <span className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-white shadow-[0_0_10px_2px_rgba(255,255,255,0.85)]" />
              <span className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#030814]/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-white/75 sm:text-[10px]">
                SEO
              </span>
              <span className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#030814]/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#FF9B00]/85 sm:text-[10px]">
                PPC
              </span>
            </motion.div>

            {/* Second dashed orbit ring */}
            <motion.div
              className="absolute inset-[11%] rounded-full border border-dashed border-white/25"
              animate={!reduceMotion && heroInView ? { rotate: -360 } : undefined}
              transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute left-[14%] top-[14%] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF9B00] shadow-[0_0_10px_2px_rgba(255,155,0,0.85)]" />
              <span className="absolute bottom-[14%] right-[14%] h-1.5 w-1.5 translate-x-1/2 translate-y-1/2 rounded-full bg-white/90 shadow-[0_0_8px_2px_rgba(255,255,255,0.75)]" />
              <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 rounded-full border border-white/15 bg-[#030814]/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-white/70 sm:text-[10px]">
                Growth
              </span>
              <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#030814]/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-white/70 sm:text-[10px]">
                Branding
              </span>
            </motion.div>

            {/* Third tilted golden elliptical orbit */}
            <motion.div
              className="absolute inset-[22%] rounded-full border border-[#F3292C]/40"
              style={{ transform: "rotateX(52deg)" }}
              animate={!reduceMotion && heroInView ? { rotate: 360 } : undefined}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute right-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-[#FFB347] shadow-[0_0_12px_3px_rgba(255,179,71,0.85)]" />
            </motion.div>

            {/* Inner orbit ring */}
            <motion.div
              className="absolute inset-[34%] rounded-full border border-[#FFB347]/30"
              animate={!reduceMotion && heroInView ? { rotate: -360 } : undefined}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F3292C] shadow-[0_0_10px_2px_rgba(243,41,44,0.9)]" />
            </motion.div>

            {/* Elliptical sweeping ring for 3D orrery depth */}
            <motion.svg
              viewBox="0 0 400 400"
              className="absolute inset-0 h-full w-full opacity-55"
              animate={!reduceMotion && heroInView ? { rotate: 360 } : undefined}
              transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
            >
              <ellipse
                cx="200"
                cy="200"
                rx="185"
                ry="78"
                fill="none"
                stroke="#FFB347"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                transform="rotate(-24 200 200)"
              />
              <ellipse
                cx="200"
                cy="200"
                rx="170"
                ry="62"
                fill="none"
                stroke="#F3292C"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="4 6"
                transform="rotate(32 200 200)"
              />
            </motion.svg>
          </div>
        )}
      </div>

      {/* 4. FLOATING TEXT (Highlighted & Sharp) */}
      <div className="absolute inset-0 z-18 pointer-events-none hidden sm:block">
        {floatingTexts.map((item, index) => (
          <motion.div
            key={index}
            // Text color ko white/40 se white/90 kar diya aur shadow add ki
            className="absolute text-sm md:text-lg font-bold tracking-widest text-white/90 uppercase drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]"
            style={{
              top: item.top,
              left: item.left,
              right: item.right,
              bottom: item.bottom,
            }}
            animate={
              reduceMotion || !heroInView
                ? undefined
                : {
                    y: [0, -20, 0],
                    opacity: [0.6, 1, 0.6], // Chamak badha di
                  }
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: item.delay,
              ease: "easeInOut",
            }}
          >
            {item.text}
          </motion.div>
        ))}
      </div>

      {/* 5. DARK OVERLAY - Sirf Main Text Ke Peeche (Blur hataya) */}
      {/* Pehle yeh poore page par tha, ab sirf center me hai taaki baaki background chamke */}
      <div className="absolute inset-0 z-19 pointer-events-none flex items-center justify-center">
        <div
          className="h-[420px] w-full max-w-[880px] rounded-full sm:h-[560px]"
          style={{
            background:
              "radial-gradient(ellipse, rgba(3,8,20,0.68) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* 6. MAIN TEXT CONTENT */}
      <div className="relative z-20 mx-auto w-full max-w-4xl px-4 text-center sm:px-8 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white/80 backdrop-blur-sm pointer-events-auto sm:mb-6 sm:gap-2.5 sm:px-4 sm:text-xs">
            {!reduceMotion && heroInView && (
              <span className="flex h-2 w-2 shrink-0 rounded-full bg-[#F3292C] animate-ping" />
            )}
            <span className="truncate"><span className="text-[#FF9B00]">NEXTAD</span> | GROW BEYOND LIMITS.</span>
          </div>

          <h1
            id="hero-heading"
            className="font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl drop-shadow-2xl pointer-events-auto"
          >
            {title}
          </h1>

          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-white/80 sm:mt-6 sm:text-lg md:text-xl pointer-events-auto">
            {description}
          </p>

          <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:items-center sm:gap-4 pointer-events-auto">
            <Link
              href="/contact-us"
              className="group relative inline-flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-5 py-3.5 text-sm font-bold text-white shadow-[0_0_30px_rgba(243,41,44,0.5)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_50px_rgba(243,41,44,0.8)] sm:w-auto sm:gap-3 sm:px-8 sm:py-4 sm:text-base"
            >
              <span>Book a Free Strategy Call</span>
              <ArrowRight size={18} className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/#services"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white/90 backdrop-blur-sm transition-all duration-200 hover:border-[#FF9B00]/50 hover:bg-white/10 sm:w-auto sm:px-7 sm:py-4 sm:text-base"
            >
              <span>Explore Our Services</span>
              <ChevronRight size={16} className="shrink-0" />
            </Link>
          </div>
        </motion.div>
      </div>

    </section>
  );
}