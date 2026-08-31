import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { X, ArrowRight, ArrowLeft, CheckCircle, Mail, Layers } from 'lucide-react'
import { businessEmail, businessName } from '#/config/brand'

interface DebtConsolidationQuestionnaireModalProps {
  isOpen: boolean
  onClose: () => void
}

type Answers = {
  debtsToConsolidate: string
  totalAmount: string
  propertyEquity: string
  primaryGoal: string
  additionalInfo: string
}

export function DebtConsolidationQuestionnaireModal({ isOpen, onClose }: DebtConsolidationQuestionnaireModalProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState<Answers>({
    debtsToConsolidate: '',
    totalAmount: '',
    propertyEquity: '',
    primaryGoal: '',
    additionalInfo: '',
  })

  if (!isOpen) return null

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1)
    } else {
      setStep(6) // Summary / Submit step
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const setAnswerAndNext = (key: keyof Answers, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }))
    if (step < 5) {
      setStep(step + 1)
    } else {
      setStep(6)
    }
  }

  const formattedSummary = `Debt Consolidation Questionnaire Details:
• Debts to Consolidate: ${answers.debtsToConsolidate.trim() || 'Not specified'}
• Estimated Total Debt: ${answers.totalAmount.trim() || 'Not specified'}
• Property & Equity: ${answers.propertyEquity.trim() || 'Not specified'}
• Primary Objective: ${answers.primaryGoal.trim() || 'Not specified'}
• Additional Notes: ${answers.additionalInfo.trim() || 'No additional notes'}`

  const mailtoUrl = `mailto:${businessEmail}?subject=${encodeURIComponent(
    `Debt Consolidation Enquiry - ${businessName}`,
  )}&body=${encodeURIComponent(formattedSummary)}`

  const handleGoToContactForm = () => {
    onClose()
    navigate({
      to: '/contact',
      search: {
        service: 'debt_consolidation',
        message: formattedSummary,
      },
    })
  }

  const resetAndClose = () => {
    setStep(1)
    setAnswers({
      debtsToConsolidate: '',
      totalAmount: '',
      propertyEquity: '',
      primaryGoal: '',
      additionalInfo: '',
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl border border-[var(--line)] bg-[var(--surface-elevated,#ffffff)] p-6 sm:p-8 shadow-2xl transition-all dark:bg-zinc-900">
        {/* Close button */}
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Progress Bar */}
        <div className="mb-6 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600/10 text-xs font-bold text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
            <Layers className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-semibold text-[var(--sea-ink-soft)] uppercase tracking-wider">
            Step {step} of 6
          </span>
          <div className="ml-auto flex gap-1">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className={`h-1.5 w-5 rounded-full transition-all duration-300 ${
                  i <= step ? 'bg-emerald-600' : 'bg-zinc-200 dark:bg-zinc-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: What debts to consolidate */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--sea-ink)] sm:text-xl">
                What debts do you want to consolidate?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                Select your main type of outstanding debt.
              </p>
            </div>
            <div className="grid gap-2 pt-2">
              {[
                { label: 'Credit Card & Store Card Balances', value: 'Credit Cards' },
                { label: 'Personal Loans & Car Finance', value: 'Personal & Car Loans' },
                { label: 'Multiple Mortgages & High-Interest Loans', value: 'Multiple Mortgages / Loans' },
                { label: 'Tax Debt / ATO Payment Arrangement', value: 'ATO / Tax Debt' },
                { label: 'Mixed / Multiple Unsecured Debts', value: 'Mixed / Various Unsecured Debts' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAnswerAndNext('debtsToConsolidate', opt.value)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${
                    answers.debtsToConsolidate === opt.value
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-[var(--line)] bg-[var(--surface-strong,#ffffff)] text-[var(--sea-ink)] hover:border-emerald-500/50 dark:bg-zinc-800/60'
                  }`}
                >
                  <span>{opt.label}</span>
                  <ArrowRight className="h-4 w-4 text-emerald-600 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Total Debt Amount */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--sea-ink)] sm:text-xl">
                Approximate total balance to consolidate?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                Total combined balance of the debts you wish to roll into a lower rate.
              </p>
            </div>
            <div className="grid gap-2 pt-2">
              {[
                { label: 'Under $30,000', value: 'Under $30,000' },
                { label: '$30,000 – $75,000', value: '$30,000 - $75,000' },
                { label: '$75,000 – $150,000', value: '$75,000 - $150,000' },
                { label: '$150,000+', value: '$150,000+' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAnswerAndNext('totalAmount', opt.value)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${
                    answers.totalAmount === opt.value
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-[var(--line)] bg-[var(--surface-strong,#ffffff)] text-[var(--sea-ink)] hover:border-emerald-500/50 dark:bg-zinc-800/60'
                  }`}
                >
                  <span>{opt.label}</span>
                  <ArrowRight className="h-4 w-4 text-emerald-600 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Property Equity */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--sea-ink)] sm:text-xl">
                Do you own property with available equity?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                Consolidation works best by unlocking equity in an owner-occupied or investment property.
              </p>
            </div>
            <div className="grid gap-2 pt-2">
              {[
                { label: 'Yes, strong equity in owner-occupied home', value: 'Yes, equity in primary home' },
                { label: 'Yes, equity across investment properties', value: 'Yes, equity in investment property' },
                { label: 'Not sure / Need an updated property valuation', value: 'Unsure / need valuation' },
                { label: 'Looking for non-property solutions', value: 'Non-property consolidation' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAnswerAndNext('propertyEquity', opt.value)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${
                    answers.propertyEquity === opt.value
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-[var(--line)] bg-[var(--surface-strong,#ffffff)] text-[var(--sea-ink)] hover:border-emerald-500/50 dark:bg-zinc-800/60'
                  }`}
                >
                  <span>{opt.label}</span>
                  <ArrowRight className="h-4 w-4 text-emerald-600 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: Primary Goal */}
        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--sea-ink)] sm:text-xl">
                What is your primary goal?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                How do you want to optimize your monthly cash flow?
              </p>
            </div>
            <div className="grid gap-2 pt-2">
              {[
                { label: 'Slash monthly repayments to free up cash flow', value: 'Lower monthly repayments' },
                { label: 'Roll into a single low mortgage rate (e.g. 6.23%)', value: 'Single low mortgage rate' },
                { label: 'Pay off high-interest balances faster', value: 'Pay off debt faster' },
                { label: 'Clean up balance sheet for future property purchases', value: 'Improve borrowing capacity' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAnswerAndNext('primaryGoal', opt.value)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${
                    answers.primaryGoal === opt.value
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-[var(--line)] bg-[var(--surface-strong,#ffffff)] text-[var(--sea-ink)] hover:border-emerald-500/50 dark:bg-zinc-800/60'
                  }`}
                >
                  <span>{opt.label}</span>
                  <ArrowRight className="h-4 w-4 text-emerald-600 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 5: Additional Info */}
        {step === 5 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--sea-ink)] sm:text-xl">
                Any additional details or current lenders?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                Optional: Tell us about your current mortgage lender, monthly payments, or target savings.
              </p>
            </div>
            <textarea
              rows={3}
              value={answers.additionalInfo}
              onChange={(e) => setAnswers({ ...answers, additionalInfo: e.target.value })}
              placeholder="e.g. Current mortgage with ANZ at 6.8%, paying $1,200/mo on credit cards..."
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-strong,#ffffff)] p-3 text-sm text-[var(--sea-ink)] focus:border-emerald-600 focus:outline-none dark:bg-zinc-800/60"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: Summary & Submit Options */}
        {step === 6 && (
          <div className="space-y-5">
            <div className="text-center">
              <div className="mx-auto mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-[var(--sea-ink)]">
                Your Consolidation Plan is Ready
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                We will calculate your monthly interest savings and review top refinancing structures.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-strong,#f8fafc)] p-4 text-xs sm:text-sm dark:bg-zinc-800/50 space-y-1.5">
              <p className="font-semibold text-[var(--sea-ink)]">Consolidation Summary:</p>
              <p className="text-[var(--sea-ink-soft)]"><strong className="text-[var(--sea-ink)]">Debts:</strong> {answers.debtsToConsolidate || 'Not specified'}</p>
              <p className="text-[var(--sea-ink-soft)]"><strong className="text-[var(--sea-ink)]">Total Debt:</strong> {answers.totalAmount || 'Not specified'}</p>
              <p className="text-[var(--sea-ink-soft)]"><strong className="text-[var(--sea-ink)]">Property:</strong> {answers.propertyEquity || 'Not specified'}</p>
              <p className="text-[var(--sea-ink-soft)]"><strong className="text-[var(--sea-ink)]">Goal:</strong> {answers.primaryGoal || 'Not specified'}</p>
              {answers.additionalInfo && (
                <p className="text-[var(--sea-ink-soft)]"><strong className="text-[var(--sea-ink)]">Notes:</strong> {answers.additionalInfo}</p>
              )}
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGoToContactForm}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-semibold text-white shadow transition hover:bg-emerald-700"
              >
                <span>Auto-fill into contact form</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href={mailtoUrl}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-strong,#ffffff)] py-3.5 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:border-emerald-500 hover:bg-emerald-50/50 dark:bg-zinc-800 dark:hover:bg-zinc-800/80"
              >
                <Mail className="h-4 w-4 text-emerald-600" />
                <span>Email directly to us</span>
              </a>
            </div>
          </div>
        )}

        {/* Back navigation footer (steps 2-5) */}
        {step > 1 && step < 6 && (
          <div className="mt-6 flex items-center justify-between border-t border-[var(--line)] pt-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              Skip step
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
