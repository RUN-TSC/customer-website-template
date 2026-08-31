import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { X, ArrowRight, ArrowLeft, CheckCircle, Mail, Zap, Check } from 'lucide-react'
import { businessEmail, businessName } from '#/config/brand'

interface PAYGQuestionnaireModalProps {
  isOpen: boolean
  onClose: () => void
}

type Answers = {
  incomeSources: string[]
  expenses: string[]
  liabilities: string[]
  borrowingObjectives: string[]
  additionalNotes: string[]
  customText: string
}

export function PAYGQuestionnaireModal({ isOpen, onClose }: PAYGQuestionnaireModalProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState<Answers>({
    incomeSources: [],
    expenses: [],
    liabilities: [],
    borrowingObjectives: [],
    additionalNotes: [],
    customText: '',
  })

  if (!isOpen) return null

  const toggleOption = (key: keyof Omit<Answers, 'customText'>, value: string) => {
    setAnswers((prev) => {
      const currentList = prev[key]
      if (value === 'Prefer not to say') {
        return { ...prev, [key]: currentList.includes('Prefer not to say') ? [] : ['Prefer not to say'] }
      }
      const filtered = currentList.filter((item) => item !== 'Prefer not to say')
      if (filtered.includes(value)) {
        return { ...prev, [key]: filtered.filter((item) => item !== value) }
      }
      return { ...prev, [key]: [...filtered, value] }
    })
  }

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1)
    } else {
      setStep(6)
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const formattedSummary = `Borrowing Capacity Assessment Details:
• Income Sources: ${answers.incomeSources.length > 0 ? answers.incomeSources.join(', ') : 'Not specified'}
• Expenses & Dependents: ${answers.expenses.length > 0 ? answers.expenses.join(', ') : 'Not specified'}
• Existing Liabilities: ${answers.liabilities.length > 0 ? answers.liabilities.join(', ') : 'Not specified'}
• Borrowing Objectives: ${answers.borrowingObjectives.length > 0 ? answers.borrowingObjectives.join(', ') : 'Not specified'}
• Additional Notes: ${
    [
      ...answers.additionalNotes,
      ...(answers.customText.trim() ? [answers.customText.trim()] : []),
    ].join('; ') || 'No additional notes provided'
  }`

  const mailtoUrl = `mailto:${businessEmail}?subject=${encodeURIComponent(
    'Borrowing Capacity Assessment - ${businessName}',
  )}&body=${encodeURIComponent(formattedSummary)}`

  const handleGoToContactForm = () => {
    onClose()
    navigate({
      to: '/contact',
      search: {
        service: 'other',
        message: formattedSummary,
      },
    })
  }

  const resetAndClose = () => {
    setStep(1)
    setAnswers({
      incomeSources: [],
      expenses: [],
      liabilities: [],
      borrowingObjectives: [],
      additionalNotes: [],
      customText: '',
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-3xl border border-[var(--line)] bg-[var(--surface-elevated,#ffffff)] p-6 sm:p-8 shadow-2xl transition-all dark:bg-zinc-900 max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-100 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Progress Bar */}
        {step <= 5 && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-600 mb-2">
              <span className="flex items-center gap-1.5">
                <Zap className="h-4 w-4" />
                Borrowing Power Assessment (Multi-Select)
              </span>
              <span>Step {step} of 5</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${(step / 5) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Question 1: Income Sources */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
                1. What are your income sources?
              </h2>
              <p className="text-xs sm:text-sm text-[var(--sea-ink-soft)]">
                Select all that apply. Lenders recognize different income types when calculating borrowing capacity.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-1">
              {[
                'Base Salary / PAYG Income',
                'Self-Employed / Business Profit',
                'Overtime, Allowances & Bonuses',
                'Commissions & Sales Incentives',
                'Rental / Investment Income',
                'Dividends, Interest & Trust Distributions',
              ].map((opt) => {
                const isSelected = answers.incomeSources.includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleOption('incomeSources', opt)}
                    className={`flex items-center justify-between rounded-xl border p-3 text-xs font-semibold transition cursor-pointer text-left ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => toggleOption('incomeSources', 'Prefer not to say')}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  answers.incomeSources.includes('Prefer not to say')
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                Prefer not to say
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Question 2: Expenses & Dependents */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
                2. What are your household expenses & dependents?
              </h2>
              <p className="text-xs sm:text-sm text-[var(--sea-ink-soft)]">
                Select all that apply. Lenders use Household Expenditure Measure (HEM) and dependent count to assess living costs.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-1">
              {[
                'Single Applicant (No Dependents)',
                'Couple / Joint Applicants',
                '1 or 2 Dependents / Children',
                '3+ Dependents / Children',
                'Standard Living Expenses (< $3k/mth)',
                'Higher Living Expenses ($3k - $6k+/mth)',
                'Private Schooling / Specialist Costs',
              ].map((opt) => {
                const isSelected = answers.expenses.includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleOption('expenses', opt)}
                    className={`flex items-center justify-between rounded-xl border p-3 text-xs font-semibold transition cursor-pointer text-left ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => toggleOption('expenses', 'Prefer not to say')}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  answers.expenses.includes('Prefer not to say')
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                Prefer not to say
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Question 3: Existing Liabilities & Debts */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
                3. What existing liabilities or debts do you have?
              </h2>
              <p className="text-xs sm:text-sm text-[var(--sea-ink-soft)]">
                Select all that apply. Existing credit card limits and loan repayments impact borrowing power.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-1">
              {[
                'Existing Home / Investment Mortgage(s)',
                'Credit Cards or Store Cards',
                'Personal Loans or Car Loans',
                'HECS / HELP Student Debt',
                'Buy Now Pay Later / Afterpay',
                'No Existing Liabilities (Debt Free)',
              ].map((opt) => {
                const isSelected = answers.liabilities.includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleOption('liabilities', opt)}
                    className={`flex items-center justify-between rounded-xl border p-3 text-xs font-semibold transition cursor-pointer text-left ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => toggleOption('liabilities', 'Prefer not to say')}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  answers.liabilities.includes('Prefer not to say')
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                Prefer not to say
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Question 4: Primary Borrowing Objectives */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
                4. What are your primary borrowing goals?
              </h2>
              <p className="text-xs sm:text-sm text-[var(--sea-ink-soft)]">
                Select all goals you would like ${businessName} to calculate.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-1">
              {[
                'Maximize Total Borrowing Capacity',
                'Refinance Existing Loan for Lower Rate',
                'New Owner-Occupier Home Purchase',
                'Investment Property Acquisition',
                'Equity Release / Cash Out',
                'Commercial or Business Asset Loan',
              ].map((opt) => {
                const isSelected = answers.borrowingObjectives.includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleOption('borrowingObjectives', opt)}
                    className={`flex items-center justify-between rounded-xl border p-3 text-xs font-semibold transition cursor-pointer text-left ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => toggleOption('borrowingObjectives', 'Prefer not to say')}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  answers.borrowingObjectives.includes('Prefer not to say')
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                Prefer not to say
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Question 5: Additional Notes & Details */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
                5. Additional income, expense, or liability scenarios?
              </h2>
              <p className="text-xs sm:text-sm text-[var(--sea-ink-soft)]">
                Select quick options or type specific figures below to help us refine your calculation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-1">
              {[
                'Applying Jointly with Partner',
                'Recent Salary Increase / Promotion',
                'Planning to Pay Off Credit Cards / Debt Prior to Settlement',
                'Low-Doc / Bank Statement Assessment Needed',
              ].map((opt) => {
                const isSelected = answers.additionalNotes.includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleOption('additionalNotes', opt)}
                    className={`flex items-center justify-between rounded-xl border p-2.5 text-xs font-semibold transition cursor-pointer text-left ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                )
              })}
            </div>

            <textarea
              rows={3}
              placeholder="e.g. Combined income $190k, paying off $10k car loan next month, target purchase price $950k..."
              value={answers.customText}
              onChange={(e) => setAnswers({ ...answers, customText: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(6)}
                className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
              >
                Skip / No extra notes
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
                >
                  Complete
                  <CheckCircle className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Summary & Actions */}
        {step === 6 && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-emerald-600">
              <CheckCircle className="h-6 w-6 flex-shrink-0" />
              <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
                Assessment Complete!
              </h2>
            </div>

            <p className="text-sm text-[var(--sea-ink-soft)]">
              We have compiled your income, expense, and liability selections below. You can auto-fill the contact form or forward directly via your email app to <strong>${businessEmail}</strong>.
            </p>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs font-mono text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
              {formattedSummary}
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleGoToContactForm}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
                Auto-fill Contact Form &amp; Calculate Borrowing Capacity
              </button>

              <a
                href={mailtoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-50 px-6 py-2.5 text-sm font-semibold text-emerald-700 no-underline transition hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
              >
                <Mail className="h-4 w-4" />
                Forward via Email App (${businessEmail})
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

