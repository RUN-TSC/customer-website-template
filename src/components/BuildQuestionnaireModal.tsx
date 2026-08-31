import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { X, ArrowRight, ArrowLeft, CheckCircle, Mail, Hammer } from 'lucide-react'
import { businessEmail, businessName } from '#/config/brand'

interface BuildQuestionnaireModalProps {
  isOpen: boolean
  onClose: () => void
}

type Answers = {
  buildType: string
  landStatus: string
  budget: string
  builderStatus: string
  additionalInfo: string
}

export function BuildQuestionnaireModal({ isOpen, onClose }: BuildQuestionnaireModalProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState<Answers>({
    buildType: '',
    landStatus: '',
    budget: '',
    builderStatus: '',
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

  const formattedSummary = `Construction & Build Questionnaire Details:
• Project Type: ${answers.buildType.trim() || 'Not specified'}
• Land Status: ${answers.landStatus.trim() || 'Not specified'}
• Estimated Construction Cost: ${answers.budget.trim() || 'Not specified'}
• Builder & Plans Status: ${answers.builderStatus.trim() || 'Not specified'}
• Additional Notes: ${answers.additionalInfo.trim() || 'No additional notes'}`

  const mailtoUrl = `mailto:${businessEmail}?subject=${encodeURIComponent(
    `Construction Loan Enquiry - ${businessName}`,
  )}&body=${encodeURIComponent(formattedSummary)}`

  const handleGoToContactForm = () => {
    onClose()
    navigate({
      to: '/contact',
      search: {
        service: 'construction',
        message: formattedSummary,
      },
    })
  }

  const resetAndClose = () => {
    setStep(1)
    setAnswers({
      buildType: '',
      landStatus: '',
      budget: '',
      builderStatus: '',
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
            <Hammer className="h-3.5 w-3.5" />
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

        {/* STEP 1: Construction Type */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--sea-ink)] sm:text-xl">
                What type of build are you planning?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                Select the project type for your construction finance.
              </p>
            </div>
            <div className="grid gap-2 pt-2">
              {[
                { label: 'Residential Home (Owner-Occupier)', value: 'Residential Home (Owner-Occupier)' },
                { label: 'Residential Investment Build', value: 'Residential Investment Build' },
                { label: 'Knock-down Rebuild / Major Renovation', value: 'Knock-down Rebuild / Major Renovation' },
                { label: 'Commercial Build / Development', value: 'Commercial Build / Development' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAnswerAndNext('buildType', opt.value)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${
                    answers.buildType === opt.value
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

        {/* STEP 2: Land Status */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--sea-ink)] sm:text-xl">
                What is the current status of the land?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                Tell us about the property or land site.
              </p>
            </div>
            <div className="grid gap-2 pt-2">
              {[
                { label: 'I already own the land', value: 'Already own land' },
                { label: 'House & Land package (looking to buy both)', value: 'House & Land package' },
                { label: 'Land is under contract / settled soon', value: 'Land under contract' },
                { label: 'Existing property (knock-down or extend)', value: 'Existing property (knock-down/renovation)' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAnswerAndNext('landStatus', opt.value)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${
                    answers.landStatus === opt.value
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

        {/* STEP 3: Construction Budget */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--sea-ink)] sm:text-xl">
                What is the estimated construction cost?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                Approximate build contract amount (excluding land if already owned).
              </p>
            </div>
            <div className="grid gap-2 pt-2">
              {[
                { label: 'Under $400,000', value: 'Under $400,000' },
                { label: '$400,000 – $750,000', value: '$400,000 - $750,000' },
                { label: '$750,000 – $1,500,000', value: '$750,000 - $1,500,000' },
                { label: '$1,500,000+', value: '$1,500,000+' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAnswerAndNext('budget', opt.value)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${
                    answers.budget === opt.value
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

        {/* STEP 4: Builder & Plans Status */}
        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--sea-ink)] sm:text-xl">
                Where are you at with builders & plans?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                Lenders require fixed-price building contracts or quotes for progress draws.
              </p>
            </div>
            <div className="grid gap-2 pt-2">
              {[
                { label: 'Fixed price building contract signed', value: 'Fixed price contract signed' },
                { label: 'Have plans & currently comparing builder quotes', value: 'Plans ready, comparing quotes' },
                { label: 'Architectural / Council approval stage', value: 'In planning / DA approval stage' },
                { label: 'Owner-builder / Commercial development', value: 'Owner builder / commercial development' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAnswerAndNext('builderStatus', opt.value)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${
                    answers.builderStatus === opt.value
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
                Any additional notes or questions?
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                Optional: Tell us about timeline, deposit/equity available, or special build requirements.
              </p>
            </div>
            <textarea
              rows={3}
              value={answers.additionalInfo}
              onChange={(e) => setAnswers({ ...answers, additionalInfo: e.target.value })}
              placeholder="e.g. Planning to start in 3 months, have $200k equity in current property..."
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
                Your Construction Scenario is Ready
              </h3>
              <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
                We will match your build with top construction lenders offering flexible progress draw terms.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-strong,#f8fafc)] p-4 text-xs sm:text-sm dark:bg-zinc-800/50 space-y-1.5">
              <p className="font-semibold text-[var(--sea-ink)]">Project Summary:</p>
              <p className="text-[var(--sea-ink-soft)]"><strong className="text-[var(--sea-ink)]">Type:</strong> {answers.buildType || 'Not specified'}</p>
              <p className="text-[var(--sea-ink-soft)]"><strong className="text-[var(--sea-ink)]">Land:</strong> {answers.landStatus || 'Not specified'}</p>
              <p className="text-[var(--sea-ink-soft)]"><strong className="text-[var(--sea-ink)]">Build Budget:</strong> {answers.budget || 'Not specified'}</p>
              <p className="text-[var(--sea-ink-soft)]"><strong className="text-[var(--sea-ink)]">Stage:</strong> {answers.builderStatus || 'Not specified'}</p>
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
