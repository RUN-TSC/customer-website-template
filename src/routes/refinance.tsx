import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { RefreshCw, ArrowRight, DollarSign, Clock, Percent, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { RefinanceQuestionnaireModal } from '../components/RefinanceQuestionnaireModal'
import { businessName } from '#/config/brand'

export const Route = createFileRoute('/refinance')({
  component: RefinancePage,
})

function RefinancePage() {
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false)

  return (
    <main className="page-wrap px-4 py-12">
      {/* Hero Section */}
      <section className="island-shell rounded-3xl p-6 sm:p-10 border border-[var(--line)] bg-gradient-to-br from-emerald-900/10 via-transparent to-transparent">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <RefreshCw className="h-3.5 w-3.5" />
            Fast-Track Refinancing
          </span>
          <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-xs font-semibold text-[var(--sea-ink-soft)]">
            Market-Leading Rates
          </span>
        </div>
        <h1 className="display-title mb-4 text-3xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Slash Your Repayments &amp; Unlock Equity.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-relaxed text-[var(--sea-ink-soft)] sm:text-lg">
          Trapped on an uncompetitive legacy rate? We help homeowners, self-employed borrowers, and property investors refinance quickly. Compare 30+ lenders, lower your monthly repayments, or release equity without unnecessary bank hurdles.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setIsQuestionnaireOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 active:scale-95 cursor-pointer border-0"
          >
            <span>Get Your Free Email Quote</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="text-xs text-[var(--sea-ink-soft)] font-medium">
            ⚡ 48-Hour Assessment • Soft Credit Check
          </span>
        </div>
      </section>

      {/* Highlights Grid */}
      <section className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: <Percent className="h-6 w-6 text-emerald-600" />,
            title: 'Market-Leading Rates',
            desc: 'Access sharp Big 4 bank-beating rates across 30+ lenders for qualifying borrowers.',
          },
          {
            icon: <DollarSign className="h-6 w-6 text-emerald-600" />,
            title: 'Cash-Out Equity',
            desc: 'Release funds for home improvements, business expansion, or investment opportunities.',
          },
          {
            icon: <Clock className="h-6 w-6 text-emerald-600" />,
            title: 'Fast 48-Hour Review',
            desc: 'Streamlined application processing to get your refinance approved rapidly.',
          },
          {
            icon: <ShieldCheck className="h-6 w-6 text-emerald-600" />,
            title: 'No Paperwork Traps',
            desc: 'Low-doc & streamlined refinance options available if your financials are non-standard.',
          },
        ].map((item) => (
          <div key={item.title} className="island-shell rounded-2xl p-5 border border-[var(--line)]">
            <div className="mb-3 rounded-xl bg-emerald-600/10 w-10 h-10 flex items-center justify-center">
              {item.icon}
            </div>
            <h3 className="text-base font-bold text-[var(--sea-ink)] mb-1.5">{item.title}</h3>
            <p className="text-xs text-[var(--sea-ink-soft)] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Deep-Dive Content */}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="island-shell rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[var(--sea-ink)] mb-4">
            Why Refinance With {businessName}?
          </h2>
          <ul className="space-y-3.5 text-sm text-[var(--sea-ink-soft)]">
            {[
              'Escape uncompetitive legacy rates & mortgage prisoner traps',
              'Consolidate high-interest debts into one simple monthly payment',
              'Alt-Doc refinance available for self-employed without full tax returns',
              'Negotiate lower interest rates across our 30+ lender panel',
              'Flexible loan terms: principal & interest or interest-only options',
              'No hidden upfront broker fees for standard applications',
            ].map((text) => (
              <li key={text} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
                <span className="leading-snug">{text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="island-shell rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-[var(--sea-ink)] mb-3">
              How Much Could You Save?
            </h2>
            <p className="text-sm text-[var(--sea-ink-soft)] leading-relaxed mb-4">
              Even a 0.50% reduction on a $500,000 home loan can save you thousands of dollars each year in interest payments. Our team conducts a complete scenario assessment to find your optimal refinancing structure.
            </p>
            <div className="rounded-xl bg-emerald-600/10 p-4 border border-emerald-600/20">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                💡 Example Savings Impact:
              </div>
              <div className="text-sm text-[var(--sea-ink)] mt-1">
                Refinancing a $600,000 loan to a sharper competitive rate can save <strong>$250–$400+/month</strong> in repayments.
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--line)]">
            <p className="text-xs text-[var(--sea-ink-soft)]">
              *Rates are subject to lending criteria, LVR, and lender terms.
            </p>
          </div>
        </section>
      </div>

      {/* Prominent Call to Action Banner */}
      <section className="island-shell mt-8 rounded-3xl p-6 sm:p-10 text-center border border-emerald-500/30 bg-gradient-to-r from-emerald-950/20 via-emerald-900/10 to-transparent">
        <h2 className="text-2xl font-bold text-[var(--sea-ink)] sm:text-3xl mb-3">
          Ready to Compare Refinance Quotes?
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-[var(--sea-ink-soft)] leading-relaxed mb-6">
          Request a tailored refinancing quote in less than 2 minutes. Our team will review your scenario across 30+ lenders and provide an obligation-free rate comparison within 1 business day.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setIsQuestionnaireOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-8 py-3.5 text-base font-bold text-white shadow-lg transition hover:bg-emerald-700 active:scale-95 cursor-pointer border-0"
          >
            <span>Request Your Refinance Quote</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      <RefinanceQuestionnaireModal
        isOpen={isQuestionnaireOpen}
        onClose={() => setIsQuestionnaireOpen(false)}
      />
    </main>
  )
}
