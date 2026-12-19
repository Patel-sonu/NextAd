import { normalizeLegacyImagePath } from './cmsBlog'

export interface OwnerHighlight {
  label: string
  value: string
}

export interface OwnerExperience {
  period: string
  role: string
  org: string
  summary: string
}

export interface OwnerProject {
  category: string
  title: string
  metric: string
  summary: string
}

export interface OwnerProfileData {
  eyebrow: string
  headingPrefix: string
  headingHighlight: string
  name: string
  role: string
  company: string
  location: string
  phone?: string
  whatsappNumber?: string
  email?: string
  experienceYears: string
  photo: string
  quote: string
  bio: string
  highlights: OwnerHighlight[]
  skills: string[]
  experiences: OwnerExperience[]
  projects: OwnerProject[]
}

export const defaultOwnerProfile: OwnerProfileData = {
  eyebrow: 'Meet the Founder',
  headingPrefix: 'Built on Strategy,',
  headingHighlight: 'Driven by Accountability.',
  name: 'Aarav Sharma',
  role: 'Founder & Growth Strategist',
  company: 'NextAd Digital',
  location: 'Indore, Madhya Pradesh',
  experienceYears: '6+ Years',
  photo: '/images/founder-portrait.webp',
  quote:
    'Good marketing never hides behind vanity metrics. Every rupee should have a clear job and a measurable outcome.',
  bio: 'Started NextAd with a simple conviction: local and growing businesses deserve agency-grade performance strategy without confusing jargon. Over the past 6+ years, he has led paid acquisition, SEO, and conversion-focused creative systems across 50+ growth campaigns.',
  highlights: [
    { label: 'Experience', value: '6+ Years' },
    { label: 'Campaigns Led', value: '50+ Brands' },
    { label: 'Core Focus', value: 'Leads & ROI' },
  ],
  skills: [
    'Performance Marketing',
    'Google & Meta Ads',
    'SEO & Local Search',
    'Conversion Funnels',
    'Creative Direction',
  ],
  experiences: [
    {
      period: '2023 — Present',
      role: 'Founder & Lead Growth Strategist',
      org: 'NextAd Digital, Indore',
      summary:
        'Leading end-to-end growth systems, performance media, and creative strategy for regional and national brands.',
    },
    {
      period: '2021 — 2023',
      role: 'Performance Marketing Lead',
      org: 'Growth & D2C Campaigns',
      summary:
        'Scaled multi-channel Google and Meta ad funnels while cutting cost-per-qualified-lead across service and retail accounts.',
    },
    {
      period: '2019 — 2021',
      role: 'SEO & Paid Search Specialist',
      org: 'Regional Search & Lead Systems',
      summary:
        'Built technical SEO foundations, Google Business Profile rankings, and high-intent search campaigns from the ground up.',
    },
  ],
  projects: [
    {
      category: 'Healthcare • Lead Generation',
      title: 'Multi-Clinic Inquiry Engine',
      metric: '3.4x Qualified Calls',
      summary:
        'Rebuilt local SEO, Google Ads search structure, and WhatsApp routing to turn local searches into booked patient consultations.',
    },
    {
      category: 'Real Estate • Paid Media',
      title: 'High-Intent Project Launch Funnel',
      metric: '42% Lower CPL',
      summary:
        'Paired hook-driven video reels with segmented Meta lead qualification and dedicated landing pages.',
    },
    {
      category: 'Retail & D2C • Full Funnel',
      title: 'Creative Testing & Scale System',
      metric: 'Consistent Monthly ROAS',
      summary:
        'Structured weekly creative sprints and retargeting flows to move beyond random post boosting into predictable sales.',
    },
  ],
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback
  const filtered = value.filter((item): item is string => typeof item === 'string')
  return filtered.length ? filtered : fallback
}

export function parseOwnerProfile(
  value: Record<string, unknown> | null | undefined,
): OwnerProfileData {
  if (!value) return defaultOwnerProfile

  const highlights: OwnerHighlight[] = Array.isArray(value.highlights)
    ? value.highlights.map((item) => {
        const row =
          typeof item === 'object' && item !== null
            ? (item as Record<string, unknown>)
            : {}
        return { label: asString(row.label), value: asString(row.value) }
      })
    : defaultOwnerProfile.highlights

  const experiences: OwnerExperience[] = Array.isArray(value.experiences)
    ? value.experiences.map((item) => {
        const row =
          typeof item === 'object' && item !== null
            ? (item as Record<string, unknown>)
            : {}
        return {
          period: asString(row.period),
          role: asString(row.role),
          org: asString(row.org),
          summary: asString(row.summary),
        }
      })
    : defaultOwnerProfile.experiences

  const projects: OwnerProject[] = Array.isArray(value.projects)
    ? value.projects.map((item) => {
        const row =
          typeof item === 'object' && item !== null
            ? (item as Record<string, unknown>)
            : {}
        return {
          category: asString(row.category),
          title: asString(row.title),
          metric: asString(row.metric),
          summary: asString(row.summary),
        }
      })
    : defaultOwnerProfile.projects

  return {
    eyebrow: asString(value.eyebrow) || defaultOwnerProfile.eyebrow,
    headingPrefix:
      asString(value.headingPrefix) || defaultOwnerProfile.headingPrefix,
    headingHighlight:
      asString(value.headingHighlight) || defaultOwnerProfile.headingHighlight,
    name: asString(value.name) || defaultOwnerProfile.name,
    role: asString(value.role) || defaultOwnerProfile.role,
    company: asString(value.company) || defaultOwnerProfile.company,
    location: asString(value.location) || defaultOwnerProfile.location,
    phone: asString(value.phone).trim(),
    whatsappNumber: asString(value.whatsappNumber).replace(/\D/g, ''),
    email: asString(value.email).trim(),
    experienceYears:
      asString(value.experienceYears) || defaultOwnerProfile.experienceYears,
    photo:
      normalizeLegacyImagePath(asString(value.photo)) ||
      defaultOwnerProfile.photo,
    quote: asString(value.quote) || defaultOwnerProfile.quote,
    bio: asString(value.bio) || defaultOwnerProfile.bio,
    highlights: highlights.length ? highlights : defaultOwnerProfile.highlights,
    skills: asStringArray(value.skills, defaultOwnerProfile.skills),
    experiences: experiences.length
      ? experiences
      : defaultOwnerProfile.experiences,
    projects: projects.length ? projects : defaultOwnerProfile.projects,
  }
}
