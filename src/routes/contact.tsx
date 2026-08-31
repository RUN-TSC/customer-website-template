import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { submitLeadFn } from '#/server/leads'
import { CheckCircle, Phone, Mail, MapPin } from 'lucide-react'
import {
  businessName,
  businessPhone,
  businessEmail,
  businessAddress,
  principalName,
  creditRepNumber,
  aclNumber,
  aggregatorName,
} from '#/config/brand'

const contactSearchSchema = z.object({
  service: z.string().optional(),
  message: z.string().optional(),
})

export const Route = createFileRoute('/contact')({
  validateSearch: (search) => contactSearchSchema.parse(search),
  component: Contact,
})

function Contact() {
  const search = Route.useSearch()
  const submitLead = useServerFn(submitLeadFn)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [selectedService, setSelectedService] = useState(search.service || '')
  const [messageText, setMessageText] = useState(search.message || '')

  useEffect(() => {
    if (search.service) setSelectedService(search.service)
    if (search.message) setMessageText(search.message)
  }, [search.service, search.message])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    setStatus('submitting')
    setErrorMessage(null)

    const result = await submitLead({
      data: {
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        phone: formData.get('phone') as string,
        service: formData.get('service') as string,
        message: formData.get('message') as string,
      },
    })

    if (result.success) {
      setStatus('success')
    } else {
      setStatus('error')
      setErrorMessage('Something went wrong. Please try again.')
    }
  }

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">Get in touch</p>
        <h1 className="display-title mb-3 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Talk to a broker today.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          Tell us a little about your situation and we will call you back to
          discuss your options.
        </p>
        <a
          href={`tel:${businessPhone.replace(/\s/g, '')}`}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-emerald-700"
        >
          <Phone className="h-4 w-4" />
          Talk to {businessName} now
        </a>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <section className="island-shell rounded-2xl p-6 lg:col-span-2">
          {status === 'success' ? (
            <div className="text-center py-12">
              <CheckCircle className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="mt-4 text-2xl font-bold text-[var(--sea-ink)]">
                Thanks for reaching out.
              </h2>
              <p className="mt-2 text-[var(--sea-ink-soft)]">
                A broker will be in touch within 24 business hours.
              </p>
              <Link
                to="/"
                className="mt-6 inline-block rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-emerald-700"
              >
                Back to home
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="name" className="text-sm font-semibold text-[var(--sea-ink)]">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="email" className="text-sm font-semibold text-[var(--sea-ink)]">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="phone" className="text-sm font-semibold text-[var(--sea-ink)]">
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="service" className="text-sm font-semibold text-[var(--sea-ink)]">
                    Service
                  </label>
                  <select
                    id="service"
                    name="service"
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    <option value="">Select a service</option>
                    <option value="low-doc">Low-Doc Home Loan</option>
                    <option value="refinancing">Refinancing & Sharp Rates</option>
                    <option value="payg">Standard & PAYG Home Loan</option>
                    <option value="construction">Construction & Building Finance</option>
                    <option value="debt_consolidation">Debt Consolidation</option>
                    <option value="investment">Investment Loan</option>
                    <option value="commercial">Commercial Property Loan</option>
                    <option value="first-home">First Home Buyer</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="message" className="text-sm font-semibold text-[var(--sea-ink)]">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950 font-mono text-xs"
                />
              </div>

              {errorMessage && (
                <p className="text-sm text-red-500">{errorMessage}</p>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {status === 'submitting' ? 'Sending...' : 'Request a callback'}
              </button>
            </form>
          )}
        </section>

        <aside className="space-y-4">
          <div className="island-shell rounded-2xl p-5">
            <h2 className="mb-4 text-lg font-semibold text-[var(--sea-ink)]">
              Contact details
            </h2>
            <ul className="space-y-3 text-sm text-[var(--sea-ink-soft)]">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                <div className="flex items-center gap-1.5">
                  <a href={`tel:${businessPhone.replace(/\s/g, '')}`} className="hover:text-emerald-600">
                    {businessPhone}
                  </a>
                  <span className="text-xs text-[var(--sea-ink-soft)] opacity-85">(Call / Text)</span>
                </div>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-600" />
                <a href={`mailto:${businessEmail}`} className="hover:text-emerald-600">{businessEmail}</a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
                <span>{businessAddress}</span>
              </li>
            </ul>
          </div>

          <div className="island-shell rounded-2xl p-5">
            <h2 className="mb-2 text-lg font-semibold text-[var(--sea-ink)]">
              Office hours
            </h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
              Monday - Friday: 9:00am - 6:00pm
              <br />
              Saturday: 10:00am - 2:00pm
            </p>
          </div>

          <div className="island-shell rounded-2xl p-5">
            <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">
              Licensing disclosure
            </h2>
            <p className="m-0 text-xs text-[var(--sea-ink-soft)] leading-relaxed">
              {businessName} is a trading name. Credit services are provided by {principalName} (Credit Representative #{creditRepNumber}), an authorized Credit Representative of {aggregatorName} (ACL #{aclNumber}).
            </p>
          </div>
        </aside>
      </div>
    </main>
  )
}
