export interface PrivacyPolicySection {
  id: string
  title: string
  paragraphs: string[]
  bullets: string[]
}

export interface PrivacyPolicyData {
  lastUpdated: string
  intro: string
  sections: PrivacyPolicySection[]
}

export const defaultPrivacyPolicy: PrivacyPolicyData = {
  lastUpdated: 'December 23, 2026',
  intro:
    'This Privacy Policy explains how NextAd collects, uses, stores, and protects personal and business information when you visit our website, submit an enquiry form, or communicate with us via email, phone, or WhatsApp.',
  sections: [
    {
      id: 'information-we-collect',
      title: 'Information We Collect',
      paragraphs: [
        'We may collect information you voluntarily provide to us as well as limited technical information needed to operate and secure the website:',
      ],
      bullets: [
        'Contact details submitted via enquiry forms, such as your name, email address, phone number, company or website name, selected service, and message.',
        'Any additional optional details entered in custom form fields or shared during phone, email, or WhatsApp conversations.',
        'Basic technical and usage data such as IP address (used for spam/rate-limit protection), browser type, device type, referring pages, and approximate location.',
      ],
    },
    {
      id: 'how-we-use-information',
      title: 'How We Use Your Information',
      paragraphs: ['We use collected information strictly for legitimate business purposes:'],
      bullets: [
        'To respond to your enquiry, prepare an initial review, and discuss requested digital marketing services.',
        'To communicate with you via phone, email, or WhatsApp regarding your request or ongoing project.',
        'To prevent spam, abuse, and unauthorized submissions (including honeypot checks and request rate limiting).',
        'To maintain internal records, fulfill contractual obligations, comply with applicable laws, and improve our website experience.',
      ],
    },
    {
      id: 'cookies-analytics',
      title: 'Cookies, Analytics & Third-Party Tools',
      paragraphs: [
        'Our website may use essential cookies or storage required for site functionality and admin authentication. We may also use third-party services such as embedded Google Maps, fonts, analytics, or advertising measurement tags.',
        'Third-party platforms (such as Google, Meta, or WhatsApp) operate under their own privacy policies and may collect information in accordance with their terms when you interact with embedded content or external links.',
      ],
      bullets: [],
    },
    {
      id: 'data-sharing',
      title: 'Sharing & Disclosure of Information',
      paragraphs: [
        'We do not sell, rent, or trade your personal enquiry information to third-party lead brokers or advertisers. We may share information only in limited situations:',
      ],
      bullets: [
        'With trusted service providers (such as cloud hosting, database, storage, or communication tools) strictly to operate our website and handle enquiries.',
        'With authorized team members or contractors bound by confidentiality obligations who assist in delivering your requested work.',
        'When required to comply with applicable law, court order, legal process, or government request, or to protect NextAd’s legal rights and security.',
      ],
    },
    {
      id: 'data-retention-security',
      title: 'Data Retention & Security',
      paragraphs: [
        'We retain enquiry and business communication records only as long as reasonably necessary to respond to your request, manage client relationships, satisfy legal or accounting requirements, or resolve disputes.',
        'We apply reasonable administrative and technical safeguards (including authenticated admin access and encrypted transport where supported) to protect stored data. However, no method of online transmission or electronic storage is completely risk-free.',
      ],
      bullets: [],
    },
    {
      id: 'your-rights',
      title: 'Your Privacy Choices & Rights',
      paragraphs: [
        'Subject to applicable law (including India’s Digital Personal Data Protection Act, 2023, where applicable), you may contact us to:',
      ],
      bullets: [
        'Request access to the personal contact information we hold about you from website enquiries.',
        'Request correction or updating of inaccurate or incomplete details.',
        'Request deletion of your enquiry information, except where retention is legally required.',
        'Withdraw consent for future non-essential follow-up communications.',
      ],
    },
    {
      id: 'childrens-privacy',
      title: 'Children’s Privacy',
      paragraphs: [
        'Our website and services are intended for businesses and individuals aged 18 and above. We do not knowingly collect personal information from children.',
      ],
      bullets: [],
    },
    {
      id: 'external-links',
      title: 'External Links',
      paragraphs: [
        'This website may include links to external websites such as Google Maps, WhatsApp, LinkedIn, Instagram, or Facebook. We are not responsible for the privacy practices or content of third-party websites.',
      ],
      bullets: [],
    },
    {
      id: 'policy-updates',
      title: 'Updates to This Policy',
      paragraphs: [
        'We may update this Privacy Policy from time to time to reflect operational, technical, or legal changes. Any revisions will be posted on this page with an updated “Last updated” date.',
      ],
      bullets: [],
    },
  ],
}

export function parsePrivacyPolicy(
  raw?: Record<string, unknown> | null,
): PrivacyPolicyData {
  if (!raw || typeof raw !== 'object') return defaultPrivacyPolicy

  const lastUpdated =
    typeof raw.lastUpdated === 'string' && raw.lastUpdated.trim()
      ? raw.lastUpdated.trim()
      : defaultPrivacyPolicy.lastUpdated

  const intro =
    typeof raw.intro === 'string' && raw.intro.trim()
      ? raw.intro.trim()
      : defaultPrivacyPolicy.intro

  const sections: PrivacyPolicySection[] = Array.isArray(raw.sections)
    ? raw.sections
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null
          const row = item as Record<string, unknown>
          const title = typeof row.title === 'string' ? row.title.trim() : ''
          if (!title) return null
          const id =
            typeof row.id === 'string' && row.id.trim()
              ? row.id.trim()
              : title
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/(^-|-$)/g, '') || `section-${idx + 1}`
          const paragraphs = Array.isArray(row.paragraphs)
            ? row.paragraphs
                .filter((p): p is string => typeof p === 'string')
                .map((p) => p.trim())
                .filter(Boolean)
            : []
          const bullets = Array.isArray(row.bullets)
            ? row.bullets
                .filter((b): b is string => typeof b === 'string')
                .map((b) => b.trim())
                .filter(Boolean)
            : []
          return { id, title, paragraphs, bullets }
        })
        .filter((s): s is PrivacyPolicySection => Boolean(s))
    : defaultPrivacyPolicy.sections

  return {
    lastUpdated,
    intro,
    sections: sections.length > 0 ? sections : defaultPrivacyPolicy.sections,
  }
}
