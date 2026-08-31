import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Home, ArrowRight, Building2, KeyRound, Award, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { PropertyPurchaseQuestionnaireModal } from '../components/PropertyPurchaseQuestionnaireModal'
import { businessName } from '#/config/brand'

export const Route = createFileRoute('/property-purchase')({
  component: PropertyPurchasePage,
})

function PropertyPurchasePage() {
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false)

  return (
    <main className="page-wrap px-4 py-12">
      {/* Hero Section */}
      <section className="island-shell rounded-3xl p-6 sm:p-10 border border-[var(--line)] bg-gradient-to-br from-emerald-900/10 via-transparent to-transparent">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <Home className="h-3.5 w-3.5" />
            Home &amp; Investment Purchases
          </span>
          <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-xs font-semibold text-[var(--sea-ink-soft)]">
            30+ Panel Lenders
          </span>
        </div>
        <h1 className="display-title mb-4 text-3xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Secure Your Property Loan With Confidence.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-relaxed text-[var(--sea-ink-soft)] sm:text-lg">
          From first home buyers to seasoned property investors and self-employed buyers, we tailor mortgages across Australia’s top banks and non-bank specialists. Property transactions starting from $300,000.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setIsQuestionnaireOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 active:scale-95 cursor-pointer border-0"
          >
            <span>Check Your Eligibility Now</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="text-xs text-[var(--sea-ink-soft)] font-medium">
            🏆 Fast Pre-Approvals • Big 4 &amp; Specialist Panel
          </span>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: <KeyRound className="h-6 w-6 text-emerald-600" />,
            title: 'Pre-Approval Confidence',
            desc: 'Get pre-approved so you can bid and negotiate at auction with total certainty.',
          },
          {
            icon: <Building2 className="h-6 w-6 text-emerald-600" />,
            title: 'Residential & Commercial',
            desc: 'Solutions for houses, apartments, townhouses, and industrial property from $300k.',
          },
          {
            icon: <Award className="h-6 w-6 text-emerald-600" />,
            title: '30+ Panel Lenders',
            desc: 'Compare CBA, NAB, Westpac, ANZ, Liberty, Pepper, La Trobe & more under one roof.',
          },
          {
            icon: <ShieldCheck className="h-6 w-6 text-emerald-600" />,
            title: 'Alt-Doc Buying Power',
            desc: 'Self-employed buyers can use bank statements or BAS instead of tax returns.',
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

      {/* Details Section */}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="island-shell rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[var(--sea-ink)] mb-4">
            Loan Solutions We Provide
          </h2>
          <ul className="space-y-3.5 text-sm text-[var(--sea-ink-soft)]">
            {[
              'First Home Buyer mortgages with low-deposit & grant options',
              'Self-employed low-doc home loans using 12 months bank statements or BAS',
              'Residential property investment finance with interest-only structures',
              'Commercial property purchases & freehold warehouse acquisitions',
              'Guarantor loans for family-assisted property purchases',
              'Fast 48-hour pre-approval turnaround for fast-moving markets',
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
              Why Work With {businessName}?
            </h2>
            <p className="text-sm text-[var(--sea-ink-soft)] leading-relaxed mb-4">
              We do the legwork across 30+ bank and non-bank lenders to secure competitive interest rates and loan structures tailored to your specific situation—with zero hidden fees.
            </p>
            <div className="rounded-xl bg-emerald-600/10 p-4 border border-emerald-600/20">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                🏡 Fast &amp; Reliable Guidance:
              </div>
              <div className="text-sm text-[var(--sea-ink)] mt-1">
                We handle the end-to-end process from borrowing capacity assessment to settlement.
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--line)]">
            <p className="text-xs text-[var(--sea-ink-soft)]">
              Subject to lender credit criteria. Property value minimum $300,000.
            </p>
          </div>
        </section>
      </div>

      {/* Destination Call to Action Banner */}
      <section className="island-shell mt-8 rounded-3xl p-6 sm:p-10 text-center border border-emerald-500/30 bg-gradient-to-r from-emerald-950/20 via-emerald-900/10 to-transparent">
        <h2 className="text-2xl font-bold text-[var(--sea-ink)] sm:text-3xl mb-3">
          Ready to Check Your Property Eligibility?
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-[var(--sea-ink-soft)] leading-relaxed mb-6">
          Find out your maximum borrowing capacity and compare loan options across 30+ lenders today.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setIsQuestionnaireOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-8 py-3.5 text-base font-bold text-white shadow-lg transition hover:bg-emerald-700 active:scale-95 cursor-pointer border-0"
          >
            <span>Check My Eligibility</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      <PropertyPurchaseQuestionnaireModal
        isOpen={isQuestionnaireOpen}
        onClose={() => setIsQuestionnaireOpen(false)}
      />
    </main>
  )
}
