import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { signupFn } from '#/server/auth'

export const Route = createFileRoute('/signup')({
  component: Signup,
})

function Signup() {
  const router = useRouter()
  const signup = useServerFn(signupFn)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error' | 'success'>('idle')
  const [message, setMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    setStatus('submitting')
    setMessage(null)

    const result = await signup({
      data: {
        fullName: formData.get('fullName') as string,
        email: formData.get('email') as string,
        password: formData.get('password') as string,
      },
    })

    if (result.error) {
      setStatus('error')
      setMessage(result.message)
    } else {
      setStatus('success')
      setTimeout(() => {
        router.invalidate()
        router.navigate({ to: '/dashboard' })
      }, 1500)
    }
  }

  return (
    <main className="page-wrap flex min-h-[60vh] items-center justify-center px-4 py-12">
      <section className="island-shell w-full max-w-md rounded-2xl p-6 sm:p-8">
        <h1 className="display-title mb-2 text-3xl font-bold text-[var(--sea-ink)]">
          Create an account
        </h1>
        <p className="mb-6 text-sm text-[var(--sea-ink-soft)]">
          Sign up to track your application and securely upload documents.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="fullName" className="text-sm font-semibold text-[var(--sea-ink)]">
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              required
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="email" className="text-sm font-semibold text-[var(--sea-ink)]">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="password" className="text-sm font-semibold text-[var(--sea-ink)]">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          {message && (
            <p className="text-sm text-red-500">{message}</p>
          )}

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="w-full rounded-full bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {status === 'submitting' ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--sea-ink-soft)]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-emerald-600 hover:underline">
            Log in
          </Link>
        </p>
      </section>
    </main>
  )
}
