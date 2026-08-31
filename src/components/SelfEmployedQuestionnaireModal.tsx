import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { X, ArrowRight, ArrowLeft, CheckCircle, Mail, Building } from 'lucide-react'
import { businessEmail, businessName } from '#/config/brand'

interface SelfEmployedQuestionnaireModalProps {
  isOpen: boolean
  onClose: () => void
}

type Answers = {
  abnTenure: string
  entityStructure: string
  docType: string
  turnover: string
  additionalInfo: string
}

export function SelfEmployedQuestionnaireModal({ isOpen, onClose }: SelfEmployedQuestionnaireModalProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState<Answers>({
    abnTenure: '',
    entityStructure: '',
    docType: '',
    turnover: '',
    additionalInfo: '',
  })

  if (!isOpen) return null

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

  const setAnswerAndNext = (key: keyof Answers, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }))
    if (step < 5) {
      setStep(step + 1)
    } else {
      setStep(6)
    }
  }

  const formattedSummary = `Self-Employed Questionnaire Details:
• ABN & GST Active Length: ${answers.abnTenure.trim() || 'Prefer not to say'}
• Business Entity Structure: ${answers.entityStructure.trim() || 'Prefer not to say'}
• Income Verification Docs Available: ${answers.docType.trim() || 'Prefer not to say'}
• Estimated Annual Turnover / Profit: ${answers.turnover.trim() || 'Prefer not to say'}
• Additional Information: ${answers.additionalInfo.trim() || 'No thanks'}`

  const mailtoUrl = `mailto:${businessEmail}?subject=${encodeURIComponent(
    'Self-Employed Questionnaire - ${businessName}',
  )}&body=${encodeURIComponent(formattedSummary)}`

  const handleGoToContactForm = () => {
    onClose()
    navigate({
      to: '/contact',
      search: {
        service: 'low-doc',
        message: formattedSummary,
      },
    })
  }

  const resetAndClose = () => {
    setStep(1)
    setAnswers({
      abnTenure: '',
      entityStructure: '',
      docType: '',
      turnover: '',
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
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Progress Bar */}
        {step <= 5 && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-600 mb-2">
              <span className="flex items-center gap-1.5">
                <Building className="h-4 w-4" />
                Self-Employed / Low-Doc Questionnaire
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

        {/* Question 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
              1. How long have your ABN and GST registration been active?
            </h2>
            <p className="text-sm text-[var(--sea-ink-soft)]">
              Lenders set minimum ABN tenure thresholds starting from 6 months.
            </p>

            <div className="grid grid-cols-3 gap-2 pb-1">
              {['Under 1 Year', '1 - 2 Years', '2+ Years'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswerAndNext('abnTenure', opt)}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 text-xs font-semibold text-zinc-700 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-emerald-950/40 cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Or type exact tenure (e.g. ABN 3 yrs, GST 1 yr)..."
              value={answers.abnTenure}
              onChange={(e) => setAnswers({ ...answers, abnTenure: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleNext()
              }}
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAnswerAndNext('abnTenure', 'Prefer not to say')}
                className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
              >
                Prefer not to say
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Question 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
              2. What is your business entity structure?
            </h2>
            <p className="text-sm text-[var(--sea-ink-soft)]">
              Helps us match you with prime or specialist Alt-Doc policies.
            </p>

            <div className="grid grid-cols-3 gap-2 pb-1">
              {['Sole Trader', 'Company / Trust', 'Partnership'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswerAndNext('entityStructure', opt)}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 text-xs font-semibold text-zinc-700 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-emerald-950/40 cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Or type details..."
              value={answers.entityStructure}
              onChange={(e) => setAnswers({ ...answers, entityStructure: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleNext()
              }}
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAnswerAndNext('entityStructure', 'Prefer not to say')}
                className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Question 3 */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
              3. What documentation can you provide for income verification?
            </h2>
            <p className="text-sm text-[var(--sea-ink-soft)]">
              Low-doc options allow verification via accountant declaration, BAS, or bank statements.
            </p>

            <div className="grid grid-cols-2 gap-2 pb-1">
              {[
                'Accountant Letter',
                '6 Months BAS',
                '6 Months Bank Statements',
                'Full Tax Returns',
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswerAndNext('docType', opt)}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 text-xs font-semibold text-zinc-700 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-emerald-950/40 cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Or type custom docs..."
              value={answers.docType}
              onChange={(e) => setAnswers({ ...answers, docType: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleNext()
              }}
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAnswerAndNext('docType', 'Prefer not to say')}
                className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Question 4 */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
              4. What is your estimated annual gross business turnover or net profit?
            </h2>
            <p className="text-sm text-[var(--sea-ink-soft)]">
              Approximate revenue helps determine policy tiering.
            </p>
            <input
              type="text"
              placeholder="e.g. $320,000 turnover / $180,000 net profit"
              value={answers.turnover}
              onChange={(e) => setAnswers({ ...answers, turnover: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleNext()
              }}
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
              autoFocus
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAnswerAndNext('turnover', 'Prefer not to say')}
                className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Question 5 */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[var(--sea-ink)] sm:text-2xl">
              5. Is there any other information you would like to provide to help ${businessName} understand your requirements?
            </h2>
            <p className="text-sm text-[var(--sea-ink-soft)]">
              Mention cash out goals, commercial property, debt consolidation, or partner income.
            </p>
            <textarea
              rows={3}
              placeholder="e.g. Refinancing business loan, expanding operations, need fast turnarounds..."
              value={answers.additionalInfo}
              onChange={(e) => setAnswers({ ...answers, additionalInfo: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
              autoFocus
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAnswerAndNext('additionalInfo', 'No thanks')}
                className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
              >
                No thanks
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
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
                Questionnaire Complete!
              </h2>
            </div>

            <p className="text-sm text-[var(--sea-ink-soft)]">
              We have compiled your self-employed loan details below. You can auto-fill the contact form or forward directly via your email app to <strong>${businessEmail}</strong>.
            </p>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs font-mono text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed">
              {formattedSummary}
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleGoToContactForm}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
                Auto-fill Contact Form &amp; Request Callback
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
