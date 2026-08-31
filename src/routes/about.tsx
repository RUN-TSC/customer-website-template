import { createFileRoute } from '@tanstack/react-router'
import {
  businessName,
  principalName,
  principalBio,
  principalPhotoPath,
  creditRepNumber,
  aclNumber,
  aggregatorName,
} from '#/config/brand'

export const Route = createFileRoute('/about')({
  component: About,
})

function About() {
  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">About {businessName}</p>
        <h1 className="display-title mb-3 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Boutique broking for business owners and property investors.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          {businessName} is a boutique finance broking firm operating under the
          {aggregatorName} network. We deliver tailored residential and commercial
          property lending solutions for transactions starting at $300,000. Our focus
          is on self-employed professionals, mortgage prisoners, complex investors, and
          PAYG employees seeking the absolute best home loan rate.
        </p>
        <p className="mt-4 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          Whether you are refinancing an existing loan, buying your first home, or
          expanding a residential or commercial portfolio, we work with a 30+ lender
          panel of prime banks and specialist non-banks to find the right structure.
        </p>
      </section>

      <section className="mt-8 flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-col gap-4 sm:flex-1">
          <section className="island-shell rounded-2xl p-6">
            <h2 className="mb-3 text-xl font-semibold text-[var(--sea-ink)]">
              Meet {principalName}
            </h2>
            <p className="m-0 text-sm leading-7 text-[var(--sea-ink-soft)]">
              {principalBio}
            </p>
          </section>
          <section className="island-shell flex flex-1 flex-col justify-center rounded-2xl p-6">
            <h2 className="mb-3 text-xl font-semibold text-[var(--sea-ink)]">
              Our market focus
            </h2>
            <ul className="m-0 list-disc space-y-4 pl-5 text-sm font-semibold leading-7 text-[var(--sea-ink-soft)]">
              <li>Self-employed, Alt-Doc & Lease-Doc borrowers</li>
              <li>Mortgage prisoners trapped in uncompetitive legacy rates</li>
              <li>Complex residential and commercial investors</li>
              <li>Community and corporate network originations</li>
            </ul>
          </section>
        </div>
        <section className="island-shell overflow-hidden rounded-2xl p-0 sm:flex-1">
          <img
            src={principalPhotoPath}
            alt={`${principalName}, Principal Broker of ${businessName}`}
            className="aspect-[2/3] w-full object-cover object-top sm:aspect-auto sm:h-full"
          />
        </section>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ['Our mission', 'To provide tailored residential and commercial property lending solutions through a diversified multi-lender panel, building generational client wealth and enduring referral partnerships.'],
          ['Our approach', 'One-on-one consultations, tailored lender shortlists, and clear communication at every step.'],
          ['Licensing & compliance', `${businessName} is a trading name. Credit services are provided by ${principalName} (Credit Representative #${creditRepNumber}), an authorized Credit Representative of ${aggregatorName} (ACL #${aclNumber}). Full Best Interests Duty and responsible lending compliance.`],
        ].map(([title, text]) => (
          <article key={title} className="island-shell rounded-2xl p-5">
            <h2 className="mb-2 text-lg font-semibold text-[var(--sea-ink)]">{title}</h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{text}</p>
          </article>
        ))}
      </section>
    </main>
  )
}
