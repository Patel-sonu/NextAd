import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import NextAdLogo from "@/components/ui/NextAdLogo";
import { services } from "@/data/services";
import { siteConfig } from "@/src/lib/siteConfig";

export default function Footer() {
  const hasSocials = Boolean(
    siteConfig.social.linkedin ||
      siteConfig.social.instagram ||
      siteConfig.social.facebook,
  );

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#030814] pb-24 pt-24 text-white md:pb-12">
      {/* 1. Subtle Background Glow Effects */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-[300px] w-full max-w-4xl -translate-x-1/2 rounded-full bg-[#F3292C] opacity-[0.04] blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-[#FF9B00] opacity-[0.03] blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="mb-20 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand Info (Spans 4 columns) */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <Link
              href="/"
              aria-label="NextAd — Grow Beyond Limits"
              className="w-fit transition-opacity hover:opacity-90"
            >
              <NextAdLogo variant="dark" compact showTagline />
            </Link>
            <p className="pr-4 text-sm leading-relaxed text-white/50">
              NextAd is a premium digital marketing agency in Indore helping brands scale through data-driven SEO, Google &amp; Meta Ads, social media, and performance marketing.
            </p>

            {/* Social Links — only shown when configured (no "#" dead links) */}
            {hasSocials && (
              <div className="mt-4 flex gap-3">
                {siteConfig.social.linkedin && (
                  <a
                    href={siteConfig.social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="NextAd on LinkedIn"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F3292C] hover:bg-[#F3292C]"
                  >
                    <svg className="h-4 w-4 fill-white/70 hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                )}
                {siteConfig.social.instagram && (
                  <a
                    href={siteConfig.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="NextAd on Instagram"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F3292C] hover:bg-[#F3292C]"
                  >
                    <svg className="h-4 w-4 fill-white/70 hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>
                )}
                {siteConfig.social.facebook && (
                  <a
                    href={siteConfig.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="NextAd on Facebook"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F3292C] hover:bg-[#F3292C]"
                  >
                    <svg className="h-4 w-4 fill-white/70 hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links (Spans 2 columns) */}
          <div className="lg:col-span-2">
            <h4 className="mb-6 font-[family-name:var(--font-playfair)] text-sm font-semibold uppercase tracking-wide text-white/90">
              Company
            </h4>
            <ul className="space-y-4">
              {[
                { label: "Home", href: "/" },
                { label: "About Us", href: "/about-us" },
                { label: "Services", href: "/services" },
                { label: "Portfolio", href: "/portfolio" },
                { label: "Blog", href: "/blog" },
                { label: "FAQ", href: "/faq" },
                { label: "Contact", href: "/contact-us" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group flex items-center text-sm text-white/50 transition-colors hover:text-white"
                  >
                    <span className="mr-0 h-[1px] w-0 bg-[#F3292C] transition-all duration-300 group-hover:mr-2 group-hover:w-3" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: All Services (Spans 3 columns) */}
          <div className="lg:col-span-3">
            <h4 className="mb-6 font-[family-name:var(--font-playfair)] text-sm font-semibold uppercase tracking-wide text-white/90">
              Our Expertise
            </h4>
            <ul className="space-y-4">
              {services.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <Link
                    href={service.href}
                    className="group flex items-center text-sm text-white/50 transition-colors hover:text-white"
                  >
                    <span className="mr-0 h-[1px] w-0 bg-[#F3292C] transition-all duration-300 group-hover:mr-2 group-hover:w-3" />
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact / CTA (Spans 3 columns) */}
          <div className="lg:col-span-3">
            <h4 className="mb-6 font-[family-name:var(--font-playfair)] text-sm font-semibold uppercase tracking-wide text-white/90">
              Let&apos;s Talk
            </h4>
            <p className="mb-6 text-sm leading-relaxed text-white/50">
              {siteConfig.address.display}
              <br />
              <a
                href={`mailto:${siteConfig.email}`}
                className="mt-1 inline-block transition-colors hover:text-white"
              >
                {siteConfig.email}
              </a>
              {siteConfig.phoneDisplay && (
                <>
                  <br />
                  <a
                    href={siteConfig.phoneHref}
                    className="mt-1 inline-block transition-colors hover:text-white"
                  >
                    {siteConfig.phoneDisplay}
                  </a>
                </>
              )}
            </p>
            <Link
              href="/contact-us"
              className="group inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-[#F3292C] hover:bg-[#F3292C]"
            >
              Start a Project
              <ArrowUpRight className="ml-2 h-4 w-4 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/40 md:flex-row">
          <p>© 2026 {siteConfig.name}. {siteConfig.tagline}</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
