import { createFileRoute, Link } from '@tanstack/react-router'
import { Home, TrendingUp, Building, Hammer, Layers, FileText, UserCheck, Briefcase } from 'lucide-react'

export const Route = createFileRoute('/services')({
  component: Services,
})

function Services() {
  const services = [
    {
      icon: <UserCheck className="h-6 w-6 text-emerald-600" />,
      title: 'Standard & PAYG Home Loans',
      description:
        'Designed for salaried employees. We package your payslips, overtime, allowances, and bonuses to maximize your borrowing power with Australia\'s leading banks.',
      href: '/payg-loans',
    },
    {
      icon: <Home className="h-6 w-6 text-emerald-600" />,
      title: 'Low-Doc Home Loans',
      description:
        'Designed for self-employed borrowers who do not have the latest tax returns. We use bank statements, BAS, or accountant declarations to verify income.',
      href: '/low-doc-loans',
    },
    {
      icon: <TrendingUp className="h-6 w-6 text-emerald-600" />,
      title: 'Refinancing & Sharp Rates',
      description:
        'Switch to a sharper rate, escape uncompetitive legacy loan buffers, or unlock equity. We negotiate aggressively across 30+ lenders to reduce your repayments.',
      href: '/refinance',
    },
    {
      icon: <Hammer className="h-6 w-6 text-emerald-600" />,
      title: 'Construction & Building Finance',
      description:
        'Specialist progress-draw funding for residential owner-occupier builds, investment properties, knock-down rebuilds, multi-unit projects, and commercial construction.',
      href: '/contact',
    },
    {
      icon: <Layers className="h-6 w-6 text-emerald-600" />,
      title: 'Debt Consolidation',
      description:
        'Roll high-interest credit cards, personal loans, or multiple mortgages into a single, low-rate home loan to slash monthly repayments and simplify your household bills.',
      href: '/contact',
    },
    {
      icon: <Building className="h-6 w-6 text-emerald-600" />,
      title: 'Investment Loans',
      description:
        'Structuring finance for residential and commercial property portfolios, including interest-only terms and line-of-credit equity facilities.',
      href: '/contact',
    },
    {
      icon: <Briefcase className="h-6 w-6 text-emerald-600" />,
      title: 'Commercial Property Loans',
      description:
        'Commercial buyouts, development funding, and freehold industrial/warehouse acquisitions from $300,000.',
      href: '/contact',
    },
    {
      icon: <FileText className="h-6 w-6 text-emerald-600" />,
      title: 'Alt-Doc & Lease-Doc',
      description:
        'Flexible income verification for contractors, freelancers, and companies with seasonal cash flow. Lease-Doc for commercial property investors.',
      href: '/contact',
    },
  ]

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">What we offer</p>
        <h1 className="display-title mb-3 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Lending solutions for every stage.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          Whether you are a PAYG salaried employee or a self-employed business owner, we help
          Australian property buyers secure finance tailored to their unique income profile.
          Property transactions from $300,000.
        </p>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <article key={service.title} className="island-shell rounded-2xl p-5">
            <div className="mb-3">{service.icon}</div>
            <h2 className="mb-2 text-lg font-semibold text-[var(--sea-ink)]">
              {service.title}
            </h2>
            <p className="m-0 mb-4 text-sm text-[var(--sea-ink-soft)]">
              {service.description}
            </p>
            <Link
              to={service.href}
              className="text-sm font-semibold text-emerald-600 no-underline hover:underline"
            >
              Learn more
            </Link>
          </article>
        ))}
      </section>
    </main>
  )
}
