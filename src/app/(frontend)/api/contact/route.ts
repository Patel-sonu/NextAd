import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import { type ContactInquiryExtraField } from '@/data/contactForm'
import { getContactFormSettings } from '@/src/lib/inquiries'

export const dynamic = 'force-dynamic'

const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX_REQUESTS = 5
const rateLimitMap = new Map<string, number[]>()

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now()
  if (rateLimitMap.size > 1000) {
    for (const [key, timestamps] of rateLimitMap.entries()) {
      const fresh = timestamps.filter((t) => now - t < RATE_WINDOW_MS)
      if (fresh.length === 0) rateLimitMap.delete(key)
      else rateLimitMap.set(key, fresh)
    }
  }

  const recent = (rateLimitMap.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS)
  if (recent.length >= RATE_MAX_REQUESTS) {
    const oldest = recent[0] ?? now
    const retryAfterSeconds = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000))
    return { allowed: false, retryAfterSeconds }
  }

  recent.push(now)
  rateLimitMap.set(ip, recent)
  return { allowed: true, retryAfterSeconds: 0 }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request)
    const rate = checkRateLimit(clientIp)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again in a few minutes.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rate.retryAfterSeconds) },
        },
      )
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Invalid submission payload.' },
        { status: 400 },
      )
    }

    // Honeypot spam trap: bots filling the hidden `website` field receive a silent no-op success.
    const honeypot = typeof body.website === 'string' ? body.website.trim() : ''
    if (honeypot.length > 0) {
      return NextResponse.json(
        {
          success: true,
          message: 'Strategy call request received!',
        },
        { status: 200 },
      )
    }

    const formVariant =
      body.formVariant === 'compact' ? 'compact' : 'full'
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const company = typeof body.company === 'string' ? body.company.trim() : ''
    const service = typeof body.service === 'string' ? body.service.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    const acceptedTerms =
      body.acceptedTerms === true ||
      body.acceptedTerms === 'true' ||
      body.acceptedTerms === 'on'

    if (!acceptedTerms) {
      return NextResponse.json(
        { error: 'Please accept the Terms & Conditions to submit your request.' },
        { status: 400 },
      )
    }

    if (!name || !message || (formVariant === 'compact' ? !phone : !email)) {
      return NextResponse.json(
        {
          error:
            formVariant === 'compact'
              ? 'Name, phone, and message are required.'
              : 'Name, email, and message are required.',
        },
        { status: 400 },
      )
    }

    if (
      (email && !EMAIL_REGEX.test(email)) ||
      name.length > 120 ||
      email.length > 160 ||
      phone.length > 40 ||
      company.length > 160 ||
      service.length > 160 ||
      message.length > 4000
    ) {
      return NextResponse.json(
        { error: 'Please provide valid contact details and message.' },
        { status: 400 },
      )
    }

    const formSettings = await getContactFormSettings()
    const extraFields: ContactInquiryExtraField[] = []

    if (formVariant === 'full') {
      for (const field of formSettings.customFields) {
        if (!field.active) continue
        const rawVal = body[field.name]
        const val = typeof rawVal === 'string' ? rawVal.trim() : ''
        if (field.required && !val) {
          return NextResponse.json(
            { error: `${field.label} is required.` },
            { status: 400 },
          )
        }
        if (val) {
          extraFields.push({
            name: field.name,
            label: field.label,
            value: val,
          })
        }
      }
    }

    const payload = await getPayload({ config })
    await payload.create({
      collection: 'contact-inquiries',
      data: {
        name,
        email,
        phone,
        company,
        service,
        message,
        extraFields,
        status: 'new',
        notes: '',
      },
      overrideAccess: true,
    })

    return NextResponse.json(
      {
        success: true,
        message:
          'Thank you! Your request has been received. Our team will reach out within 4 business hours.',
      },
      { status: 201 },
    )
  } catch {
    return NextResponse.json(
      { error: 'Could not submit your request. Please try again.' },
      { status: 500 },
    )
  }
}
