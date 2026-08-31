import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Zap, ArrowRight, TrendingUp, DollarSign, Calculator, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { PAYGQuestionnaireModal } from '../components/PAYGQuestionnaireModal'
import { principalName } from '#/config/brand'

export const Route = createFileRoute('/payg-loans')({
  component: PAYGLoansPage,
})

function PAYGLoansPage() {
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false)

  return (
    <main className="page-wrap px-4 py-12">
      {/* Hero Section */}
      <section className="island-shell rounded-3xl p-6 sm:p-10 border border-[var(--line)] bg-gradient-to-br from-emerald-900/10 via-transparent to-transparent">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <Zap className="h-3.5 w-3.5" />
            PAYG &amp; Salaried Employees
          </span>
          <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-xs font-semibold text-[var(--sea-ink-soft)]">
            Max Borrowing Power
          </span>
        </div>
        <h1 className="display-title mb-4 text-3xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Maximize Borrowing Power With 100% Income Recognition.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-relaxed text-[var(--sea-ink-soft)] sm:text-lg">
          Many banks shade or discount overtime, shift allowances, performance bonuses, and sales commissions. We package your salaried income with specialized lenders who recognize 100% of your earnings to maximize your borrowing capacity.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setIsQuestionnaireOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 active:scale-95 cursor-pointer border-0"
          >
            <span>Calculate My PAYG Rate</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="text-xs text-[var(--sea-ink-soft)] font-medium">
            ⚡ Bank-Beating Rates • 30+ Lender Panel
          </span>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: <TrendingUp className="h-6 w-6 text-emerald-600" />,
            title: 'Overtime & Allowances',
            desc: '100% recognition of overtime and shift allowances with qualifying lenders.',
          },
          {
            icon: <DollarSign className="h-6 w-6 text-emerald-600" />,
            title: 'Bonuses & Commission',
            desc: 'Include your performance bonuses and commission income to boost loan size.',
          },
          {
            icon: <Calculator className="h-6 w-6 text-emerald-600" />,
            title: 'Bank-Beating Rates',
            desc: 'Secure sharp, competitive interest rates across Australia’s top banks and non-bank lenders.',
          },
          {
            icon: <ShieldCheck className="h-6 w-6 text-emerald-600" />,
            title: 'Simple Documentation',
            desc: 'Standard payslips, PAYG payment summaries, and bank statements for rapid approval.',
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

      {/* Deep-Dive Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="island-shell rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[var(--sea-ink)] mb-4">
            How We Maximize Your PAYG Loan
          </h2>
          <ul className="space-y-3.5 text-sm text-[var(--sea-ink-soft)]">
            {[
              'Compare 30+ lenders to find those with the most generous servicing calculators',
              'Include secondary employment income, allowances, and penalty rates',
              'Structure loans with offset accounts & redraw facilities to save interest',
              'Specialist medical, legal, and professional LVR waiver options up to 90%',
              'Fast-track 48-hour turnarounds for time-critical property purchases',
              'Ongoing rate reviews to ensure your mortgage stays competitive',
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
              Required Documents For PAYG Workers
            </h2>
            <p className="text-sm text-[var(--sea-ink-soft)] leading-relaxed mb-4">
              Getting approved as a salaried employee is simple and straightforward:
            </p>
            <div className="space-y-2 text-xs font-semibold text-[var(--sea-ink)]">
              <div className="rounded-lg bg-emerald-600/10 p-2.5 flex items-center gap-2">
                <span className="text-emerald-700 font-bold">1.</span> Two recent consecutive payslips
              </div>
              <div className="rounded-lg bg-emerald-600/10 p-2.5 flex items-center gap-2">
                <span className="text-emerald-700 font-bold">2.</span> Most recent ATO Income Statement (PAYG Summary)
              </div>
              <div className="rounded-lg bg-emerald-600/10 p-2.5 flex items-center gap-2">
                <span className="text-emerald-700 font-bold">3.</span> 3 months of bank statements showing salary credits
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--line)]">
            <p className="text-xs text-[var(--sea-ink-soft)]">
              *Rates are subject to credit criteria and lender policies. Available to qualifying borrowers.
            </p>
          </div>
        </section>
      </div>

      {/* Destination Call to Action Banner */}
      <section className="island-shell mt-8 rounded-3xl p-6 sm:p-10 text-center border border-emerald-500/30 bg-gradient-to-r from-emerald-950/20 via-emerald-900/10 to-transparent">
        <h2 className="text-2xl font-bold text-[var(--sea-ink)] sm:text-3xl mb-3">
          Ready to Calculate Your PAYG Borrowing Rate?
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-[var(--sea-ink-soft)] leading-relaxed mb-6">
          Find out how much you can borrow with 100% overtime and bonus recognition. Get a free, non-binding quote from {principalName} today.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setIsQuestionnaireOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-8 py-3.5 text-base font-bold text-white shadow-lg transition hover:bg-emerald-700 active:scale-95 cursor-pointer border-0"
          >
            <span>Calculate My Rate</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      <PAYGQuestionnaireModal
        isOpen={isQuestionnaireOpen}
        onClose={() => setIsQuestionnaireOpen(false)}
      />
    </main>
  )
}
