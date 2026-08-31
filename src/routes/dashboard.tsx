import { useEffect, useState } from 'react'
import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { getUserFn, logoutFn } from '#/server/auth'
import {
  getProfileFn,
  updateProfileFn,
  getApplicationFn,
  saveApplicationFn,
  getDocumentsFn,
  saveDocumentFn,
  deleteDocumentFn,
  getDocumentUploadUrlFn,
} from '#/server/dashboard'
import { getSupabaseBrowserClient } from '#/lib/supabase/client'
import { getDocumentBucket } from '#/lib/supabase/schema'
import { Save, Loader2, Upload, FileText, Trash2, User, Briefcase, FileUp } from 'lucide-react'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: async () => {
    const user = await getUserFn()
    if (!user) {
      throw redirect({ to: '/login' })
    }
    return { user }
  },
  component: Dashboard,
})

const employmentOptions = [
  { value: 'sole_trader', label: 'Sole trader' },
  { value: 'company', label: 'Company / Pty Ltd' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'contractor', label: 'Contractor' },
  { value: 'trust', label: 'Trust' },
  { value: 'other', label: 'Other' },
]

const loanTypeOptions = [
  { value: 'refinance', label: 'Refinance & Sharp Rates' },
  { value: 'new_mortgage', label: 'New mortgage / Purchase' },
  { value: 'construction', label: 'Construction & Building' },
  { value: 'debt_consolidation', label: 'Debt consolidation' },
  { value: 'investment', label: 'Investment loan' },
  { value: 'commercial', label: 'Commercial property loan' },
  { value: 'other', label: 'Other' },
]

const propertyPurposeOptions = [
  { value: 'owner_occupied', label: 'Owner occupied' },
  { value: 'investment', label: 'Investment' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'other', label: 'Other' },
]

function Dashboard() {
  const router = useRouter()
  const { user } = Route.useRouteContext()
  const logout = useServerFn(logoutFn)
  const getProfile = useServerFn(getProfileFn)
  const updateProfile = useServerFn(updateProfileFn)
  const getApplication = useServerFn(getApplicationFn)
  const saveApplication = useServerFn(saveApplicationFn)
  const getDocuments = useServerFn(getDocumentsFn)
  const saveDocument = useServerFn(saveDocumentFn)
  const deleteDocument = useServerFn(deleteDocumentFn)
  const getUploadUrl = useServerFn(getDocumentUploadUrlFn)

  const [profile, setProfile] = useState<Record<string, string | null> | null>(null)
  const [application, setApplication] = useState<Record<string, string | number | null> | null>(null)
  const [documents, setDocuments] = useState<Array<Record<string, string | number | null>>>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    async function load() {
      const [p, a, d] = await Promise.all([
        getProfile(),
        getApplication(),
        getDocuments(),
      ])
      setProfile(p ?? {
        full_name: user.fullName ?? '',
        email: user.email ?? '',
        phone: '',
        address: '',
        date_of_birth: '',
        abn: '',
        company_name: '',
        employment_status: '',
      })
      setApplication(a ?? {
        id: '',
        loan_type: '',
        loan_amount: '',
        property_value: '',
        property_address: '',
        property_purpose: '',
        current_lender: '',
        employment_type: '',
        annual_income: '',
        notes: '',
      })
      setDocuments(d ?? [])
      setLoading(false)
    }
    load()
  }, [getProfile, getApplication, getDocuments, user])

  const handleLogout = async () => {
    await logout()
    await router.invalidate()
    router.navigate({ to: '/' })
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setProfile((prev) => prev ? ({ ...prev, [name]: value }) : prev)
  }

  const handleApplicationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setApplication((prev) => prev ? ({ ...prev, [name]: value }) : prev)
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving('profile')
    setMessage(null)
    const result = await updateProfile({
      data: {
        fullName: (profile?.full_name as string) ?? '',
        email: (profile?.email as string) ?? '',
        phone: (profile?.phone as string) ?? '',
        address: (profile?.address as string) ?? '',
        dateOfBirth: (profile?.date_of_birth as string) ?? '',
        abn: (profile?.abn as string) ?? '',
        companyName: (profile?.company_name as string) ?? '',
        employmentStatus: (profile?.employment_status as string) ?? '',
      },
    })
    setSaving(null)
    setMessage(result.success ? 'Profile saved.' : result.error)
  }

  const handleSaveApplication = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving('application')
    setMessage(null)
    const result = await saveApplication({
      data: {
        id: (application?.id as string) || undefined,
        loanType: (application?.loan_type as string) ?? '',
        loanAmount: String(application?.loan_amount ?? ''),
        propertyValue: String(application?.property_value ?? ''),
        propertyAddress: (application?.property_address as string) ?? '',
        propertyPurpose: (application?.property_purpose as string) ?? '',
        currentLender: (application?.current_lender as string) ?? '',
        employmentType: (application?.employment_type as string) ?? '',
        annualIncome: String(application?.annual_income ?? ''),
        notes: (application?.notes as string) ?? '',
      },
    })
    setSaving(null)
    if (result.success && result.id) {
      setApplication((prev) => prev ? ({ ...prev, id: result.id }) : prev)
      setMessage('Application saved.')
    } else {
      setMessage(result.error ?? 'Could not save application.')
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setMessage(null)

    try {
      const urlResult = await getUploadUrl()
      if (!urlResult.success || !urlResult.signedUrl || !urlResult.token || !urlResult.path) {
        throw new Error(urlResult.error ?? 'Could not get upload URL')
      }

      const supabase = getSupabaseBrowserClient()
      const { error } = await supabase.storage
        .from(getDocumentBucket())
        .uploadToSignedUrl(urlResult.path, urlResult.token, file, {
          contentType: file.type,
        })

      if (error) throw new Error(error.message)

      const saveResult = await saveDocument({
        data: {
          name: file.name,
          storagePath: urlResult.path,
          mimeType: file.type,
          size: file.size,
        },
      })

      if (!saveResult.success) throw new Error(saveResult.error ?? 'Could not save document')

      const updated = await getDocuments()
      setDocuments(updated)
      setMessage('Document uploaded.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteDocument = async (id: string, storagePath: string) => {
    setSaving(`doc-${id}`)
    setMessage(null)
    const result = await deleteDocument({ data: { id, storagePath } })
    setSaving(null)
    if (result.success) {
      setDocuments((prev) => prev.filter((d) => d.id !== id))
      setMessage('Document deleted.')
    } else {
      setMessage(result.error ?? 'Could not delete document')
    }
  }

  const inputClass =
    'w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950'

  const labelClass = 'block text-sm font-semibold text-[var(--sea-ink)]'

  if (loading) {
    return (
      <main className="page-wrap px-4 py-12">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </main>
    )
  }

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="island-kicker mb-2">Client Dashboard</p>
            <h1 className="display-title mb-3 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
              Welcome, {user.fullName || user.email}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-[var(--sea-ink)] transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Log out
          </button>
        </div>

        {message && (
          <p className={`mt-4 text-sm ${message.includes('saved') || message.includes('uploaded') || message.includes('deleted') ? 'text-emerald-600' : 'text-red-500'}`}>
            {message}
          </p>
        )}

        <div className="mt-8 grid gap-8">
          <section className="rounded-2xl bg-zinc-50 p-5 dark:bg-zinc-900">
            <div className="mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-semibold text-[var(--sea-ink)]">Client details</h2>
            </div>
            <form onSubmit={handleSaveProfile} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Full name</label>
                <input name="full_name" value={(profile?.full_name as string) ?? ''} onChange={handleProfileChange} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input name="email" type="email" value={(profile?.email as string) ?? ''} onChange={handleProfileChange} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Phone</label>
                <input name="phone" value={(profile?.phone as string) ?? ''} onChange={handleProfileChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Date of birth</label>
                <input name="date_of_birth" type="date" value={(profile?.date_of_birth as string) ?? ''} onChange={handleProfileChange} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Address</label>
                <input name="address" value={(profile?.address as string) ?? ''} onChange={handleProfileChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>ABN</label>
                <input name="abn" value={(profile?.abn as string) ?? ''} onChange={handleProfileChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Company name</label>
                <input name="company_name" value={(profile?.company_name as string) ?? ''} onChange={handleProfileChange} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Employment status</label>
                <select name="employment_status" value={(profile?.employment_status as string) ?? ''} onChange={handleProfileChange} className={inputClass}>
                  <option value="">Select...</option>
                  {employmentOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving === 'profile'}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {saving === 'profile' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save profile
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-2xl bg-zinc-50 p-5 dark:bg-zinc-900">
            <div className="mb-4 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-semibold text-[var(--sea-ink)]">Application details</h2>
            </div>
            <form onSubmit={handleSaveApplication} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Loan type</label>
                <select name="loan_type" value={(application?.loan_type as string) ?? ''} onChange={handleApplicationChange} className={inputClass} required>
                  <option value="">Select...</option>
                  {loanTypeOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Loan amount</label>
                <input name="loan_amount" type="number" min="0" value={(application?.loan_amount as string) ?? ''} onChange={handleApplicationChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Property value</label>
                <input name="property_value" type="number" min="0" value={(application?.property_value as string) ?? ''} onChange={handleApplicationChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Property purpose</label>
                <select name="property_purpose" value={(application?.property_purpose as string) ?? ''} onChange={handleApplicationChange} className={inputClass}>
                  <option value="">Select...</option>
                  {propertyPurposeOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Property address</label>
                <input name="property_address" value={(application?.property_address as string) ?? ''} onChange={handleApplicationChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Current lender</label>
                <input name="current_lender" value={(application?.current_lender as string) ?? ''} onChange={handleApplicationChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Employment type</label>
                <input name="employment_type" value={(application?.employment_type as string) ?? ''} onChange={handleApplicationChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Annual income</label>
                <input name="annual_income" type="number" min="0" value={(application?.annual_income as string) ?? ''} onChange={handleApplicationChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Application status</label>
                <input value={(application?.status as string) || 'Draft'} disabled className={inputClass + ' opacity-60'} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Notes</label>
                <textarea name="notes" rows={3} value={(application?.notes as string) ?? ''} onChange={handleApplicationChange} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving === 'application'}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {saving === 'application' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save application
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-2xl bg-zinc-50 p-5 dark:bg-zinc-900">
            <div className="mb-4 flex items-center gap-2">
              <FileUp className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-semibold text-[var(--sea-ink)]">Documents</h2>
            </div>
            <p className="mb-4 text-sm text-[var(--sea-ink-soft)]">
              Upload PDFs, images, or Word documents. Max 10MB per file.
            </p>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-emerald-600 px-5 py-2.5 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload document'}
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <div className="mt-6 space-y-3">
              {documents.length === 0 && (
                <p className="text-sm text-[var(--sea-ink-soft)]">No documents uploaded yet.</p>
              )}
              {documents.map((doc) => (
                <div
                  key={doc.id as string}
                  className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-800"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText className="h-5 w-5 flex-shrink-0 text-emerald-600" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--sea-ink)]">{doc.name as string}</p>
                      <p className="text-xs text-[var(--sea-ink-soft)]">
                        {doc.mime_type as string} · {Math.round((doc.size as number) / 1024)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDocument(doc.id as string, doc.storage_path as string)}
                    disabled={saving === `doc-${doc.id}`}
                    className="rounded-full p-2 text-red-600 transition hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
                  >
                    {saving === `doc-${doc.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  )
}
