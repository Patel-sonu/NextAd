"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  HelpCircle,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import HomeSectionBackdrop from "@/components/ui/HomeSectionBackdrop";
import SmartMediaImage from "@/components/ui/SmartMediaImage";
import { isDisplayableImage } from "@/data/cmsBlog";
import {
  DEFAULT_CONTACT_FORM_SETTINGS,
  type ContactFormSettings,
} from "@/data/contactForm";
import {
  defaultOwnerProfile,
  type OwnerProfileData,
} from "@/data/ownerProfile";
import { siteConfig } from "@/src/lib/siteConfig";

const EASE = [0.16, 1, 0.3, 1] as const;

const SIGNAL_ARCS = [
  { d: "M -40 160 Q 320 40 720 180 T 1480 120", dur: 7, delay: 0 },
  { d: "M -40 360 Q 380 240 760 360 T 1480 300", dur: 9, delay: 1.5 },
  { d: "M -40 540 Q 340 440 740 520 T 1480 460", dur: 8, delay: 3 },
];

function ContactSpecialBackground({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Rich Deep Petrol-Teal radial depth (distinct from #030814, #071B3A, #050505, #F2F4F7, #FFFFFF) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 20% 15%, rgba(20, 184, 166, 0.16), transparent 65%), radial-gradient(ellipse 70% 60% at 85% 80%, rgba(255, 155, 0, 0.12), transparent 60%)",
        }}
      />

      {/* Fine radial dot mesh */}
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)",
          backgroundSize: "30px 30px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 50%, #000 20%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 50%, #000 20%, transparent 80%)",
        }}
      />

      {/* Drifting ambient glows */}
      <motion.div
        animate={reduceMotion ? undefined : { x: [0, 70, 0], y: [0, 45, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-24 top-12 h-[460px] w-[460px] rounded-full bg-[#14B8A6]/18 blur-[150px]"
      />
      <motion.div
        animate={reduceMotion ? undefined : { x: [0, -60, 0], y: [0, -40, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-24 bottom-0 h-[480px] w-[480px] rounded-full bg-[#F3292C]/14 blur-[150px]"
      />

      {/* Concentric signal pulse rings */}
      <div className="absolute left-[18%] top-[28%] hidden h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 lg:block">
        {[0, 1, 2].map((i) =>
          reduceMotion ? (
            <span
              key={i}
              className="absolute inset-0 rounded-full border border-[#2DD4BF]/15"
              style={{ transform: `scale(${0.4 + i * 0.25})` }}
            />
          ) : (
            <motion.span
              key={i}
              className="absolute inset-0 rounded-full border border-[#2DD4BF]/25"
              initial={{ scale: 0.25, opacity: 0 }}
              animate={{ scale: [0.25, 1.25], opacity: [0, 0.55, 0] }}
              transition={{
                duration: 8,
                delay: i * 2.6,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          ),
        )}
      </div>

      {/* Flowing curved signal arcs */}
      <svg
        viewBox="0 0 1440 640"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-55"
      >
        <defs>
          <linearGradient id="contact-arc-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0" />
            <stop offset="35%" stopColor="#2DD4BF" stopOpacity="0.65" />
            <stop offset="70%" stopColor="#FF9B00" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#F3292C" stopOpacity="0" />
          </linearGradient>
        </defs>
        {SIGNAL_ARCS.map((arc) => (
          <g key={arc.d}>
            <path
              d={arc.d}
              fill="none"
              stroke="rgba(45, 212, 191, 0.12)"
              strokeWidth={1.2}
            />
            {!reduceMotion && (
              <motion.path
                d={arc.d}
                fill="none"
                stroke="url(#contact-arc-grad)"
                strokeWidth={2}
                strokeDasharray="110 1400"
                animate={{ strokeDashoffset: [1510, 0] }}
                transition={{
                  duration: arc.dur,
                  delay: arc.delay,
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

export default function ContactSection({
  isPage = false,
  variant = "full",
  ownerProfile,
}: {
  isPage?: boolean;
  variant?: "full" | "compact";
  ownerProfile?: OwnerProfileData;
}) {
  const isCompact = variant === "compact";
  const founder = ownerProfile ?? defaultOwnerProfile;
  const reduceMotion = !!useReducedMotion();
  const [formConfig, setFormConfig] = useState<ContactFormSettings>(
    DEFAULT_CONTACT_FORM_SETTINGS,
  );
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  useEffect(() => {
    if (isCompact) return;
    const controller = new AbortController();
    void fetch("/api/contact-form", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((res) =>
        res.ok ? (res.json() as Promise<Partial<ContactFormSettings>>) : null,
      )
      .then((data) => {
        if (!controller.signal.aborted && data) {
          setFormConfig({
            serviceFieldLabel:
              data.serviceFieldLabel ||
              DEFAULT_CONTACT_FORM_SETTINGS.serviceFieldLabel,
            serviceOptions: Array.isArray(data.serviceOptions)
              ? data.serviceOptions
              : DEFAULT_CONTACT_FORM_SETTINGS.serviceOptions,
            customFields: Array.isArray(data.customFields)
              ? data.customFields
              : [],
          });
        }
      })
      .catch(() => {
        // Keep default options if network or DB fetch fails.
      });
    return () => controller.abort();
  }, [isCompact]);

  const activeServiceOptions = formConfig.serviceOptions.filter(
    (opt) => opt.active,
  );
  const activeCustomFields = formConfig.customFields.filter(
    (field) => field.active,
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: null, message: "" });

    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });

      if (res.ok) {
        setStatus({
          type: "success",
          message:
            "Thank you! Your growth review request has been received. Our team will reach out within 4 business hours to confirm your session.",
        });
        form.reset();
      } else {
        const errorData = await res.json().catch(() => ({}));
        setStatus({
          type: "error",
          message:
            errorData.error ||
            "Something went wrong. Please try again or reach out on WhatsApp directly.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Network error. Please check your connection or reach out on WhatsApp.",
      });
    } finally {
      setLoading(false);
    }
  };

  const HeadingTag = isPage ? "h1" : "h2";

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={`relative isolate overflow-hidden border-t border-white/10 text-white selection:bg-[#F3292C] selection:text-white ${
        isPage
          ? "min-h-screen bg-[#072027] pb-24 pt-28 sm:pb-32 sm:pt-36"
          : isCompact
            ? "bg-[#030814] py-20 sm:py-24"
            : "bg-[#072027] py-20 sm:py-24"
      }`}
    >
      {isCompact ? (
        <HomeSectionBackdrop glow="red" position="top-left" />
      ) : (
        <ContactSpecialBackground reduceMotion={reduceMotion} />
      )}

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-8 lg:px-10">
        {isPage && (
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-2 text-xs text-white/55 sm:text-sm"
          >
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page" className="font-medium text-white/90">
              Contact
            </span>
          </nav>
        )}

        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
          {/* LEFT COLUMN: Agency pitch, compact founder block (home) & clickable direct routes */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="flex h-full flex-col"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#FF9B00] backdrop-blur-md">
              <Sparkles size={14} aria-hidden="true" /> Clear Direction • Relevant Creative
            </span>

            <HeadingTag
              id="contact-heading"
              className="mt-5 font-[family-name:var(--font-playfair)] text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl"
            >
              Discuss Your{" "}
              <span className="bg-gradient-to-r from-[#F3292C] via-[#FF6036] to-[#FF9B00] bg-clip-text text-transparent">
                Growth Plan.
              </span>
            </HeadingTag>

            <p className="mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
              Stop boosting randomly. Start marketing with a plan. We help businesses move beyond inconsistent marketing and build a stronger, more visible digital presence.
            </p>

            {isCompact && (
              <div className="mt-7 rounded-2xl border border-white/12 bg-[#071126]/90 p-5 backdrop-blur-sm">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#FF9B00]">
                  Talk to the founder
                </p>
                <div className="mt-3 flex items-center gap-4">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#FF9B00]/45 bg-[#030814]">
                    {isDisplayableImage(founder.photo) && (
                      <SmartMediaImage
                        src={founder.photo}
                        alt={`${founder.name} — ${founder.role}`}
                        fill
                        sizes="56px"
                        className="object-cover object-top"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-[family-name:var(--font-playfair)] text-lg font-bold text-white">
                      {founder.name}
                    </p>
                    <p className="text-xs font-medium text-white/65">
                      {founder.role}
                    </p>
                  </div>
                </div>
                <p className="mt-3 flex items-start gap-2 text-xs italic leading-relaxed text-white/80 sm:text-sm">
                  <Quote
                    size={14}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#F3292C]"
                  />
                  <span>&ldquo;{founder.quote}&rdquo;</span>
                </p>
              </div>
            )}

            {/* Direct Contact Cards (All clickable links) */}
            <div className="mt-7 space-y-3.5">
              {/* WhatsApp Link */}
              {siteConfig.whatsappNumber && (
                <a
                  href={siteConfig.whatsappUrl(
                    "Hi NextAd, I'd like to discuss our growth plan.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-xl border border-white/20 bg-white/[0.08] p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#25D366] hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#25D366]/20 text-[#25D366]">
                      <MessageCircle size={24} aria-hidden="true" />
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-[#25D366]">
                        Quickest Response
                      </span>
                      <p className="text-base font-bold text-white">WhatsApp NextAd</p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#25D366]"
                  />
                </a>
              )}

              {/* Email Link */}
              <a
                href={`mailto:${siteConfig.email}`}
                className="group flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/[0.05] p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F3292C]/70 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#F3292C]/20 text-[#F3292C]">
                    <Mail size={22} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-white/60">Email</span>
                    <p className="text-base font-bold text-white transition-colors group-hover:text-[#FF9B00]">
                      {siteConfig.email}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF9B00]"
                />
              </a>

              {/* Phone Link (shown when configured via NEXT_PUBLIC_CONTACT_PHONE) */}
              {siteConfig.phoneDisplay && siteConfig.phoneHref && (
                <a
                  href={siteConfig.phoneHref}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/[0.05] p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF9B00]/70 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#FF9B00]/20 text-[#FF9B00]">
                      <Phone size={22} aria-hidden="true" />
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-white/60">Phone</span>
                      <p className="text-base font-bold text-white transition-colors group-hover:text-[#FF9B00]">
                        {siteConfig.phoneDisplay}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF9B00]"
                  />
                </a>
              )}

              {/* Location Link (Google Maps) */}
              <a
                href={siteConfig.address.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/[0.05] p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2DD4BF]/70 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <MapPin size={22} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-white/60">Location</span>
                    <p className="text-base font-bold text-white transition-colors group-hover:text-[#2DD4BF]">
                      {siteConfig.address.display}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2DD4BF]"
                />
              </a>

              {siteConfig.openingHours && (
                <div className="flex items-center gap-4 rounded-xl border border-white/15 bg-white/[0.05] p-4 backdrop-blur-sm">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <Clock size={22} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-white/60">
                      Hours
                    </span>
                    <p className="text-base font-bold text-white">
                      {siteConfig.openingHours}
                    </p>
                  </div>
                </div>
              )}

              {isPage && (
                <Link
                  href="/faq"
                  className="group flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/[0.05] p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF9B00]/70 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF9B00]/20 text-[#FF9B00]">
                      <HelpCircle size={22} aria-hidden="true" />
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-white/60">
                        Have questions first?
                      </span>
                      <p className="text-base font-bold text-white transition-colors group-hover:text-[#FF9B00]">
                        Read Frequently Asked Questions
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF9B00]"
                  />
                </Link>
              )}
            </div>

            {/* Brand Promise Pillars */}
            {!isCompact && (
              <div className="mt-auto pt-10">
                <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-6 backdrop-blur-sm">
                  <h3 className="flex items-center gap-2 font-[family-name:var(--font-playfair)] text-base font-bold text-white">
                    <ShieldCheck size={18} className="text-[#FF9B00]" aria-hidden="true" />
                    Our Commitment to You
                  </h3>
                  <ul className="mt-4 space-y-3 text-sm text-white/75">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#F3292C]" aria-hidden="true" />
                      <span>
                        <strong>Clear Direction:</strong> Plans and deliverables explained in plain language.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#F3292C]" aria-hidden="true" />
                      <span>
                        <strong>Relevant Creative:</strong> Every creative choice directly supports a business outcome.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#F3292C]" aria-hidden="true" />
                      <span>
                        <strong>Accountability:</strong> Honest reporting that distinguishes activity from real results.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </motion.div>

          {/* RIGHT COLUMN: Form Card (opaque dark card on Home, white card on /contact-us) */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className="flex h-full w-full"
          >
            <div
              className={`flex h-full w-full flex-col rounded-3xl border p-8 shadow-2xl sm:p-10 lg:p-12 ${
                isCompact
                  ? "border-white/15 bg-[#071126] text-white"
                  : "border-slate-200/80 bg-white text-[#071B3A]"
              }`}
            >
              <div
                className={`mb-7 border-b pb-6 ${
                  isCompact ? "border-white/10" : "border-slate-100"
                }`}
              >
                <h2
                  className={`font-[family-name:var(--font-playfair)] text-2xl font-extrabold sm:text-3xl lg:text-4xl ${
                    isCompact ? "text-white" : "text-[#071B3A]"
                  }`}
                >
                  Get a Free Initial Review
                </h2>
                <p
                  className={`mt-2 text-sm sm:text-base ${
                    isCompact ? "text-white/70" : "text-slate-600"
                  }`}
                >
                  Tell us about your business and goals. We&apos;ll review your digital footprint and discuss a practical path forward.
                </p>
              </div>

              {/* Status Alert */}
              {status.type && (
                <div
                  className={`mb-6 rounded-xl p-4 text-sm font-semibold ${
                    status.type === "success"
                      ? isCompact
                        ? "border border-emerald-500/40 bg-emerald-950/70 text-emerald-200"
                        : "border border-emerald-200 bg-emerald-50 text-emerald-800"
                      : isCompact
                        ? "border border-red-500/40 bg-red-950/70 text-red-200"
                        : "border border-red-200 bg-red-50 text-red-800"
                  }`}
                >
                  {status.message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="relative flex flex-1 flex-col space-y-6">
                {/* Spam honeypot (hidden from users and screen readers) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                >
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>
                <input
                  type="hidden"
                  name="formVariant"
                  value={isCompact ? "compact" : "full"}
                />
                {isCompact ? (
                  <>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="compact-contact-name"
                          className="mb-2 block text-xs font-bold uppercase tracking-wider text-white/85"
                        >
                          Your Name *
                        </label>
                        <input
                          id="compact-contact-name"
                          name="name"
                          type="text"
                          required
                          placeholder="e.g. Rahul Sharma"
                          className="w-full rounded-xl border border-white/20 bg-[#0B1530] px-4 py-3.5 text-base text-white placeholder:text-slate-400 transition-colors focus:border-[#FF9B00] focus:bg-[#0D1A3A] focus:outline-none focus:ring-2 focus:ring-[#FF9B00]/25"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="compact-contact-phone"
                          className="mb-2 block text-xs font-bold uppercase tracking-wider text-white/85"
                        >
                          Phone Number *
                        </label>
                        <input
                          id="compact-contact-phone"
                          name="phone"
                          type="tel"
                          required
                          placeholder="+91 98765 00000"
                          className="w-full rounded-xl border border-white/20 bg-[#0B1530] px-4 py-3.5 text-base text-white placeholder:text-slate-400 transition-colors focus:border-[#FF9B00] focus:bg-[#0D1A3A] focus:outline-none focus:ring-2 focus:ring-[#FF9B00]/25"
                        />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col">
                      <label
                        htmlFor="compact-contact-message"
                        className="mb-2 block text-xs font-bold uppercase tracking-wider text-white/85"
                      >
                        What is your current visibility or marketing challenge? *
                      </label>
                      <textarea
                        id="compact-contact-message"
                        name="message"
                        required
                        rows={4}
                        placeholder="Tell us about your services, your target audience, and the next business milestone you want to reach."
                        className="w-full flex-1 rounded-xl border border-white/20 bg-[#0B1530] px-4 py-3.5 text-base text-white placeholder:text-slate-400 transition-colors focus:border-[#FF9B00] focus:bg-[#0D1A3A] focus:outline-none focus:ring-2 focus:ring-[#FF9B00]/25"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Name & Email */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Your Name *
                        </label>
                        <input
                          name="name"
                          type="text"
                          required
                          placeholder="e.g. Rahul Sharma"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Email Address *
                        </label>
                        <input
                          name="email"
                          type="email"
                          required
                          placeholder="name@business.com"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                        />
                      </div>
                    </div>

                    {/* Phone & Website */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Phone Number *
                        </label>
                        <input
                          name="phone"
                          type="tel"
                          required
                          placeholder="+91 98765 00000"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Website / Business Name
                        </label>
                        <input
                          name="company"
                          type="text"
                          placeholder="https://yourwebsite.com"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                        />
                      </div>
                    </div>

                    {/* Service Selection */}
                    {activeServiceOptions.length > 0 && (
                      <div>
                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                          {formConfig.serviceFieldLabel} *
                        </label>
                        <select
                          name="service"
                          defaultValue={activeServiceOptions[0]?.value ?? ""}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                        >
                          {activeServiceOptions.map((opt) => (
                            <option key={opt.id || opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Dynamic Admin-Configured Fields */}
                    {activeCustomFields.length > 0 && (
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {activeCustomFields.map((field) => {
                          const isWide =
                            field.type === "textarea" ||
                            activeCustomFields.length === 1;
                          return (
                            <div
                              key={field.id}
                              className={isWide ? "sm:col-span-2" : undefined}
                            >
                              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                                {field.label}
                                {field.required ? " *" : ""}
                              </label>
                              {field.type === "textarea" ? (
                                <textarea
                                  name={field.name}
                                  required={field.required}
                                  rows={3}
                                  placeholder={field.placeholder || undefined}
                                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                                />
                              ) : field.type === "select" ? (
                                <select
                                  name={field.name}
                                  required={field.required}
                                  defaultValue=""
                                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                                >
                                  <option value="">
                                    {field.placeholder || `Select ${field.label}...`}
                                  </option>
                                  {field.options.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  name={field.name}
                                  type={field.type}
                                  required={field.required}
                                  placeholder={field.placeholder || undefined}
                                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Message / Details */}
                    <div className="flex flex-1 flex-col">
                      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                        What is your current visibility or marketing challenge? *
                      </label>
                      <textarea
                        name="message"
                        required
                        rows={5}
                        placeholder="Tell us about your services, your target audience, and the next business milestone you want to reach."
                        className="w-full flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                      />
                    </div>
                  </>
                )}

                {/* Submit Button */}
                <div className="mt-auto space-y-3 pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] p-4 text-base font-bold text-white shadow-lg shadow-[#F3292C]/30 transition-all duration-200 hover:scale-[1.01] hover:shadow-xl hover:shadow-[#F3292C]/40 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        <span>Submitting Review Request...</span>
                      </>
                    ) : (
                      <>
                        <span>Get a Free Initial Review</span>
                        <Send size={18} />
                      </>
                    )}
                  </button>

                  <p
                    className={`text-center text-xs ${
                      isCompact ? "text-white/60" : "text-slate-500"
                    }`}
                  >
                    🔒 No pushy sales pitch. Practical insights tailored to your business.
                  </p>
                  {isCompact && (
                    <div className="text-center">
                      <Link
                        href="/contact-us"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF9B00] underline decoration-[#FF9B00]/45 underline-offset-4 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF9B00]"
                      >
                        Full contact page
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
