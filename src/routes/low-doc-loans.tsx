import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Building, ArrowRight, Briefcase, FileText, Calculator, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { SelfEmployedQuestionnaireModal } from '../components/SelfEmployedQuestionnaireModal'
import { principalName } from '#/config/brand'

export const Route = createFileRoute('/low-doc-loans')({
  component: LowDocLoans,
})

function LowDocLoans() {
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false)

  return (
    <main className="page-wrap px-4 py-12">
      {/* Hero Section */}
      <section className="island-shell rounded-3xl p-6 sm:p-10 border border-[var(--line)] bg-gradient-to-br from-emerald-900/10 via-transparent to-transparent">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <Building className="h-3.5 w-3.5" />
            Alt-Doc &amp; Low-Doc Specialists
          </span>
          <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-xs font-semibold text-[var(--sea-ink-soft)]">
            Competitive Alt-Doc Rates
          </span>
        </div>
        <h1 className="display-title mb-4 text-3xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Self-Employed Loans Without Full Tax Returns.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-relaxed text-[var(--sea-ink-soft)] sm:text-lg">
          Self-employed Australians, company directors, and sole traders often have robust business cash flow that isn't reflected on standard tax returns. Our Alt-Doc, Low-Doc, and Lease-Doc loans allow you to verify your true income using bank statements, BAS, or an accountant declaration.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setIsQuestionnaireOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 active:scale-95 cursor-pointer border-0"
          >
            <span>Request Scenario Review</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="text-xs text-[var(--sea-ink-soft)] font-medium">
            ⚡ Soft Credit Check • No Hidden Fees
          </span>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: <Briefcase className="h-6 w-6 text-emerald-600" />,
            title: 'Sole Traders & Directors',
            desc: 'Tailored income verification for business owners, partnerships, and company directors.',
          },
          {
            icon: <FileText className="h-6 w-6 text-emerald-600" />,
            title: 'Alt-Doc & BAS Options',
            desc: 'Use 6–12 months of trading bank statements, BAS statements, or accountant letters.',
          },
          {
            icon: <Calculator className="h-6 w-6 text-emerald-600" />,
            title: 'Lease-Doc Commercial',
            desc: 'Fund commercial property acquisitions using lease rental income to cover servicing.',
          },
          {
            icon: <ShieldCheck className="h-6 w-6 text-emerald-600" />,
            title: 'Refinance & Cash-Out',
            desc: 'Consolidate business debts or release equity for expansion without tax returns.',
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

      {/* Flexible Income Verification Options */}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="island-shell rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[var(--sea-ink)] mb-4">
            Income Verification Methods Accepted
          </h2>
          <ul className="space-y-3.5 text-sm text-[var(--sea-ink-soft)]">
            {[
              '12 Months Business or Personal Bank Statements',
              'Business Activity Statements (BAS) for the past 4 quarters',
              'Accountant Declaration / Accountant Letter of solvency & turnover',
              'Commercial Lease Agreements (for Lease-Doc commercial property loans)',
              'Valid ABN & GST registration details (minimum 6-12 months trading)',
              'Residential & Commercial property purchases or refinancing from $300,000',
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
              Why Self-Employed Borrowers Choose Us
            </h2>
            <p className="text-sm text-[var(--sea-ink-soft)] leading-relaxed mb-4">
              Major banks automatically decline complex self-employed scenarios. We work with specialized non-bank lenders and credit-flexible panel banks to structure your loan based on real trading performance.
            </p>
            <div className="rounded-xl bg-emerald-600/10 p-4 border border-emerald-600/20">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                💼 Tailored Scenario Assessment:
              </div>
              <div className="text-sm text-[var(--sea-ink)] mt-1">
                We review your bank statements and trading history before submitting to ensure a 99% approval outcome.
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--line)]">
            <p className="text-xs text-[var(--sea-ink-soft)]">
              *Rates subject to lender credit criteria, document type, and LVR requirements.
            </p>
          </div>
        </section>
      </div>

      {/* Destination Call to Action Banner */}
      <section className="island-shell mt-8 rounded-3xl p-6 sm:p-10 text-center border border-emerald-500/30 bg-gradient-to-r from-emerald-950/20 via-emerald-900/10 to-transparent">
        <h2 className="text-2xl font-bold text-[var(--sea-ink)] sm:text-3xl mb-3">
          Request Your Self-Employed Scenario Review
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-[var(--sea-ink-soft)] leading-relaxed mb-6">
          Speak directly with Principal Broker {principalName}. We'll evaluate your trading income, bank statements, or BAS and map out your optimal low-doc borrowing options.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setIsQuestionnaireOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-8 py-3.5 text-base font-bold text-white shadow-lg transition hover:bg-emerald-700 active:scale-95 cursor-pointer border-0"
          >
            <span>Request Scenario Review</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      <SelfEmployedQuestionnaireModal
        isOpen={isQuestionnaireOpen}
        onClose={() => setIsQuestionnaireOpen(false)}
      />
    </main>
  )
}
