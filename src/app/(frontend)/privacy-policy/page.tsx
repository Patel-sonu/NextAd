import type { Metadata } from "next";
import Link from "next/link";
import config from "@payload-config";
import { ChevronRight } from "lucide-react";
import { getPayload } from "payload";
import JsonLd from "@/components/ui/JsonLd";
import {
  getPublicContactDetails,
  type PublicContactDetails,
} from "@/src/lib/inquiries";
import { getPrivacyPolicy } from "@/src/lib/privacyPolicy";
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";

const DEFAULT_ADDRESS =
  "A108, Singapore Nest, Kalod Hala, Indore, Madhya Pradesh 452010";

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Read NextAd's Privacy Policy explaining how we collect, use, store, and protect personal and business information submitted on our website.",
  path: "/privacy-policy",
  keywords: [...DEFAULT_SEO_KEYWORDS, "NextAd privacy policy"],
});

async function getSiteContactForPrivacy(): Promise<PublicContactDetails> {
  const fallback = await getPublicContactDetails();

  try {
    const payload = await getPayload({ config });
    const contact = (await payload.findGlobal({
      slug: "contact-info",
    })) as {
      email?: string | null;
      phone?: string | null;
      address?: string | null;
    } | null;

    const email = contact?.email?.trim() || fallback.email || "hello@nextad.in";
    const phoneDisplay = contact?.phone?.trim() || fallback.phoneDisplay;
    const phoneDigits = phoneDisplay.replace(/[^\d+]/g, "");
    const phoneHref = phoneDigits ? `tel:${phoneDigits}` : "";
    const addressDisplay =
      contact?.address?.trim() || DEFAULT_ADDRESS || fallback.addressDisplay;

    return {
      ...fallback,
      email,
      phoneDisplay,
      phoneHref,
      addressDisplay,
    };
  } catch {
    return {
      ...fallback,
      addressDisplay: DEFAULT_ADDRESS || fallback.addressDisplay,
    };
  }
}

export default async function PrivacyPolicyPage() {
  const [policy, contact] = await Promise.all([
    getPrivacyPolicy(),
    getSiteContactForPrivacy(),
  ]);

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy" },
  ]);

  const contactIndex = policy.sections.length + 1;

  return (
    <div className="min-h-screen bg-[#072027] pb-24 pt-28 text-white selection:bg-[#F3292C] selection:text-white sm:pb-32 sm:pt-36">
      <JsonLd data={breadcrumbJsonLd} />

      <div className="mx-auto max-w-6xl px-4 sm:px-8 lg:px-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs text-white/60 sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-[#2DD4BF]">
            Home
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" className="font-medium text-white/90">
            Privacy Policy
          </span>
        </nav>

        {/* Clean Header */}
        <header className="border-b border-white/10 pb-8">
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-white/55">
            Last updated: {policy.lastUpdated}
          </p>
          {policy.intro && (
            <p className="mt-4 max-w-3xl text-sm leading-7 text-white/75 sm:text-[15px]">
              {policy.intro}
            </p>
          )}
        </header>

        {/* Two-column Legal Document Layout */}
        <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Contents Navigation */}
          <aside
            aria-label="Table of contents"
            className="lg:sticky lg:top-28 lg:col-span-4"
          >
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">
                Contents
              </p>
              <ul className="mt-4 space-y-1 text-sm">
                {policy.sections.map((section, idx) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      <span className="w-5 shrink-0 font-mono text-xs text-[#FF9B00]">
                        {idx + 1}.
                      </span>
                      <span className="leading-snug">{section.title}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact-information"
                    className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <span className="w-5 shrink-0 font-mono text-xs text-[#FF9B00]">
                      {contactIndex}.
                    </span>
                    <span className="leading-snug">Contact Information</span>
                  </a>
                </li>
              </ul>
            </div>
          </aside>

          {/* Policy Sections */}
          <article className="space-y-8 lg:col-span-8">
            {policy.sections.map((section, idx) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-28 border-b border-white/10 pb-8"
              >
                <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white sm:text-2xl">
                  <span className="mr-2 font-mono text-base text-[#FF9B00]">
                    {idx + 1}.
                  </span>
                  {section.title}
                </h2>

                {section.paragraphs.length > 0 && (
                  <div className="mt-4 space-y-3 text-sm leading-7 text-white/75 sm:text-[15px]">
                    {section.paragraphs.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>
                )}

                {section.bullets.length > 0 && (
                  <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-7 text-white/75 sm:text-[15px]">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Contact Information */}
            <section id="contact-information" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white sm:text-2xl">
                <span className="mr-2 font-mono text-base text-[#FF9B00]">
                  {contactIndex}.
                </span>
                Contact Information
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/75 sm:text-[15px]">
                For privacy questions or requests regarding your information,
                please contact:
              </p>
              <address className="mt-4 space-y-1.5 not-italic text-sm leading-7 text-white/85 sm:text-[15px]">
                <p className="font-semibold text-white">NextAd</p>
                {contact.addressDisplay && <p>{contact.addressDisplay}</p>}
                {contact.email && (
                  <p>
                    Email:{" "}
                    <a
                      href={`mailto:${contact.email}`}
                      className="underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#FF9B00]"
                    >
                      {contact.email}
                    </a>
                  </p>
                )}
                {contact.phoneDisplay && contact.phoneHref && (
                  <p>
                    Phone:{" "}
                    <a
                      href={contact.phoneHref}
                      className="underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#FF9B00]"
                    >
                      {contact.phoneDisplay}
                    </a>
                  </p>
                )}
              </address>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
