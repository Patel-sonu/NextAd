"use client";

import { Suspense } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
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
  const showAmbientVisuals = useHeavyVisuals({ requireIdle: true });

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
      id="hero"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#030814] pt-28 pb-20 text-white sm:pt-36 sm:pb-24"
    >

      {/* 1. Dark Grid Background */}
      <div className="absolute inset-0 z-0">
        {showAmbientVisuals && (
          <PixelGridBackground
            tileSize={34}
            bgColor="#030814"
            tileColor="#061024"
            borderColor="#0A1936"
          />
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
      <div className="absolute inset-[-10%] z-15 pointer-events-none flex items-center justify-center opacity-60">
        {showAmbientVisuals && (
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
        )}
      </div>

      {/* 4. FLOATING TEXT (Highlighted & Sharp) */}
      <div className="absolute inset-0 z-18 pointer-events-none">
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
              reduceMotion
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
        <div className="h-[500px] w-[800px] bg-[#030814]/60 blur-[80px] rounded-full" />
      </div>

      {/* 6. MAIN TEXT CONTENT */}
      <div className="relative z-20 mx-auto w-full max-w-4xl px-6 text-center sm:px-8 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-wide text-white/80 backdrop-blur-sm pointer-events-auto">
            {!reduceMotion && (
              <span className="flex h-2 w-2 rounded-full bg-[#F3292C] animate-ping" />
            )}
            <span className="text-[#FF9B00]">NEXTAD</span> | GROW BEYOND LIMITS.
          </div>

          <h1
            id="hero-heading"
            className="font-[family-name:var(--font-playfair)] text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl drop-shadow-2xl pointer-events-auto"
          >
            {title}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg md:text-xl pointer-events-auto">
            {description}
          </p>

          <div className="mt-10 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row pointer-events-auto">
            <Link
              href="/contact-us"
              className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-8 py-4 text-base font-bold text-white shadow-[0_0_30px_rgba(243,41,44,0.5)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_50px_rgba(243,41,44,0.8)]"
            >
              <span>Book a Free Strategy Call</span>
              <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/#services"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-7 py-4 text-base font-semibold text-white/90 backdrop-blur-sm transition-all duration-200 hover:border-[#FF9B00]/50 hover:bg-white/10"
            >
              <span>Explore Our Services</span>
              <ChevronRight size={16} />
            </Link>
          </div>
        </motion.div>
      </div>

    </section>
  );
}