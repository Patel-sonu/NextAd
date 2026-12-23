import Link from "next/link";
import { ArrowUpRight, Globe } from "lucide-react";
import NextAdLogo from "@/components/ui/NextAdLogo";
import type { FrontendServiceItem } from "@/data/cmsService";
import { services as defaultServices } from "@/data/services";
import { siteConfig } from "@/src/lib/siteConfig";
import type { PublicContactDetails } from "@/src/lib/inquiries";

function ExtraSocialIcon({ label, url }: { label: string; url: string }) {
  const key = `${label} ${url}`.toLowerCase();

  if (key.includes("youtube") || key.includes("youtu.be")) {
    return (
      <svg className="h-4 w-4 fill-white/70 group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    );
  }

  if (key.includes("twitter") || key.includes("x.com") || key.trim().startsWith("x ")) {
    return (
      <svg className="h-3.5 w-3.5 fill-white/70 group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }

  if (key.includes("telegram") || key.includes("t.me")) {
    return (
      <svg className="h-4 w-4 fill-white/70 group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
      </svg>
    );
  }

  if (key.includes("pinterest") || key.includes("pin.it")) {
    return (
      <svg className="h-4 w-4 fill-white/70 group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12.017 24c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641 0 12.017 0z" />
      </svg>
    );
  }

  if (key.includes("github")) {
    return (
      <svg className="h-4 w-4 fill-white/70 group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    );
  }

  if (key.includes("threads")) {
    return (
      <svg className="h-4 w-4 fill-white/70 group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.84c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" />
      </svg>
    );
  }

  return <Globe className="h-4 w-4 text-white/70 group-hover:text-white" aria-hidden="true" />;
}

export default function Footer({
  contact,
  services,
}: {
  contact?: PublicContactDetails;
  services?: FrontendServiceItem[];
}) {
  const footerServices = services ?? defaultServices;
  const email = contact?.email || siteConfig.email;
  const phoneDisplay = contact?.phoneDisplay || siteConfig.phoneDisplay;
  const phoneHref = contact?.phoneHref || siteConfig.phoneHref;
  const addressDisplay = contact?.addressDisplay || siteConfig.address.display;
  const linkedin = contact?.social.linkedin || siteConfig.social.linkedin;
  const instagram = contact?.social.instagram || siteConfig.social.instagram;
  const facebook = contact?.social.facebook || siteConfig.social.facebook;
  const extraLinks = contact?.social.extraLinks ?? [];

  const hasSocials = Boolean(
    linkedin || instagram || facebook || extraLinks.length > 0,
  );

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#030814] pb-24 pt-24 text-white md:pb-12">
      {/* 1. Subtle Background Glow Effects */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[300px] w-full max-w-4xl -translate-x-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(ellipse, rgba(243,41,44,0.06) 0%, transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,155,0,0.05) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-20 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand Info (Spans 4 columns) */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <Link
              href="/"
              prefetch={false}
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
              <div className="mt-4 flex flex-wrap gap-3">
                {linkedin && (
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="NextAd on LinkedIn"
                    title="LinkedIn"
                    className="group flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F3292C] hover:bg-[#F3292C]"
                  >
                    <svg className="h-4 w-4 fill-white/70 group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                )}
                {instagram && (
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="NextAd on Instagram"
                    title="Instagram"
                    className="group flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F3292C] hover:bg-[#F3292C]"
                  >
                    <svg className="h-4 w-4 fill-white/70 group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>
                )}
                {facebook && (
                  <a
                    href={facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="NextAd on Facebook"
                    title="Facebook"
                    className="group flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F3292C] hover:bg-[#F3292C]"
                  >
                    <svg className="h-4 w-4 fill-white/70 group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
                    </svg>
                  </a>
                )}
                {extraLinks.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`NextAd on ${item.label}`}
                    title={item.label}
                    className="group flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#F3292C] hover:bg-[#F3292C]"
                  >
                    <ExtraSocialIcon label={item.label} url={item.url} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links (Spans 2 columns) */}
          <div className="lg:col-span-2">
            <h2 className="mb-6 font-[family-name:var(--font-playfair)] text-sm font-semibold uppercase tracking-wide text-white/90">
              Company
            </h2>
            <ul className="space-y-4">
              {[
                { label: "Home", href: "/" },
                { label: "About Us", href: "/about-us" },
                { label: "Services", href: "/services" },
                { label: "Portfolio", href: "/portfolio" },
                { label: "Blog", href: "/blog" },
                { label: "FAQ", href: "/faq" },
                { label: "Contact", href: "/contact-us" },
                { label: "Privacy Policy", href: "/privacy-policy" },
                { label: "Terms & Conditions", href: "/terms-and-conditions" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    prefetch={false}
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
            <h2 className="mb-6 font-[family-name:var(--font-playfair)] text-sm font-semibold uppercase tracking-wide text-white/90">
              Our Expertise
            </h2>
            <ul className="space-y-4">
              {footerServices.map((service) => (
                <li key={service.id}>
                  <Link
                    href={service.href}
                    prefetch={false}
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
            <h2 className="mb-6 font-[family-name:var(--font-playfair)] text-sm font-semibold uppercase tracking-wide text-white/90">
              Let&apos;s Talk
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-white/50">
              {addressDisplay}
              <br />
              <a
                href={`mailto:${email}`}
                className="mt-1 inline-block transition-colors hover:text-white"
              >
                {email}
              </a>
              {phoneDisplay && (
                <>
                  <br />
                  <a
                    href={phoneHref}
                    className="mt-1 inline-block transition-colors hover:text-white"
                  >
                    {phoneDisplay}
                  </a>
                </>
              )}
            </p>
            <Link
              href="/contact-us"
              prefetch={false}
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
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link
              href="/privacy-policy"
              prefetch={false}
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <span className="hidden text-white/20 sm:inline" aria-hidden="true">
              •
            </span>
            <Link
              href="/terms-and-conditions"
              prefetch={false}
              className="transition-colors hover:text-white"
            >
              Terms &amp; Conditions
            </Link>
            <span className="hidden text-white/20 sm:inline" aria-hidden="true">
              •
            </span>
            <p>{addressDisplay}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
