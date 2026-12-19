"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { resolveServiceIconKey, type FrontendServiceItem } from "@/data/cmsService";
import type { Service } from "@/data/services";

export default function ServiceCard({
  service,
  index,
}: {
  service: FrontendServiceItem | Service;
  index: number;
}) {
  const reduceMotion = !!useReducedMotion();
  const iconKey =
    "iconKey" in service
      ? service.iconKey
      : resolveServiceIconKey(service.id, service.category);

  return (
    <motion.article
      initial={reduceMotion ? false : { y: 18 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: "some" }}
      whileHover={reduceMotion ? undefined : { y: -7 }}
      transition={{
        duration: 0.5,
        delay: index * 0.07,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group h-full"
    >
      <Link
        href={service.href}
        prefetch={false}
        className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 text-[#071B3A] shadow-[0_12px_35px_rgba(7,27,58,0.07)] transition-[border-color,box-shadow] duration-300 hover:border-indigo-200 hover:shadow-[0_24px_55px_rgba(7,27,58,0.13)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3292C] sm:p-7"
      >
        <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-indigo-50 opacity-70 blur-2xl transition-colors duration-500 group-hover:bg-orange-100" />
        <div className="relative flex flex-1 flex-col">
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#071B3A] text-white shadow-lg shadow-[#071B3A]/15 transition-colors duration-300 group-hover:bg-[#F3292C]">
              <ServiceIcon iconKey={iconKey} size={22} />
            </div>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-500">
              {service.category}
            </span>
          </div>

          <h2 className="mt-6 font-[family-name:var(--font-playfair)] text-xl font-bold leading-snug text-[#071B3A] transition-colors group-hover:text-[#F3292C] sm:text-2xl">
            {service.title}
          </h2>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            {service.description}
          </p>

          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {service.metricLabel}
            </p>
            <p className="mt-1.5 flex items-start gap-2 text-sm font-semibold leading-snug text-[#071B3A]">
              <Check
                size={16}
                className="mt-0.5 shrink-0 text-[#F3292C]"
                aria-hidden="true"
              />
              {service.metricValue}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold text-indigo-700">
            <span>Explore service</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 transition-all group-hover:translate-x-1 group-hover:bg-[#F3292C] group-hover:text-white">
              <ArrowUpRight size={16} aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
