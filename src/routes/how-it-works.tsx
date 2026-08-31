import { createFileRoute, Link } from '@tanstack/react-router'
import { MousePointer, Search, Zap, Phone } from 'lucide-react'

export const Route = createFileRoute('/how-it-works')({
  component: HowItWorks,
})

function HowItWorks() {
  const steps = [
    {
      icon: <MousePointer className="h-8 w-8 text-emerald-600" />,
      title: 'Choose your loan',
      desc: 'Tell us whether you want to refinance or get a new mortgage. We then match you with the best low-doc rate from our lender panel.',
    },
    {
      icon: <Search className="h-8 w-8 text-emerald-600" />,
      title: 'We review your application',
      desc: 'Our brokers review your situation before lodgement. We only process applications when you are 99% guaranteed of approval.',
    },
    {
      icon: <Zap className="h-8 w-8 text-emerald-600" />,
      title: 'We process quickly',
      desc: 'Qualified applications move fast. Our streamlined low-doc approach is designed for the fastest turnaround possible.',
    },
  ]

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">How it works</p>
        <h1 className="display-title mb-3 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Your loan journey simplified.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          Three simple steps to unlock your lending potential. Built for
          self-employed Australians who are tired of bank paperwork.
        </p>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {steps.map((step, index) => (
          <article
            key={step.title}
            className="island-shell feature-card rise-in rounded-2xl p-5"
            style={{ animationDelay: `${index * 90 + 80}ms` }}
          >
            <div className="mb-3">{step.icon}</div>
            <h2 className="mb-2 text-lg font-semibold text-[var(--sea-ink)]">
              {index + 1}. {step.title}
            </h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{step.desc}</p>
          </article>
        ))}
      </section>

      <section className="island-shell mt-8 rounded-2xl p-6 sm:p-10 text-center">
        <h2 className="mb-3 text-2xl font-bold text-[var(--sea-ink)]">
          Ready to get started?
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-[var(--sea-ink-soft)]">
          Speak with one of our brokers and find out how much you could save with
          a low-doc or no-doc loan.
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-emerald-700"
        >
          <Phone className="h-4 w-4" />
          Request a callback
        </Link>
      </section>
    </main>
  )
}
