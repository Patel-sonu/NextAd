"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import ServiceCard from "@/components/ui/ServiceCard";
import type { FrontendServiceItem } from "@/data/cmsService";
import { services as defaultStaticServices } from "@/data/services";

const SERVICES_PER_PAGE = 10;

const EASE = [0.16, 1, 0.3, 1] as const;

const framework = [
  {
    step: "01",
    title: "Understand",
    description:
      "Start with your audience, business goals, current channels, and constraints.",
  },
  {
    step: "02",
    title: "Build",
    description:
      "Choose the right services and create a practical plan with clear ownership.",
  },
  {
    step: "03",
    title: "Improve",
    description:
      "Review the evidence, share learnings, and make the next decision together.",
  },
];

export default function ServicesCatalog({
  services,
}: {
  services?: FrontendServiceItem[];
}) {
  const reduceMotion = !!useReducedMotion();
  const [currentPage, setCurrentPage] = useState(1);
  const serviceList =
    services && services.length > 0 ? services : defaultStaticServices;

  const totalPages = Math.max(
    1,
    Math.ceil(serviceList.length / SERVICES_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * SERVICES_PER_PAGE;
  const paginatedServices = serviceList.slice(
    startIndex,
    startIndex + SERVICES_PER_PAGE,
  );

  function goToPage(page: number) {
    setCurrentPage(page);
    document
      .getElementById("all-services")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#F4F7FB] pb-24 pt-28 text-[#071B3A] sm:pb-32 sm:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_12%_10%,rgba(99,102,241,0.11),transparent_38%),radial-gradient(ellipse_at_90%_35%,rgba(243,41,44,0.08),transparent_34%)]" />
        <motion.div
          className="absolute -left-40 top-20 h-[420px] w-[420px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(165,180,252,0.24) 0%, transparent 70%)",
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
            background:
              "radial-gradient(circle, rgba(254,215,170,0.34) 0%, transparent 70%)",
          }}
          animate={reduceMotion ? undefined : { x: [0, -50, 0], y: [0, 35, 0] }}
          transition={{ duration: 21, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(7,27,58,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(7,27,58,0.035) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse 75% 55% at 50% 20%, #000 10%, transparent 90%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1480px] px-4 sm:px-8 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-[#071B3A]">
            Home
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" className="font-medium text-[#071B3A]">
            Services
          </span>
        </nav>

        <section className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-indigo-700 shadow-sm backdrop-blur sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.16em]">
              <Sparkles size={14} aria-hidden="true" />
              Strategy before activity
            </span>
            <h1 className="mt-6 font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold leading-tight tracking-tight text-[#071B3A] sm:text-5xl lg:text-6xl">
              Digital marketing built around your next goal.
            </h1>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Explore specialist services for search visibility, paid
              acquisition, social content, and lead generation. Each plan is
              shaped around your customers, your priorities, and the outcomes
              you need to measure.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/contact-us"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#071B3A] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#071B3A]/15 transition-colors hover:bg-[#F3292C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3292C]"
              >
                Find the right service
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a
                href="#all-services"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-6 py-3.5 text-sm font-semibold text-[#071B3A] transition-colors hover:bg-white"
              >
                Browse all services
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </section>

        <section
          id="all-services"
          aria-labelledby="all-services-heading"
          className="scroll-mt-28 pt-16 sm:pt-20"
        >
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F3292C]">
                What we do
              </p>
              <h2
                id="all-services-heading"
                className="mt-2 font-[family-name:var(--font-playfair)] text-3xl font-bold text-[#071B3A] sm:text-4xl"
              >
                Services for sustainable growth
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-500">
              Select a service to explore the scope, process, and questions to
              consider before getting started.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
            {paginatedServices.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={service}
                index={index}
              />
            ))}
          </div>

          {serviceList.length > SERVICES_PER_PAGE && (
            <div className="mt-10 flex justify-end">
              <nav
                aria-label="Services pagination"
                className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"
              >
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => goToPage(Math.max(1, safePage - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-[#071B3A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                  Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (page) =>
                      totalPages <= 5 ||
                      page === 1 ||
                      page === totalPages ||
                      Math.abs(page - safePage) <= 1,
                  )
                  .map((page, idx, visible) => {
                    const prevPage = visible[idx - 1];
                    const showEllipsis =
                      prevPage !== undefined && page - prevPage > 1;
                    return (
                      <span
                        key={page}
                        className="inline-flex items-center gap-1.5"
                      >
                        {showEllipsis && (
                          <span className="px-1 text-xs text-slate-400">…</span>
                        )}
                        <button
                          type="button"
                          aria-current={page === safePage ? "page" : undefined}
                          onClick={() => goToPage(page)}
                          className={`grid h-9 w-9 place-items-center rounded-xl border text-xs font-bold transition-colors ${
                            page === safePage
                              ? "border-[#F3292C] bg-[#F3292C] text-white"
                              : "border-slate-200 bg-white text-[#071B3A] hover:bg-slate-50"
                          }`}
                        >
                          {page}
                        </button>
                      </span>
                    );
                  })}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-[#071B3A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </nav>
            </div>
          )}
        </section>

        <section
          aria-labelledby="framework-heading"
          className="mt-20 overflow-hidden rounded-3xl bg-[#071B3A] p-7 text-white shadow-[0_28px_75px_rgba(7,27,58,0.18)] sm:mt-28 sm:p-10 lg:p-12"
        >
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF9B00]">
                How we work
              </p>
              <h2
                id="framework-heading"
                className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-bold leading-tight sm:text-4xl"
              >
                A clear process, from first conversation to next steps.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/65 sm:text-base">
                No disconnected activity or mystery reports. We agree on the
                goal, make the work visible, and review progress together.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {framework.map((item, index) => (
                <motion.article
                  key={item.step}
                  initial={reduceMotion ? false : { y: 16 }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.08,
                    ease: EASE,
                  }}
                  className="rounded-2xl border border-white/10 bg-white/[0.045] p-5"
                >
                  <span className="text-xs font-bold tracking-widest text-[#FF9B00]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/55 sm:text-sm">
                    {item.description}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-12 flex flex-col items-center justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:flex-row sm:text-left sm:p-8">
          <div>
            <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-[#071B3A]">
              Not sure where to start?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Share your current challenge and we&apos;ll help you identify a
              practical first step—without pressure to choose every service.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/faq"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3.5 text-sm font-semibold text-[#071B3A] transition-colors hover:bg-slate-100"
            >
              Read FAQs
            </Link>
            <Link
              href="/contact-us"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#F3292C]/20 transition-transform hover:-translate-y-0.5"
            >
              Talk to NextAd
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
