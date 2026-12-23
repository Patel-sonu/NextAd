"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  HelpCircle,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

import {
  DEFAULT_CONTACT_FORM_SETTINGS,
  type ContactFormSettings,
} from "@/data/contactForm";
import { siteConfig } from "@/src/lib/siteConfig";
import type { PublicContactDetails } from "@/src/lib/inquiries";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

const EASE = [0.16, 1, 0.3, 1] as const;

const SIGNAL_ARCS = [
  { d: "M -40 160 Q 320 40 720 180 T 1480 120", dur: 7, delay: 0 },
  { d: "M -40 360 Q 380 240 760 360 T 1480 300", dur: 9, delay: 1.5 },
  { d: "M -40 540 Q 340 440 740 520 T 1480 460", dur: 8, delay: 3 },
];

function ContactSpecialBackground({ active }: { active: boolean }) {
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
        animate={active ? { x: [0, 70, 0], y: [0, 45, 0] } : undefined}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-24 top-12 h-[460px] w-[460px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(20,184,166,0.2) 0%, transparent 70%)",
        }}
      />
      <motion.div
        animate={active ? { x: [0, -60, 0], y: [0, -40, 0] } : undefined}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-24 bottom-0 h-[480px] w-[480px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(243,41,44,0.16) 0%, transparent 70%)",
        }}
      />

      {/* Concentric signal pulse rings */}
      <div className="absolute left-[18%] top-[18%] h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 sm:top-[24%] sm:h-[420px] sm:w-[420px] lg:top-[28%] lg:h-[520px] lg:w-[520px]">
        {[0, 1, 2].map((i) =>
          !active ? (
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
            {active && (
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
  hasHeroHeader = false,
  variant = "full",
  initialContact,
}: {
  isPage?: boolean;
  hasHeroHeader?: boolean;
  variant?: "full" | "compact";
  initialContact?: PublicContactDetails;
}) {
  const isCompact = variant === "compact";
  const reduceMotion = !!useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const bgInView = useInView(sectionRef, { amount: "some" });
  const [formConfig, setFormConfig] = useState<ContactFormSettings>(
    DEFAULT_CONTACT_FORM_SETTINGS,
  );
  const [fetchedContact, setFetchedContact] = useState<PublicContactDetails>({
    email: siteConfig.email,
    phoneDisplay: siteConfig.phoneDisplay,
    phoneHref: siteConfig.phoneHref,
    whatsappNumber: siteConfig.whatsappNumber,
    addressDisplay: siteConfig.address.display,
    mapsUrl: siteConfig.address.mapsUrl,
    openingHours: siteConfig.openingHours,
    social: {
      linkedin: siteConfig.social.linkedin,
      instagram: siteConfig.social.instagram,
      facebook: siteConfig.social.facebook,
      extraLinks: [],
    },
  });
  const liveContact = initialContact ?? fetchedContact;
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 10000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    if (!status.type) return;
    statusRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center",
    });
    statusRef.current?.focus({ preventScroll: true });

    if (status.type === "success") {
      statusTimerRef.current = setTimeout(() => {
        setStatus({ type: null, message: "" });
      }, 10000);
    }
  }, [status, reduceMotion]);

  useEffect(() => {
    if (isCompact) return;
    const controller = new AbortController();
    void fetch("/api/contact-form", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((res) =>
        res.ok
          ? (res.json() as Promise<
              Partial<ContactFormSettings> & {
                contact?: PublicContactDetails;
              }
            >)
          : null,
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
            whatsappNumber:
              typeof data.whatsappNumber === "string"
                ? data.whatsappNumber
                : "",
            founderWhatsappNumber: "",
            contactPhone: "",
            contactEmail: "",
            addressDisplay: "",
            mapsUrl: "",
            openingHours: "",
            linkedinUrl: "",
            instagramUrl: "",
            facebookUrl: "",
            socialLinks: [],
          });
          if (!initialContact && data.contact) {
            setFetchedContact(data.contact);
          }
        }
      })
      .catch(() => {
        // Keep default options if network or DB fetch fails.
      });
    return () => controller.abort();
  }, [isCompact, initialContact]);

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
    const acceptedTerms = formData.get("acceptedTerms") === "true";
    if (!acceptedTerms) {
      const errorMsg =
        "Please accept the Terms & Conditions to submit your request.";
      setStatus({ type: "error", message: errorMsg });
      showToast("error", errorMsg);
      setLoading(false);
      return;
    }
    const data = Object.fromEntries(formData);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });

      if (res.ok) {
        const successMsg =
          "Thank you! Your growth review request has been received. Our team will reach out within 4 business hours to confirm your session.";
        setStatus({ type: "success", message: successMsg });
        showToast("success", successMsg);
        form.reset();
      } else {
        const errorData = await res.json().catch(() => ({}));
        const errorMsg =
          errorData.error ||
          "Something went wrong. Please try again or reach out on WhatsApp directly.";
        setStatus({ type: "error", message: errorMsg });
        showToast("error", errorMsg);
      }
    } catch {
      const errorMsg =
        "Network error. Please check your connection or reach out on WhatsApp.";
      setStatus({ type: "error", message: errorMsg });
      showToast("error", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const HeadingTag = isPage && !hasHeroHeader ? "h1" : "h2";

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className={`relative isolate overflow-hidden bg-[#072027] text-white selection:bg-[#F3292C] selection:text-white ${
        isPage
          ? hasHeroHeader
            ? "pb-24 pt-12 sm:pb-32 sm:pt-16"
            : "min-h-screen border-t border-white/10 pb-24 pt-28 sm:pb-32 sm:pt-36"
          : "border-t border-white/10 py-24 sm:py-28"
      }`}
    >
      <ContactSpecialBackground active={!reduceMotion && bgInView} />
      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role={toast.type === "error" ? "alert" : "status"}
            aria-live="polite"
            initial={reduceMotion ? false : { opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: EASE }}
            className={`fixed right-4 top-24 z-[120] flex w-[calc(100vw-2rem)] max-w-md items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-md sm:right-6 ${
              toast.type === "success"
                ? "border-emerald-400/40 bg-[#052E23]/95 text-emerald-50"
                : "border-red-400/40 bg-[#3B0D11]/95 text-red-50"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-emerald-400"
              />
            ) : (
              <AlertCircle
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-red-400"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">
                {toast.type === "success" ? "Request Received" : "Submission Issue"}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed opacity-90 sm:text-sm">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close notification"
              onClick={() => setToast(null)}
              className="rounded-lg p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {hasHeroHeader && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-24 bg-gradient-to-b from-[#072027] to-transparent"
        />
      )}

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
        {isPage && !hasHeroHeader && (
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

        <div className="grid grid-cols-1 items-stretch gap-14 lg:grid-cols-2 lg:gap-24 xl:gap-32">
          {/* LEFT COLUMN: Agency pitch & clickable direct routes */}
          <motion.div
            initial={reduceMotion ? false : { y: 18 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="flex h-full flex-col"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#FF9B00] backdrop-blur-md">
              <Sparkles size={14} aria-hidden="true" /> Clear Direction • Relevant Creative
            </span>

            <HeadingTag
              id="contact-heading"
              className="mt-5 font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold leading-tight tracking-tight text-white sm:text-5xl"
            >
              Discuss Your{" "}
              <span className="bg-gradient-to-r from-[#F3292C] via-[#FF6036] to-[#FF9B00] bg-clip-text text-transparent">
                Growth Plan.
              </span>
            </HeadingTag>

            <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
              Stop boosting randomly. Start marketing with a plan. We help businesses move beyond inconsistent marketing and build a stronger, more visible digital presence.
            </p>

            {/* Direct Contact Cards (All clickable links) */}
            <div className="mt-10 space-y-4">
              {/* WhatsApp Link */}
              {liveContact.whatsappNumber && (
                <a
                  href={`https://wa.me/${liveContact.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
                    "Hi NextAd, I'd like to discuss our growth plan.",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-xl border border-white/20 bg-white/[0.08] p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#25D366] hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#25D366]/20 text-[#25D366]">
                      <WhatsAppIcon size={22} aria-hidden="true" />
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
              {liveContact.email && (
                <a
                  href={`mailto:${liveContact.email}`}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/[0.05] p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F3292C]/70 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                >
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F3292C]/20 text-[#F3292C] sm:h-12 sm:w-12">
                      <Mail size={22} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-white/60">Email</span>
                      <p className="break-all text-sm font-bold text-white transition-colors group-hover:text-[#FF9B00] sm:text-base">
                        {liveContact.email}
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

              {/* Phone Link */}
              {liveContact.phoneDisplay && liveContact.phoneHref && (
                <a
                  href={liveContact.phoneHref}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/[0.05] p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF9B00]/70 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#FF9B00]/20 text-[#FF9B00]">
                      <Phone size={22} aria-hidden="true" />
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-white/60">Phone</span>
                      <p className="text-base font-bold text-white transition-colors group-hover:text-[#FF9B00]">
                        {liveContact.phoneDisplay}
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
              {liveContact.addressDisplay && (
                <a
                  href={
                    liveContact.mapsUrl ||
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(liveContact.addressDisplay)}`
                  }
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
                        {liveContact.addressDisplay}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2DD4BF]"
                  />
                </a>
              )}

              {liveContact.openingHours && (
                <div className="flex items-center gap-4 rounded-xl border border-white/15 bg-white/[0.05] p-4 backdrop-blur-sm">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <Clock size={22} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-white/60">
                      Hours
                    </span>
                    <p className="text-base font-bold text-white">
                      {liveContact.openingHours}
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

          {/* RIGHT COLUMN: Larger White Form Card matching sidebar height & width */}
          <motion.div
            initial={reduceMotion ? false : { y: 22 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
            className="flex h-full w-full"
          >
            <div className="flex h-full w-full flex-col rounded-3xl border border-slate-200/80 bg-white p-5 text-[#071B3A] shadow-2xl sm:p-10 lg:p-12">
              <div className="mb-7 border-b border-slate-100 pb-6">
                <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-extrabold text-[#071B3A] sm:text-3xl lg:text-4xl">
                  Get a Free Initial Review
                </h2>
                <p className="mt-2 text-sm text-slate-600 sm:text-base">
                  Tell us about your business and goals. We&apos;ll review your digital footprint and discuss a practical path forward.
                </p>
              </div>

              {/* Status Alert (auto-scrolled into view on submit) */}
              {status.type && (
                <div
                  ref={statusRef}
                  tabIndex={-1}
                  role={status.type === "error" ? "alert" : "status"}
                  aria-live="polite"
                  className={`mb-6 flex scroll-mt-28 items-start gap-3 rounded-xl p-4 text-sm font-semibold outline-none ${
                    status.type === "success"
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border border-red-200 bg-red-50 text-red-800"
                  }`}
                >
                  {status.type === "success" ? (
                    <CheckCircle2
                      size={18}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />
                  ) : (
                    <AlertCircle
                      size={18}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-red-600"
                    />
                  )}
                  <span>{status.message}</span>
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
                          className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700"
                        >
                          Your Name *
                        </label>
                        <input
                          id="compact-contact-name"
                          name="name"
                          type="text"
                          required
                          placeholder="e.g. Rahul Sharma"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="compact-contact-phone"
                          className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700"
                        >
                          Phone Number *
                        </label>
                        <input
                          id="compact-contact-phone"
                          name="phone"
                          type="tel"
                          required
                          placeholder="+91 98765 00000"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
                        />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col">
                      <label
                        htmlFor="compact-contact-message"
                        className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700"
                      >
                        What is your current visibility or marketing challenge? *
                      </label>
                      <textarea
                        id="compact-contact-message"
                        name="message"
                        required
                        rows={4}
                        placeholder="Tell us about your services, your target audience, and the next business milestone you want to reach."
                        className="w-full flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 transition-colors focus:border-[#F3292C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F3292C]/20"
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

                {/* Terms & Conditions Checkbox */}
                <div className="mt-auto space-y-4 pt-1">
                  <label
                    htmlFor={
                      isCompact
                        ? "compact-accept-terms"
                        : "full-accept-terms"
                    }
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-xs leading-relaxed text-slate-600 transition-colors hover:border-slate-300 sm:text-sm"
                  >
                    <input
                      id={
                        isCompact
                          ? "compact-accept-terms"
                          : "full-accept-terms"
                      }
                      name="acceptedTerms"
                      type="checkbox"
                      value="true"
                      required
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#F3292C] focus:ring-2 focus:ring-[#F3292C]/30"
                    />
                    <span>
                      I agree to the{" "}
                      <Link
                        href="/terms-and-conditions"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#071B3A] underline decoration-[#F3292C]/50 underline-offset-2 transition-colors hover:text-[#F3292C]"
                      >
                        Terms &amp; Conditions
                      </Link>{" "}
                      and consent to NextAd contacting me regarding my enquiry. *
                    </span>
                  </label>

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

                  <p className="text-center text-xs text-slate-500">
                    🔒 No pushy sales pitch. Practical insights tailored to your business.
                  </p>
                  {isCompact && (
                    <div className="text-center">
                      <Link
                        href="/contact-us"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071B3A] underline decoration-[#F3292C]/40 underline-offset-4 transition-colors hover:text-[#F3292C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF9B00]"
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
