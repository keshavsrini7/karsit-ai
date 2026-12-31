import { Check, ChevronDown, Copy, Mail, Send } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { brand, contact, type ContactRequest } from '../content'
import { cx } from '../lib/cx'

type RequestWithId = ContactRequest & { id: number }
type Status = 'idle' | 'submitting' | 'success' | 'error'
type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Cta({ request }: { request: RequestWithId | null }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [interest, setInterest] = useState('')
  const [budget, setBudget] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [timeline, setTimeline] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('') // honeypot
  const [status, setStatus] = useState<Status>('idle')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [serverError, setServerError] = useState('')
  const [copied, setCopied] = useState(false)
  const startedAt = useRef<number>(typeof performance !== 'undefined' ? Date.now() : 0)

  // Another section asked for a specific brief. Apply it and reset feedback.
  useEffect(() => {
    if (!request) return
    if (request.interest) setInterest(request.interest)
    if (request.budget) setBudget(request.budget)
    if (request.message !== undefined) setMessage(request.message)
    setStatus('idle')
    setFieldErrors({})
    setWebsiteUrl('')
    setTimeline('')
    setServerError('')
    setCopied(false)
    startedAt.current = Date.now()
  }, [request])

  function compose() {
    const subject = `Project enquiry — ${company.trim() || name.trim() || 'New enquiry'}${interest ? ` · ${interest}` : ''}`
    const lines = [
      'Hi KARSIT AI,',
      '',
      message.trim(),
      '',
      '---',
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
    ]
    if (company.trim()) lines.push(`Company: ${company.trim()}`)
    if (interest) lines.push(`Looking for: ${interest}`)
    if (budget) lines.push(`Budget: ${budget}`)
    const body = `${lines.join('\n')}\n`
    return {
      subject,
      body,
      mailto: `mailto:${brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    }
  }

  function validate(): FieldErrors {
    const next: FieldErrors = {}
    if (name.trim().length < 2) next.name = 'Please enter your name (at least 2 characters).'
    if (!emailPattern.test(email.trim())) next.email = 'Please enter a valid email address.'
    if (message.trim().length < 10) next.message = 'Please describe the challenge in at least 10 characters.'
    return next
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const problems = validate()
    setFieldErrors(problems)
    setServerError('')
    setCopied(false)
    if (Object.keys(problems).length > 0) {
      setStatus('error')
      return
    }

    setStatus('submitting')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          websiteUrl: websiteUrl.trim(),
          interest,
          budget,
          timeline,
          message: message.trim(),
          website,
          formStartedAt: startedAt.current,
        }),
      })
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; field?: keyof FieldErrors }
        | null

      if (!response.ok || !data?.ok) {
        if (data?.field && data.error) {
          setFieldErrors((prev) => ({ ...prev, [data.field as keyof FieldErrors]: data.error }))
        }
        setServerError(
          data?.error || `We could not send your enquiry. Please try again or email ${brand.email} directly.`,
        )
        setStatus('error')
        return
      }

      setStatus('success')
      setName('')
      setEmail('')
      setCompany('')
      setInterest('')
      setBudget('')
      setWebsiteUrl('')
      setTimeline('')
      setMessage('')
      setWebsite('')
      setFieldErrors({})
      startedAt.current = Date.now()
    } catch {
      setServerError(`We could not reach the server. Check your connection or email ${brand.email} directly.`)
      setStatus('error')
    }
  }

  async function copyBrief() {
    const { subject, body } = compose()
    const text = `To: ${brand.email}\nSubject: ${subject}\n\n${body}`
    let ok = false
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        ok = true
      }
    } catch {
      ok = false
    }
    if (!ok) {
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        ok = document.execCommand('copy')
        document.body.removeChild(area)
      } catch {
        ok = false
      }
    }
    setCopied(ok)
    if (!ok) setServerError(`Could not copy automatically. Please email ${brand.email} directly.`)
  }

  function resetForm() {
    setStatus('idle')
    setServerError('')
    setFieldErrors({})
    setCopied(false)
    startedAt.current = Date.now()
  }

  const busy = status === 'submitting'
  const describedBy = (field: keyof FieldErrors, extra?: string) =>
    [fieldErrors[field] ? `contact-${field}-error` : null, extra].filter(Boolean).join(' ') || undefined

  return (
    <section id="contact" className="scroll-mt-24 py-12 sm:py-16">
      <Container>
        <Reveal>
          <div className="depth relative overflow-hidden rounded-[28px] bg-surface-2 px-5 py-10 shadow-glow sm:px-10 sm:py-12 lg:px-14 lg:py-14">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_320px_at_20%_0%,rgb(22_99_199/0.08),transparent)]"
            />

            <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
              {/* Copy */}
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">{contact.eyebrow}</p>
                <h2 className="mt-3 text-balance text-[34px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[42px] lg:text-[46px]">
                  {contact.title}
                </h2>
                <p className="mt-4 max-w-lg text-pretty text-[16px] leading-[1.75] text-muted sm:text-[17px]">
                  {contact.description}
                </p>

                <a
                  href={`mailto:${brand.email}`}
                  className="depth relative mt-6 inline-flex items-center gap-3 rounded-[14px] bg-surface py-2.5 pl-2.5 pr-4 text-[14px] font-medium text-fg transition-colors hover:bg-raised"
                >
                  <span className="grid size-9 place-items-center rounded-[10px] bg-accent/12 text-accent">
                    <Mail className="size-4" />
                  </span>
                  {brand.email}
                </a>

                <div className="mt-8 border-t border-line pt-6">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-faint">What happens next</p>
                  <ol className="mt-4 flex flex-col gap-4">
                    {contact.steps.map((step, i) => (
                      <li key={step.title} className="flex items-start gap-3">
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent/10 text-[11.5px] font-semibold text-accent">
                          {i + 1}
                        </span>
                        <span>
                          <span className="block text-[14.5px] font-medium text-fg">{step.title}</span>
                          <span className="mt-0.5 block text-[13.5px] leading-relaxed text-muted">{step.detail}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <ul className="mt-7 flex flex-col gap-2 border-t border-line pt-5 text-[13.5px] text-muted">
                  {contact.points.map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <Check className="size-3.5 shrink-0 text-accent" strokeWidth={2.4} />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Form */}
              <div className="depth relative rounded-[22px] bg-surface p-5 shadow-glow sm:p-7">
                {status === 'success' ? (
                    <div
                      role="status"
                      aria-live="polite"
                      className="flex min-h-[420px] flex-col items-start justify-center"
                    >
                      <span className="grid size-12 place-items-center rounded-full bg-signal/12 text-signal">
                        <Check className="size-6" strokeWidth={2.4} />
                      </span>
                      <h3 className="mt-5 text-[24px] font-semibold tracking-[-0.02em] text-fg">
                        {contact.form.successTitle}
                      </h3>
                      <p className="mt-3 max-w-md text-[15px] leading-[1.75] text-muted">{contact.form.successBody}</p>
                      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <Button type="button" variant="secondary" onClick={resetForm}>
                          {contact.form.sendAnother}
                        </Button>
                        <a
                          href={`mailto:${brand.email}`}
                          className="inline-flex h-11 items-center justify-center gap-2 rounded-control px-4 text-[14px] font-medium text-accent transition-colors hover:text-fg"
                        >
                          <Mail className="size-4" />
                          {brand.email}
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <form onSubmit={submit} noValidate aria-label="Contact form">
                        <p className="mb-4 text-[12.5px] text-faint">{contact.form.requiredNote}</p>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="contact-name" className="mb-1.5 block text-[13px] font-medium text-fg">
                              {contact.form.name} <span aria-hidden className="text-accent">*</span>
                            </label>
                            <input
                              id="contact-name"
                              name="name"
                              type="text"
                              autoComplete="name"
                              required
                              aria-required="true"
                              aria-invalid={Boolean(fieldErrors.name)}
                              aria-describedby={describedBy('name')}
                              value={name}
                              onChange={(event) => {
                                setName(event.target.value)
                                if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }))
                              }}
                              placeholder="Your full name"
                              className={cx('field h-12 px-4 text-[14px]', fieldErrors.name && 'field-error')}
                            />
                            {fieldErrors.name && (
                              <p id="contact-name-error" className="mt-1.5 text-[12.5px] text-[#b42318]">
                                {fieldErrors.name}
                              </p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="contact-email" className="mb-1.5 block text-[13px] font-medium text-fg">
                              {contact.form.email} <span aria-hidden className="text-accent">*</span>
                            </label>
                            <input
                              id="contact-email"
                              name="email"
                              type="email"
                              autoComplete="email"
                              inputMode="email"
                              required
                              aria-required="true"
                              aria-invalid={Boolean(fieldErrors.email)}
                              aria-describedby={describedBy('email')}
                              value={email}
                              onChange={(event) => {
                                setEmail(event.target.value)
                                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }))
                              }}
                              placeholder="you@company.com"
                              className={cx('field h-12 px-4 text-[14px]', fieldErrors.email && 'field-error')}
                            />
                            {fieldErrors.email && (
                              <p id="contact-email-error" className="mt-1.5 text-[12.5px] text-[#b42318]">
                                {fieldErrors.email}
                              </p>
                            )}
                          </div>

                          <div className="sm:col-span-2">
                            <label
                              htmlFor="contact-company"
                              className="mb-1.5 flex items-center justify-between text-[13px] font-medium text-fg"
                            >
                              {contact.form.company}
                              <span className="font-normal text-faint">{contact.form.companyOptional}</span>
                            </label>
                            <input
                              id="contact-company"
                              name="company"
                              type="text"
                              autoComplete="organization"
                              value={company}
                              onChange={(event) => setCompany(event.target.value)}
                              placeholder="Your startup or company"
                              className="field h-12 px-4 text-[14px]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="contact-website-url"
                              className="mb-1.5 flex items-center justify-between text-[13px] font-medium text-fg"
                            >
                              {contact.form.website}
                              <span className="font-normal text-faint">{contact.form.websiteOptional}</span>
                            </label>
                            <input
                              id="contact-website-url"
                              name="websiteUrl"
                              type="text"
                              inputMode="url"
                              value={websiteUrl}
                              onChange={(event) => setWebsiteUrl(event.target.value)}
                              placeholder="https://yourcompany.com"
                              className="field h-12 px-4 text-[14px]"
                            />
                          </div>

                          <div>
                            <label htmlFor="contact-timeline" className="mb-1.5 block text-[13px] font-medium text-fg">
                              {contact.form.timeline}
                            </label>
                            <div className="relative">
                              <select
                                id="contact-timeline"
                                name="timeline"
                                value={timeline}
                                onChange={(event) => setTimeline(event.target.value)}
                                className={cx(
                                  'field h-12 appearance-none pl-4 pr-10 text-[14px]',
                                  timeline ? 'text-fg' : 'text-faint',
                                )}
                              >
                                <option value="" disabled>
                                  {contact.form.timelinePlaceholder}
                                </option>
                                {contact.timelines.map((item) => (
                                  <option key={item} value={item}>
                                    {item}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="contact-interest" className="mb-1.5 block text-[13px] font-medium text-fg">
                              {contact.form.interest}
                            </label>
                            <div className="relative">
                              <select
                                id="contact-interest"
                                name="interest"
                                value={interest}
                                onChange={(event) => setInterest(event.target.value)}
                                className={cx(
                                  'field h-12 appearance-none pl-4 pr-10 text-[14px]',
                                  interest ? 'text-fg' : 'text-faint',
                                )}
                              >
                                <option value="" disabled>
                                  {contact.form.interestPlaceholder}
                                </option>
                                {contact.interests.map((item) => (
                                  <option key={item} value={item}>
                                    {item}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="contact-budget"
                              className="mb-1.5 flex items-center justify-between text-[13px] font-medium text-fg"
                            >
                              {contact.form.budget}
                              <span className="font-normal text-faint">{contact.form.budgetOptional}</span>
                            </label>
                            <div className="relative">
                              <select
                                id="contact-budget"
                                name="budget"
                                value={budget}
                                onChange={(event) => setBudget(event.target.value)}
                                className={cx(
                                  'field h-12 appearance-none pl-4 pr-10 text-[14px]',
                                  budget ? 'text-fg' : 'text-faint',
                                )}
                              >
                                <option value="" disabled>
                                  {contact.form.budgetPlaceholder}
                                </option>
                                {contact.budgets.map((item) => (
                                  <option key={item} value={item}>
                                    {item}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
                            </div>
                          </div>

                          <div className="sm:col-span-2">
                            <label htmlFor="contact-message" className="mb-1.5 block text-[13px] font-medium text-fg">
                              {contact.form.message} <span aria-hidden className="text-accent">*</span>
                            </label>
                            <textarea
                              id="contact-message"
                              name="message"
                              required
                              aria-required="true"
                              aria-invalid={Boolean(fieldErrors.message)}
                              aria-describedby={describedBy('message')}
                              value={message}
                              onChange={(event) => {
                                setMessage(event.target.value)
                                if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: undefined }))
                              }}
                              placeholder={contact.form.messagePlaceholder}
                              rows={6}
                              className={cx(
                                'field min-h-[132px] resize-y p-4 text-[14px] leading-relaxed',
                                fieldErrors.message && 'field-error',
                              )}
                            />
                            {fieldErrors.message && (
                              <p id="contact-message-error" className="mt-1.5 text-[12.5px] text-[#b42318]">
                                {fieldErrors.message}
                              </p>
                            )}
                          </div>

                          {/* Honeypot spam trap: hidden from people and assistive tech */}
                          <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                            <label htmlFor="contact-website">Website</label>
                            <input
                              id="contact-website"
                              name="website"
                              type="text"
                              tabIndex={-1}
                              autoComplete="off"
                              value={website}
                              onChange={(event) => setWebsite(event.target.value)}
                            />
                          </div>
                        </div>

                        {serverError && (
                          <div role="alert" className="mt-4 rounded-[12px] border border-[#f1b5ae] bg-[#fff4f2] p-4">
                            <p className="text-[13.5px] leading-relaxed text-[#8a1c13]">{serverError}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <a
                                href={compose().mailto}
                                className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[#e3b3ad] bg-white px-3 text-[12.5px] font-medium text-[#8a1c13] transition-colors hover:bg-[#fff9f8]"
                              >
                                <Mail className="size-3.5" />
                                {contact.form.emailFallback}
                              </a>
                              <button
                                type="button"
                                onClick={copyBrief}
                                className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[#e3b3ad] bg-white px-3 text-[12.5px] font-medium text-[#8a1c13] transition-colors hover:bg-[#fff9f8]"
                              >
                                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                                {copied ? contact.form.copied : contact.form.copy}
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                          <Button
                            type="submit"
                            size="lg"
                            disabled={busy}
                            aria-busy={busy}
                            className="w-full sm:w-auto sm:min-w-[220px]"
                          >
                            {busy ? contact.form.submitting : contact.form.submit}
                            {busy ? (
                              <span
                                aria-hidden
                                className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                              />
                            ) : (
                              <Send />
                            )}
                          </Button>
                          <p className="text-[12.5px] leading-relaxed text-muted">{contact.form.helper}</p>
                        </div>

                        <p className="mt-4 text-[12.5px] leading-relaxed text-faint">
                          {contact.form.privacyPrefix}{' '}
                          <a
                            href={contact.form.privacyHref}
                            className="font-medium text-accent underline-offset-2 transition-colors hover:text-fg hover:underline"
                          >
                            {contact.form.privacyLink}
                          </a>
                        </p>
                      </form>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
