import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'
import { RefinanceQuestionnaireModal } from '../components/RefinanceQuestionnaireModal'
import { PropertyPurchaseQuestionnaireModal } from '../components/PropertyPurchaseQuestionnaireModal'
import { SelfEmployedQuestionnaireModal } from '../components/SelfEmployedQuestionnaireModal'
import { PAYGQuestionnaireModal } from '../components/PAYGQuestionnaireModal'
import { BuildQuestionnaireModal } from '../components/BuildQuestionnaireModal'
import { DebtConsolidationQuestionnaireModal } from '../components/DebtConsolidationQuestionnaireModal'
import {
  Home,
  Phone,
  RefreshCw,
  Building,
  Zap,
  Hammer,
  Layers,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import {
  businessName,
  interestRateLowDoc,
  interestRateInvestor,
} from '#/config/brand'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false)
  const [isPropertyPurchaseOpen, setIsPropertyPurchaseOpen] = useState(false)
  const [isSelfEmployedOpen, setIsSelfEmployedOpen] = useState(false)
  const [isPAYGOpen, setIsPAYGOpen] = useState(false)
  const [isBuildOpen, setIsBuildOpen] = useState(false)
  const [isDebtConsolidationOpen, setIsDebtConsolidationOpen] = useState(false)

  return (
    <main className="page-wrap px-3 sm:px-4 pb-8 pt-4 sm:pt-14">
      {/* Cell 1: RDFG-Style Simplified Call-To-Action (CTA) Boxes Container */}
      <section className="island-shell rise-in relative overflow-hidden rounded-2xl sm:rounded-[2rem] p-4 sm:p-8 mb-6">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl sm:rounded-[2rem]">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.35),transparent_66%)]" />
        </div>

        {/* Top Kicker Header */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-6">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <p className="island-kicker m-0 text-[10px] sm:text-xs">{businessName.toUpperCase()}</p>
          </div>
        </div>

        {/* CTA Boxes Grid (2 cols on mobile, 3 cols on desktop) */}
        <div className="relative z-10 grid grid-cols-2 gap-2 sm:gap-3.5 lg:grid-cols-3">
          {/* CTA Box 1: I WANT TO REFINANCE */}
          <button
            type="button"
            onClick={() => setIsQuestionnaireOpen(true)}
            className="group island-shell feature-card relative flex flex-col justify-between rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-[var(--line)] text-left no-underline transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-md active:scale-[0.98] cursor-pointer min-h-[110px] sm:min-h-[140px]"
          >
            <div>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="inline-flex h-6 w-6 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-emerald-600/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <RefreshCw className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
                </span>
                <span className="rounded-full bg-emerald-600/10 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  Fast-Track Refi
                </span>
              </div>
              <h3 className="text-[12px] sm:text-base font-extrabold text-[var(--sea-ink)] group-hover:text-emerald-600 transition-colors leading-snug">
                I WANT TO REFINANCE
              </h3>
            </div>

            <div className="mt-2 sm:mt-4 flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-600 group-hover:underline">
              <span>Get Quote</span>
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1 shrink-0" />
            </div>
          </button>

          {/* CTA Box 2: I WANT TO BUY A PROPERTY */}
          <button
            type="button"
            onClick={() => setIsPropertyPurchaseOpen(true)}
            className="group island-shell feature-card relative flex flex-col justify-between rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-[var(--line)] text-left no-underline transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-md active:scale-[0.98] cursor-pointer min-h-[110px] sm:min-h-[140px]"
          >
            <div>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="inline-flex h-6 w-6 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-emerald-600/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Home className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
                </span>
                <span className="rounded-full bg-emerald-600/10 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  30+ Lenders
                </span>
              </div>
              <h3 className="text-[12px] sm:text-base font-extrabold text-[var(--sea-ink)] group-hover:text-emerald-600 transition-colors leading-snug">
                I WANT TO BUY A PROPERTY
              </h3>
            </div>

            <div className="mt-2 sm:mt-4 flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-600 group-hover:underline">
              <span>Check Eligibility</span>
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1 shrink-0" />
            </div>
          </button>

          {/* CTA Box 3: I AM SELF-EMPLOYED */}
          <button
            type="button"
            onClick={() => setIsSelfEmployedOpen(true)}
            className="group island-shell feature-card relative flex flex-col justify-between rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-[var(--line)] text-left no-underline transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-md active:scale-[0.98] cursor-pointer min-h-[110px] sm:min-h-[140px]"
          >
            <div>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="inline-flex h-6 w-6 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-emerald-600/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Building className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
                </span>
                <span className="rounded-full bg-emerald-600/10 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  Low-Doc Loans
                </span>
              </div>
              <h3 className="text-[12px] sm:text-base font-extrabold text-[var(--sea-ink)] group-hover:text-emerald-600 transition-colors leading-snug">
                I AM SELF-EMPLOYED
              </h3>
            </div>

            <div className="mt-2 sm:mt-4 flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-600 group-hover:underline">
              <span>Scenario Review</span>
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1 shrink-0" />
            </div>
          </button>

          {/* CTA Box 4: HOW MUCH CAN I BORROW? */}
          <button
            type="button"
            onClick={() => setIsPAYGOpen(true)}
            className="group island-shell feature-card relative flex flex-col justify-between rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-[var(--line)] text-left no-underline transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-md active:scale-[0.98] cursor-pointer min-h-[110px] sm:min-h-[140px]"
          >
            <div>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="inline-flex h-6 w-6 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-emerald-600/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Zap className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
                </span>
                <span className="rounded-full bg-emerald-600/10 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  Max Borrowing
                </span>
              </div>
              <h3 className="text-[12px] sm:text-base font-extrabold text-[var(--sea-ink)] group-hover:text-emerald-600 transition-colors leading-snug">
                HOW MUCH CAN I BORROW?
              </h3>
            </div>

            <div className="mt-2 sm:mt-4 flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-600 group-hover:underline">
              <span>Calculate My Rate</span>
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1 shrink-0" />
            </div>
          </button>

          {/* CTA Box 5: I WANT TO BUILD */}
          <button
            type="button"
            onClick={() => setIsBuildOpen(true)}
            className="group island-shell feature-card relative flex flex-col justify-between rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-[var(--line)] text-left no-underline transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-md active:scale-[0.98] cursor-pointer min-h-[110px] sm:min-h-[140px]"
          >
            <div>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="inline-flex h-6 w-6 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-emerald-600/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Hammer className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
                </span>
                <span className="rounded-full bg-emerald-600/10 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  Construction
                </span>
              </div>
              <h3 className="text-[12px] sm:text-base font-extrabold text-[var(--sea-ink)] group-hover:text-emerald-600 transition-colors leading-snug">
                I WANT TO BUILD
              </h3>
            </div>

            <div className="mt-2 sm:mt-4 flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-600 group-hover:underline">
              <span>Check Build Loan</span>
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1 shrink-0" />
            </div>
          </button>

          {/* CTA Box 6: I WANT TO CONSOLIDATE DEBT */}
          <button
            type="button"
            onClick={() => setIsDebtConsolidationOpen(true)}
            className="group island-shell feature-card relative flex flex-col justify-between rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-[var(--line)] text-left no-underline transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-md active:scale-[0.98] cursor-pointer min-h-[110px] sm:min-h-[140px]"
          >
            <div>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="inline-flex h-6 w-6 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-emerald-600/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Layers className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
                </span>
                <span className="rounded-full bg-emerald-600/10 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  Slash Repayments
                </span>
              </div>
              <h3 className="text-[12px] sm:text-base font-extrabold text-[var(--sea-ink)] group-hover:text-emerald-600 transition-colors leading-snug">
                I WANT TO CONSOLIDATE DEBT
              </h3>
            </div>

            <div className="mt-2 sm:mt-4 flex items-center gap-1 text-[10px] sm:text-xs font-bold text-emerald-600 group-hover:underline">
              <span>Reduce Bills</span>
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1 shrink-0" />
            </div>
          </button>
        </div>
      </section>

      {/* Cell 2: 6.19% Refinance Title & 3-Doc Refinance Requirement Container */}
      <section className="island-shell rise-in relative overflow-hidden rounded-2xl sm:rounded-[2rem] p-4 sm:p-10">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl sm:rounded-[2rem]">
          <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.22),transparent_66%)]" />
        </div>

        <div className="relative z-10 max-w-4xl">
          <h1 className="display-title mb-2 text-[12px] xs:text-base sm:text-xl md:text-2xl lg:text-3xl xl:text-[2.15rem] font-extrabold leading-tight tracking-tight text-[var(--sea-ink)] whitespace-nowrap">
            Simplified Refinance <span className="text-emerald-600 font-normal">|</span> No Tax Returns <span className="text-emerald-600 font-normal">|</span> No Payslips
          </h1>

          <div className="font-serif text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight text-[var(--sea-ink)] mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span><strong className="text-emerald-600 dark:text-emerald-400">{interestRateLowDoc}*</strong> Owner Occupier</span>
            <span><strong className="text-emerald-600 dark:text-emerald-400">{interestRateInvestor}*</strong> Investor</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--sea-ink-soft)] mb-4 sm:mb-5">
            <span>Lower rates available with more documents –</span>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1 text-xs font-bold text-white transition-all hover:bg-emerald-700 shadow-2xs no-underline cursor-pointer"
            >
              <Phone className="h-3 w-3" />
              <span>Call us now</span>
            </Link>
          </div>

          {/* 3 Things Requirement Card */}
          <div className="mt-3 sm:mt-4 rounded-xl sm:rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 sm:p-5 backdrop-blur-xs">
            <div className="flex items-center gap-2 mb-2.5 sm:mb-3">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 flex-shrink-0" />
              <p className="text-xs sm:text-sm font-bold tracking-tight text-emerald-900 dark:text-emerald-300 uppercase">
                Simplified Refinance — You Only Need:
              </p>
            </div>

            <div className="grid gap-2 grid-cols-1 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/80 p-2.5 sm:p-3 border border-emerald-500/10 shadow-2xs">
                <span className="flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] sm:text-xs font-bold text-white">
                  1
                </span>
                <span className="text-xs font-semibold text-[var(--sea-ink)] leading-snug">
                  12 months clean mortgage payments
                </span>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/80 p-2.5 sm:p-3 border border-emerald-500/10 shadow-2xs">
                <span className="flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] sm:text-xs font-bold text-white">
                  2
                </span>
                <span className="text-xs font-semibold text-[var(--sea-ink)] leading-snug">
                  ID (Passport or Driver Licence)
                </span>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/80 p-2.5 sm:p-3 border border-emerald-500/10 shadow-2xs">
                <span className="flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] sm:text-xs font-bold text-white">
                  3
                </span>
                <span className="text-xs font-semibold text-[var(--sea-ink)] leading-snug">
                  1 council rates notice
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-emerald-500/15 pt-2.5">
              <p className="text-[11px] sm:text-xs font-medium text-[var(--sea-ink-soft)]">
                No payslips, tax returns, bank statements, BAS, or accountant letter needed.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline no-underline"
              >
                <span>Ask us how</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <p className="mt-4 text-[10px] sm:text-[11px] text-[var(--sea-ink-soft)] relative z-10">
          *All rates are per annum (p.a.) and subject to change and lending criteria. Available to qualifying borrowers.
        </p>
      </section>


      <RefinanceQuestionnaireModal
        isOpen={isQuestionnaireOpen}
        onClose={() => setIsQuestionnaireOpen(false)}
      />

      <PropertyPurchaseQuestionnaireModal
        isOpen={isPropertyPurchaseOpen}
        onClose={() => setIsPropertyPurchaseOpen(false)}
      />

      <SelfEmployedQuestionnaireModal
        isOpen={isSelfEmployedOpen}
        onClose={() => setIsSelfEmployedOpen(false)}
      />

      <PAYGQuestionnaireModal
        isOpen={isPAYGOpen}
        onClose={() => setIsPAYGOpen(false)}
      />

      <BuildQuestionnaireModal
        isOpen={isBuildOpen}
        onClose={() => setIsBuildOpen(false)}
      />

      <DebtConsolidationQuestionnaireModal
        isOpen={isDebtConsolidationOpen}
        onClose={() => setIsDebtConsolidationOpen(false)}
      />
    </main>
  )
}
