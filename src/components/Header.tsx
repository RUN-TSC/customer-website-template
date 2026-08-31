import { useState, useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { businessName, businessTagline, logoPath } from '#/config/brand'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact' },
  { to: '/login', label: 'Client Login' },
]

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen])

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--header-bg)] px-4 backdrop-blur-lg">
      <nav className="page-wrap flex items-center gap-x-3 gap-y-2 py-3 sm:py-4">
        <h2 className="m-0 flex-shrink-0 tracking-tight">
          <Link
            to="/"
            className="group inline-flex items-center gap-2.5 rounded-2xl border border-[var(--chip-line)] bg-[var(--chip-bg)] px-3 py-1.5 no-underline shadow-[0_8px_24px_rgba(30,90,72,0.08)] transition-all hover:border-emerald-500/50 sm:px-4 sm:py-2"
          >
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-emerald-600/40 bg-emerald-950/20 shadow-xs sm:h-9 sm:w-9">
              <img
                src={logoPath}
                alt={`${businessName} logo`}
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-110"
              />
            </span>
            <span className="flex flex-col text-left leading-tight">
              <span className="text-xs sm:text-sm font-extrabold tracking-wider text-[var(--sea-ink)] uppercase">
                {businessName}
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold text-[var(--sea-ink)] opacity-90">
                {businessTagline}
              </span>
            </span>
          </Link>
        </h2>

        <div className="hidden flex-1 items-center justify-center gap-x-4 gap-y-1 text-sm font-semibold md:flex">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="nav-link"
              activeProps={{ className: 'nav-link is-active' }}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/contact"
            className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white shadow transition hover:bg-emerald-700 md:inline-flex no-underline"
          >
            Get in touch
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className="inline-flex cursor-pointer items-center justify-center rounded-full p-2 text-[var(--sea-ink)] transition hover:bg-[var(--link-bg-hover)] md:hidden"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {isOpen && (
        <div
          id="mobile-menu"
          className="absolute left-0 right-0 top-full -mx-4 z-50 border-b border-[var(--line)] bg-[var(--surface-strong)] px-4 py-4 shadow-[0_8px_24px_rgba(30,90,72,0.08)] backdrop-blur-lg md:hidden"
        >
          <div className="page-wrap flex flex-col gap-1 text-base font-semibold">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="nav-link block rounded-lg px-3 py-2.5 transition hover:bg-[var(--link-bg-hover)]"
                activeProps={{
                  className:
                    'nav-link is-active block rounded-lg px-3 py-2.5 transition hover:bg-[var(--link-bg-hover)]',
                }}
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className="mt-2 block w-full rounded-full bg-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-white no-underline transition hover:bg-emerald-700"
            >
              Get in touch
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
