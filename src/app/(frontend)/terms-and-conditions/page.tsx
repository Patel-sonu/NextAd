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
import {
  buildPageMetadata,
  DEFAULT_SEO_KEYWORDS,
  getBreadcrumbJsonLd,
} from "@/src/lib/seo";

const DEFAULT_ADDRESS =
  "A108, Singapore Nest, Kalod Hala, Indore, Madhya Pradesh 452010";
const LAST_UPDATED = "December 23, 2026";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions",
  description:
    "Terms & Conditions governing use of the NextAd website, enquiry forms, and digital marketing services.",
  path: "/terms-and-conditions",
  keywords: [...DEFAULT_SEO_KEYWORDS, "NextAd terms and conditions"],
});

interface TermsClause {
  id: string;
  number: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

const TERMS_CLAUSES: TermsClause[] = [
  {
    id: "acceptance",
    number: "1",
    title: "Acceptance of Terms",
    paragraphs: [
      "These Terms & Conditions govern your access to and use of the NextAd website, including any content, forms, and enquiry channels available on the site, as well as any digital marketing services provided by NextAd.",
      "By accessing this website, checking the Terms & Conditions consent box on any form, or engaging NextAd for services, you agree to be bound by these Terms & Conditions. If you do not agree, you must not use this website or submit any enquiry.",
    ],
  },
  {
    id: "eligibility",
    number: "2",
    title: "Eligibility & Authority",
    paragraphs: [
      "You confirm that you are at least 18 years of age and legally capable of entering into a binding agreement under applicable Indian law.",
      "If you use this website or submit an enquiry on behalf of a company, firm, or other entity, you represent that you have full authority to bind that entity to these Terms & Conditions.",
    ],
  },
  {
    id: "website-use",
    number: "3",
    title: "Use of Website & Prohibited Conduct",
    paragraphs: [
      "You may use this website solely for lawful business or informational purposes. When accessing or interacting with this website, you agree not to:",
    ],
    bullets: [
      "Submit false, misleading, inaccurate, or unauthorized information through any form.",
      "Attempt to gain unauthorized access to any server, database, admin panel, account, or system connected to this website.",
      "Introduce viruses, malware, automated scraping scripts, spam, or any harmful or disruptive code.",
      "Copy, reproduce, modify, scrape, resell, or redistribute website content without prior written permission from NextAd.",
      "Use this website in any manner that violates applicable laws, third-party rights, or regulations.",
    ],
  },
  {
    id: "services-scope",
    number: "4",
    title: "Scope of Services & Service Agreements",
    paragraphs: [
      "Information published on this website regarding NextAd's digital marketing, SEO, paid advertising, creative content, social media, performance marketing, and lead generation services is provided for general informational purposes only and does not constitute a binding offer.",
      "All paid engagements, including exact deliverables, timelines, reporting frequency, pricing, notice periods, and payment terms, are governed exclusively by a separate written proposal, quotation, Statement of Work (SOW), or service agreement approved by both NextAd and the client.",
      "In the event of a conflict between these Terms & Conditions and a signed written agreement, the terms of the signed written agreement shall prevail with respect to the applicable engagement.",
    ],
  },
  {
    id: "enquiries-consent",
    number: "5",
    title: "Enquiries, Submissions & Communication Consent",
    bullets: [
      "By submitting an enquiry or review request through any website form, you warrant that the contact details and business information provided are accurate, complete, and lawfully submitted.",
      "By checking the Terms & Conditions checkbox, you explicitly consent to NextAd contacting you via phone call, SMS, email, or WhatsApp regarding your enquiry, requested review, or related service discussions.",
      "Submitting an enquiry does not create a client-agency relationship, guarantee acceptance of your project, or impose any payment obligation until a formal written agreement is executed.",
      "NextAd reserves the right to decline any enquiry or project at its sole discretion.",
    ],
  },
  {
    id: "client-obligations",
    number: "6",
    title: "Client Obligations, Access & Approvals",
    paragraphs: [
      "Where an engagement requires execution of marketing campaigns or creative work, the client agrees to:",
    ],
    bullets: [
      "Provide timely access to necessary platforms, ad accounts, analytics, search console, business profiles, hosting, CMS, or CRM systems as reasonably required.",
      "Supply accurate business details, pricing, product specifications, logos, media assets, brand guidelines, and written approvals within requested timelines.",
      "Provide timely feedback on lead quality and campaign outcomes where tracking or optimization depends on offline sales data.",
      "Maintain the security of their own accounts, passwords, and payment methods connected to third-party platforms.",
    ],
  },
  {
    id: "fees-ad-spend",
    number: "7",
    title: "Fees, Billing, Taxes & Third-Party Ad Spend",
    bullets: [
      "All agency service fees, retainers, setup charges, and creative production fees are payable in accordance with the invoices and schedules specified in the approved proposal or agreement.",
      "All fees are exclusive of GST and other applicable statutory taxes under Indian law unless explicitly stated as inclusive.",
      "Third-party advertising budgets (including Google Ads, Meta Ads, YouTube Ads, or similar platforms) are separate from NextAd's management fees and are paid directly by the client to the respective platform unless agreed otherwise in writing.",
      "External software subscriptions, paid plugins, stock licenses, printing, shoots, talent charges, or domain/hosting renewals are payable by the client after prior approval.",
      "NextAd reserves the right to pause work, campaign management, or reporting deliverables if any undisputed invoice remains overdue past its due date.",
      "Delays caused by pending client approvals, assets, or payments do not entitle the client to fee deductions, credits, or timeline penalties against NextAd.",
    ],
  },
  {
    id: "intellectual-property",
    number: "8",
    title: "Intellectual Property & Portfolio Use",
    bullets: [
      "Website Content: All trademarks, logos, text, graphics, visual elements, layouts, designs, blog posts, and source code on this website are the intellectual property of NextAd or its licensors and are protected under applicable copyright and trademark laws.",
      "Client Deliverables: Upon receipt of full and final payment for completed work, ownership or usage rights for final client-specific deliverables (such as finished ad creatives, videos, copy, or campaign assets) transfer to the client as specified in the service agreement.",
      "Pre-Existing & Internal Assets: NextAd retains all rights to its pre-existing tools, templates, SOPs, scripts, tracking setups, bidding frameworks, methodologies, and general know-how.",
      "Portfolio Reference: Unless prohibited in writing by a confidentiality agreement or prior written notice, NextAd may display non-confidential finished work, client name, logo, and anonymized outcome summaries in its portfolio, website, and presentations.",
    ],
  },
  {
    id: "warranties-compliance",
    number: "9",
    title: "Client Warranties & Legal Compliance",
    paragraphs: [
      "The client warrants that all content, images, videos, logos, customer lists, offers, claims, testimonials, and materials provided to NextAd:",
    ],
    bullets: [
      "Are owned by the client or properly licensed for commercial and advertising use without infringing any copyright, trademark, privacy, or third-party right.",
      "Are truthful, accurate, and compliant with applicable laws, advertising standards, and industry-specific regulations (including healthcare, finance, real estate, education, or consumer protection laws).",
      "Do not violate the policies of Google, Meta, or any other advertising or distribution platform.",
    ],
  },
  {
    id: "no-guarantees",
    number: "10",
    title: "Performance Disclaimers & No Guarantees",
    paragraphs: [
      "This website and all services are provided on an \"as is\" and \"as available\" basis without warranties of any kind, whether express or implied, except as expressly stated in a signed written agreement.",
      "NextAd does not guarantee specific search engine rankings, organic traffic levels, impressions, click-through rates, lead volumes, cost-per-lead figures, return on ad spend (ROAS), conversion rates, sales, or revenue.",
      "Marketing outcomes are influenced by external variables beyond NextAd's control, including market demand, competition, seasonality, pricing, product-market fit, website performance, sales follow-up, and platform algorithm updates. Tracking and attribution metrics may also vary between platforms, browsers, and CRMs due to privacy restrictions and consent settings.",
    ],
  },
  {
    id: "third-party-platforms",
    number: "11",
    title: "Third-Party Platforms, Tools & External Links",
    paragraphs: [
      "Digital marketing services rely on third-party platforms such as Google Ads, Google Business Profile, Meta (Facebook and Instagram), YouTube, WhatsApp Business, analytics providers, hosting providers, and payment gateways. Each operates under its own terms, privacy policies, and content guidelines.",
      "NextAd is not responsible or liable for ad disapprovals, account restrictions, suspensions, policy updates, tracking limitations, billing holds, or service outages imposed by any third-party platform.",
      "This website may contain links to third-party websites or map services (such as Google Maps or WhatsApp). Such links are provided for convenience only, and NextAd does not control or endorse their content or practices.",
    ],
  },
  {
    id: "confidentiality-privacy",
    number: "12",
    title: "Confidentiality & Data Handling",
    bullets: [
      "Both parties agree to keep confidential any non-public business, financial, strategic, pricing, credential, or customer information disclosed during discussions or engagements, and to use it solely to evaluate or perform agreed services.",
      "Confidentiality obligations do not apply to information that is publicly available, already lawfully known, independently developed, or required to be disclosed by law or court order.",
      "Personal contact details submitted through website enquiry forms are used to respond to enquiries and maintain internal business records. We do not sell personal enquiry data to third parties.",
      "While reasonable administrative and technical safeguards are used to protect submitted data, no electronic storage or transmission over the internet is guaranteed to be completely secure.",
      "Upon conclusion of any engagement, the client is responsible for promptly revoking NextAd's user or partner access from all client-owned accounts and dashboards.",
    ],
  },
  {
    id: "termination-refunds",
    number: "13",
    title: "Cancellation, Termination & Refunds",
    bullets: [
      "Ongoing retainers or campaigns may be terminated by either party in writing in accordance with the notice period agreed in the applicable service agreement (or 30 days' written notice if no notice period is specified).",
      "Fees paid for completed work, setup, audits, strategy sprints, creative shoots, or active billing cycles already commenced are non-refundable unless expressly stated otherwise in writing.",
      "Upon termination, the client shall settle all undisputed invoices for work performed up to the effective termination date. NextAd will release or hand over finalized, paid deliverables and cease active management of client accounts.",
      "Pausing or cancelling active ad spend directly inside third-party ad accounts remains the client's responsibility after termination.",
    ],
  },
  {
    id: "liability-indemnity",
    number: "14",
    title: "Limitation of Liability & Indemnification",
    paragraphs: [
      "To the fullest extent permitted by applicable law, NextAd, its founder, employees, contractors, and affiliates shall not be liable for any indirect, incidental, special, punitive, or consequential damages — including loss of profits, revenue, data, business interruption, or goodwill — arising out of or relating to your use of this website or any services.",
      "NextAd's total cumulative liability for any claim arising under or relating to a specific engagement shall not exceed the agency service fees actually paid by the client to NextAd for that engagement during the one (1) month immediately preceding the event giving rise to the claim (or the total fixed project fee for one-time engagements).",
      "You agree to indemnify, defend, and hold harmless NextAd and its personnel from and against any claims, liabilities, damages, losses, and legal expenses arising out of your breach of these Terms & Conditions, your misuse of this website, any unlawful or infringing materials supplied by you, or any violation of applicable law or third-party rights.",
    ],
  },
  {
    id: "general-provisions",
    number: "15",
    title: "Force Majeure, Severability & Entire Agreement",
    bullets: [
      "Force Majeure: Neither party shall be liable for delays or failure to perform obligations resulting from events beyond reasonable control, including natural disasters, internet or cloud outages, platform shutdowns, government restrictions, strikes, or power failures.",
      "Severability: If any provision of these Terms & Conditions is found invalid, illegal, or unenforceable by a court of competent jurisdiction, the remaining provisions shall remain in full force and effect.",
      "No Waiver: Failure by NextAd to enforce any right or provision under these Terms & Conditions shall not constitute a waiver of that right or provision.",
      "Assignment: You may not transfer or assign your rights or obligations without NextAd's prior written consent. NextAd may assign its rights to a successor entity in connection with a business reorganization or transfer.",
      "Entire Agreement: Together with any signed proposal or service agreement, these Terms & Conditions represent the entire understanding regarding use of this website and NextAd's services.",
    ],
  },
  {
    id: "changes-law",
    number: "16",
    title: "Changes to Terms & Governing Law",
    paragraphs: [
      "NextAd may modify or update these Terms & Conditions at any time without prior individual notice. Updated terms take effect immediately upon posting on this page with a revised \"Last updated\" date. Your continued use of the website constitutes acceptance of the updated Terms & Conditions.",
      "These Terms & Conditions shall be governed by and construed in accordance with the laws of India. Any dispute, controversy, or claim arising out of or relating to this website, any enquiry, or any service shall be subject to the exclusive jurisdiction of the competent courts located in Indore, Madhya Pradesh, India.",
    ],
  },
];

async function getSiteContactForTerms(): Promise<PublicContactDetails> {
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

export default async function TermsAndConditionsPage() {
  const contact = await getSiteContactForTerms();
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms-and-conditions" },
  ]);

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
            Terms &amp; Conditions
          </span>
        </nav>

        {/* Simple Clean Header */}
        <header className="border-b border-white/10 pb-8">
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-sm text-white/55">
            Last updated: {LAST_UPDATED} &nbsp;•&nbsp; Effective for all users
            of NextAd&apos;s website and services
          </p>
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
                {TERMS_CLAUSES.map((clause) => (
                  <li key={clause.id}>
                    <a
                      href={`#${clause.id}`}
                      className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      <span className="w-5 shrink-0 font-mono text-xs text-[#FF9B00]">
                        {clause.number}.
                      </span>
                      <span className="leading-snug">{clause.title}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact-information"
                    className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <span className="w-5 shrink-0 font-mono text-xs text-[#FF9B00]">
                      17.
                    </span>
                    <span className="leading-snug">Contact Information</span>
                  </a>
                </li>
              </ul>
            </div>
          </aside>

          {/* Clauses */}
          <article className="space-y-8 lg:col-span-8">
            {TERMS_CLAUSES.map((clause) => (
              <section
                key={clause.id}
                id={clause.id}
                className="scroll-mt-28 border-b border-white/10 pb-8"
              >
                <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white sm:text-2xl">
                  <span className="mr-2 font-mono text-base text-[#FF9B00]">
                    {clause.number}.
                  </span>
                  {clause.title}
                </h2>

                {clause.paragraphs && (
                  <div className="mt-4 space-y-3 text-sm leading-7 text-white/75 sm:text-[15px]">
                    {clause.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                )}

                {clause.bullets && (
                  <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-7 text-white/75 sm:text-[15px]">
                    {clause.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Clause 17: Contact Information */}
            <section id="contact-information" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white sm:text-2xl">
                <span className="mr-2 font-mono text-base text-[#FF9B00]">
                  17.
                </span>
                Contact Information
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/75 sm:text-[15px]">
                For questions, notices, or requests concerning these Terms &amp;
                Conditions, please contact:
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
