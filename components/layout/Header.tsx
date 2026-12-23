"use client";

import { useState, useRef, useEffect } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import Link from "next/link";
import NextAdLogo from "@/components/ui/NextAdLogo";
import { getServiceIcon } from "@/components/ui/ServiceIcon";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import type { FrontendServiceItem, ServiceIconKey } from "@/data/cmsService";
import { services as defaultServices } from "@/data/services";
import { siteConfig } from "@/src/lib/siteConfig";

const DEFAULT_ICON_KEYS: Record<string, ServiceIconKey> = {
  seo: "search",
  "google-ads": "target",
  "meta-ads": "trending",
  "creative-content": "share",
  "performance-marketing": "chart",
  "lead-generation": "users",
};

const fallbackNavServices: FrontendServiceItem[] = defaultServices.map(
  (service, index) => ({
    id: service.id,
    slug: service.href.split("/").pop() || service.id,
    title: service.title,
    category: service.category,
    description: service.description,
    metricLabel: service.metricLabel,
    metricValue: service.metricValue,
    href: service.href,
    iconKey: DEFAULT_ICON_KEYS[service.id] ?? "sparkles",
    points: [],
    sortOrder: index + 1,
  }),
);

const links = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about-us" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact-us" },
];

export default function Header({
  whatsappNumber = siteConfig.whatsappNumber,
  services,
}: {
  whatsappNumber?: string;
  services?: FrontendServiceItem[];
}) {
  const navServices = services ?? fallbackNavServices;
  const activeWhatsapp = (whatsappNumber || siteConfig.whatsappNumber).replace(/\D/g, "");
  const whatsappHref = activeWhatsapp
    ? `https://wa.me/${activeWhatsapp}?text=${encodeURIComponent(
        "Hi NextAd, I would like to discuss a growth plan.",
      )}`
    : "";
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const closeMobileMenu = () => {
    setMenuOpen(false);
    setMobileServicesOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="fixed top-3 sm:top-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] sm:w-[94%] max-w-5xl">
      <div className="flex items-center justify-between gap-2 rounded-full border border-white/20 bg-[#0A1329]/95 px-3.5 py-2 sm:px-5 sm:py-2.5 shadow-[0_8px_30px_rgb(0,0,0,0.8)]">
        <Link
          href="/"
          className="transition-opacity hover:opacity-90 flex items-center"
          aria-label="NextAd — Grow Beyond Limits"
          onClick={closeMobileMenu}
        >
          <NextAdLogo variant="dark" compact priority />
        </Link>

        {/* Desktop Nav Links (Center) */}
        <nav aria-label="Main navigation" className="hidden items-center gap-4 md:flex lg:gap-7">
          {links.slice(0, 2).map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-semibold text-white/80 transition-colors duration-200 hover:text-white"
            >
              {link.label}
            </Link>
          ))}

          {/* Services Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={servicesOpen}
              onClick={() => setServicesOpen((prev) => !prev)}
              onMouseEnter={() => setServicesOpen(true)}
              className="flex items-center gap-1 text-sm font-semibold text-white/80 transition-colors duration-200 hover:text-white"
            >
              Services
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${servicesOpen ? "rotate-180" : ""}`}
              />
            </button>

            {servicesOpen && (
              <div
                onMouseLeave={() => setServicesOpen(false)}
                className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-72 max-h-[70vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#071B3A]/98 shadow-[0_16px_48px_rgba(0,0,0,0.5)] p-2 animate-in fade-in slide-in-from-top-2 duration-200"
              >
                {navServices.map((service) => {
                  const Icon = getServiceIcon(service.iconKey);
                  return (
                    <Link
                      key={service.id}
                      href={service.href}
                      onClick={() => setServicesOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-white/80 transition-all duration-200 hover:bg-white/10 hover:text-white group"
                    >
                      <Icon size={16} className="text-[#F3292C] group-hover:text-[#FF9B00] transition-colors shrink-0" />
                      {service.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {links.slice(2).map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-semibold text-white/80 transition-colors duration-200 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* WhatsApp Icon Button (Right) */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {activeWhatsapp && (
            <Link
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contact NextAd on WhatsApp"
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_0_15px_rgba(37,211,102,0.4)] transition-all duration-300 hover:scale-110 active:scale-95"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </Link>
          )}

          {/* Mobile hamburger menu toggle */}
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() =>
              setMenuOpen((open) => {
                if (open) setMobileServicesOpen(false);
                return !open;
              })
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 md:hidden"
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="mt-3 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-2xl border border-white/15 bg-[#071B3A]/98 p-4 shadow-2xl md:hidden"
        >
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="rounded-xl px-4 py-2.5 text-base font-semibold text-white/90 transition-colors hover:bg-white/10"
            >
              Home
            </Link>
            <Link
              href="/about-us"
              onClick={closeMobileMenu}
              className="rounded-xl px-4 py-2.5 text-base font-semibold text-white/90 transition-colors hover:bg-white/10"
            >
              About
            </Link>

            {/* Mobile Services Accordion (collapsed by default) */}
            <div>
              <button
                type="button"
                aria-expanded={mobileServicesOpen}
                aria-controls="mobile-services-list"
                onClick={() => setMobileServicesOpen((open) => !open)}
                className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-base font-semibold text-white/90 transition-colors hover:bg-white/10"
              >
                <span>Services</span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={`text-white/70 transition-transform duration-200 ${mobileServicesOpen ? "rotate-180 text-[#FF9B00]" : ""}`}
                />
              </button>
              {mobileServicesOpen && (
                <div
                  id="mobile-services-list"
                  className="mt-1 ml-4 flex flex-col gap-1 border-l border-white/15 pl-3"
                >
                  {navServices.map((service) => (
                    <Link
                      key={service.id}
                      href={service.href}
                      onClick={closeMobileMenu}
                      className="rounded-lg px-2 py-1.5 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      {service.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/portfolio"
              onClick={closeMobileMenu}
              className="rounded-xl px-4 py-2.5 text-base font-semibold text-white/90 transition-colors hover:bg-white/10"
            >
              Portfolio
            </Link>
            <Link
              href="/blog"
              onClick={closeMobileMenu}
              className="rounded-xl px-4 py-2.5 text-base font-semibold text-white/90 transition-colors hover:bg-white/10"
            >
              Blog
            </Link>
            <Link
              href="/contact-us"
              onClick={closeMobileMenu}
              className="rounded-xl px-4 py-2.5 text-base font-semibold text-white/90 transition-colors hover:bg-white/10"
            >
              Contact
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
