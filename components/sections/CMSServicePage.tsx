'use client'

import Link from 'next/link'
import { ArrowRight, Check, ChevronRight } from 'lucide-react'
import type { FormEvent } from 'react'
import type { CMSService } from '@/data/cmsService'
import {
  getRelatedPostsForService,
  getRelatedServicesForService,
} from '@/data/seoLinks'

export type ServicePreviewField =
  | 'title'
  | 'eyebrow'
  | 'intro'
  | 'focus'
  | 'metricLabel'
  | 'metricValue'
  | 'sectionTitle'
  | 'sectionDescription'
  | 'sectionPoint'
  | 'processTitle'
  | 'processDescription'
  | 'outcome'
  | 'faqQuestion'
  | 'faqAnswer'

function color(value: string, fallback: string) {
  return /^#[\da-f]{6}$/i.test(value) ? value : fallback
}

export default function CMSServicePage({
  service,
  onTextChange,
}: {
  service: CMSService
  onTextChange?: (field: ServicePreviewField, value: string, index?: number, nestedIndex?: number) => void
}) {
  const accent = color(service.accent, '#48A9FF')
  const secondary = color(service.secondary, '#8FE8FF')
  const background = color(service.background, '#071725')
  const surface = color(service.surface, '#10283A')
  const sections = service.sections.filter((section) => section.title || section.description || section.points.some(Boolean))
  const process = service.process.filter((step) => step.title || step.description)
  const outcomes = service.outcomes.filter(Boolean)
  const faqs = service.faqs.filter((faq) => faq.question || faq.answer)
  const editable = (field: ServicePreviewField, index?: number, nestedIndex?: number) => onTextChange ? {
    contentEditable: true,
    suppressContentEditableWarning: true,
    onInput: (event: FormEvent<HTMLElement>) => onTextChange(field, event.currentTarget.textContent ?? '', index, nestedIndex),
  } : {}

  return (
    <main className="na-admin-service-live-preview relative isolate min-h-screen overflow-hidden pb-24 pt-28 text-white sm:pt-36" style={{ backgroundColor: background }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-80" style={{ background: `radial-gradient(ellipse 75% 55% at 15% 12%, ${accent}24, transparent 70%), radial-gradient(ellipse 60% 50% at 92% 78%, ${secondary}16, transparent 70%)` }} />
      <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-8 lg:px-10">
        <nav aria-label="Breadcrumb" className="mb-9 flex flex-wrap items-center gap-2 text-sm text-white/55">
          <Link href="/" className="hover:text-white">Home</Link><ChevronRight size={14} aria-hidden="true" />
          <Link href="/services" className="hover:text-white">Services</Link><ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" className="text-white/85">{service.title}</span>
        </nav>

        <section className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            {service.eyebrow && <p {...editable('eyebrow')} className="text-xs font-bold uppercase text-white/65" style={{ color: accent }}>{service.eyebrow}</p>}
            <h1 {...editable('title')} className="mt-5 max-w-3xl font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">{service.title}</h1>
            {service.intro && <p {...editable('intro')} className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">{service.intro}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact-us" className="inline-flex items-center gap-2 rounded-lg bg-[#F3292C] px-5 py-3 text-sm font-bold text-white hover:bg-[#d81e23]">Discuss your goals <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link href="#service-content" className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-3 text-sm font-semibold text-white/85 hover:bg-white/10">Explore this service</Link>
            </div>
          </div>
          {(service.focus || service.metricLabel || service.metricValue || process.length > 0) && (
            <div className="relative overflow-hidden rounded-2xl border p-5 sm:p-9" style={{ borderColor: `${accent}35`, backgroundColor: surface }}>
              <p {...editable('metricLabel')} className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>{service.metricLabel || service.category || 'Service focus'}</p>
              {service.metricValue && <h2 {...editable('metricValue')} className="mt-3 font-[family-name:var(--font-playfair)] text-2xl font-bold">{service.metricValue}</h2>}
              {service.focus && <p {...editable('focus')} className="mt-5 text-sm leading-relaxed text-white/65">{service.focus}</p>}
              {!!process.length && <div className="mt-7 grid grid-cols-1 gap-2 sm:grid-cols-3">{process.slice(0, 3).map((step, index) => <div key={`${step.title}-${index}`} className="rounded-lg border border-white/10 p-3"><span className="text-xs font-bold" style={{ color: accent }}>0{index + 1}</span><p className="mt-1 text-xs font-semibold">{step.title}</p></div>)}</div>}
            </div>
          )}
        </section>

        <div id="service-content" className="scroll-mt-24">
          {!!sections.length && <section className="pt-24 sm:pt-32">
            <header className="mb-8 max-w-3xl"><p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>How we help</p><h2 className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-bold sm:text-4xl">A considered approach to {service.title.toLowerCase()}</h2></header>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{sections.map((section, index) => <article key={`${section.title}-${index}`} className="rounded-xl border p-6" style={{ borderColor: `${accent}30`, backgroundColor: surface }}><span className="text-xs font-bold" style={{ color: accent }}>0{index + 1}</span>{section.title && <h3 {...editable('sectionTitle', index)} className="mt-3 font-[family-name:var(--font-playfair)] text-xl font-bold">{section.title}</h3>}{section.description && <p {...editable('sectionDescription', index)} className="mt-3 text-sm leading-relaxed text-white/65">{section.description}</p>}{!!section.points.filter(Boolean).length && <ul className="mt-5 space-y-3 border-t border-white/10 pt-5">{section.points.map((point, pointIndex) => point ? <li key={`${point}-${pointIndex}`} className="flex gap-2.5 text-sm leading-relaxed text-white/80"><Check size={16} className="mt-0.5 shrink-0" style={{ color: accent }} aria-hidden="true" /><span {...editable('sectionPoint', index, pointIndex)}>{point}</span></li> : null)}</ul>}</article>)}</div>
          </section>}

          {!!process.length && <section className="pt-24 sm:pt-32"><header className="mb-8 max-w-3xl"><p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>The process</p><h2 className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-bold sm:text-4xl">Clear steps. Shared progress.</h2></header><div className="grid gap-3 md:grid-cols-3">{process.map((step, index) => <article key={`${step.title}-${index}`} className="rounded-xl border p-5" style={{ borderColor: `${accent}30`, backgroundColor: surface }}><span className="text-xs font-bold" style={{ color: accent }}>STEP 0{index + 1}</span>{step.title && <h3 {...editable('processTitle', index)} className="mt-3 font-semibold">{step.title}</h3>}{step.description && <p {...editable('processDescription', index)} className="mt-2 text-sm leading-relaxed text-white/65">{step.description}</p>}</article>)}</div></section>}

          {!!outcomes.length && <section className="mt-20 grid gap-8 rounded-2xl border p-5 sm:mt-32 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center" style={{ borderColor: `${accent}35`, background: `linear-gradient(135deg, ${surface}, ${background})` }}><h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold sm:text-3xl">Useful outcomes, clearly measured.</h2><ul className="space-y-4">{service.outcomes.map((outcome, index) => outcome ? <li key={`${outcome}-${index}`} className="flex gap-3 text-sm leading-relaxed text-white/80"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ backgroundColor: `${accent}25`, color: accent }}><Check size={14} aria-hidden="true" /></span><span {...editable('outcome', index)}>{outcome}</span></li> : null)}</ul></section>}

          {!!faqs.length && <section className="mx-auto max-w-4xl pt-24 sm:pt-32"><header className="text-center"><p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>Common questions</p><h2 className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-bold sm:text-4xl">Before we get started</h2></header><div className="mt-8 space-y-3">{service.faqs.map((faq, index) => faq.question || faq.answer ? <details key={`${faq.question}-${index}`} className="rounded-xl border px-5 py-4" style={{ borderColor: `${accent}30`, backgroundColor: surface }}><summary {...editable('faqQuestion', index)} className="cursor-pointer font-semibold">{faq.question}</summary>{faq.answer && <p {...editable('faqAnswer', index)} className="pt-3 text-sm leading-relaxed text-white/65">{faq.answer}</p>}</details> : null)}</div><div className="mt-6 text-center"><Link href="/faq" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-white" style={{ color: accent }}>Read all digital marketing FAQs <ArrowRight size={15} aria-hidden="true" /></Link></div></section>}

          <section aria-labelledby="cms-related-services-heading" className="pt-20 sm:pt-24">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="cms-related-services-heading" className="font-[family-name:var(--font-playfair)] text-2xl font-bold sm:text-3xl">Related Services</h2>
              <Link href="/services" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">View all services <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {getRelatedServicesForService(String(service.slug || service.id), 3).map((rel) => (
                <Link key={rel.id} href={rel.href} className="group rounded-xl border p-5 transition-colors hover:border-white/35" style={{ borderColor: `${accent}30`, backgroundColor: surface }}>
                  <h3 className="font-[family-name:var(--font-playfair)] text-lg font-bold text-white group-hover:text-[#FF9B00]">{rel.anchorText}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-white/65">{rel.description}</p>
                </Link>
              ))}
            </div>
          </section>

          <section aria-labelledby="cms-related-articles-heading" className="pt-14 sm:pt-16">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="cms-related-articles-heading" className="font-[family-name:var(--font-playfair)] text-2xl font-bold sm:text-3xl">Related Articles</h2>
              <Link href="/blog" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">Read all articles <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {getRelatedPostsForService(service.slug || service.category, undefined, 2).map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="group rounded-xl border p-5 transition-colors hover:border-white/35" style={{ borderColor: `${accent}25`, backgroundColor: surface }}>
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: accent }}>{post.category}</span>
                  <h3 className="mt-2 font-[family-name:var(--font-playfair)] text-lg font-bold text-white group-hover:text-[#FF9B00]">{post.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-white/65">{post.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}