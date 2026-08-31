import {
  businessName,
  principalName,
  creditRepNumber,
  aclNumber,
  aggregatorName,
} from '#/config/brand'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t border-[var(--line)] px-4 pb-14 pt-10 text-[var(--sea-ink-soft)]">
      <div className="page-wrap flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <p className="m-0 text-sm">
          &copy; {year} {businessName}. All rights reserved.
        </p>
        <p className="island-kicker m-0">
          Credit Representative #{creditRepNumber} | ACL #{aclNumber}
        </p>
      </div>
      <div className="page-wrap mt-6 space-y-2.5 text-center text-xs text-[var(--sea-ink-soft)] sm:text-left">
        <p className="m-0 leading-relaxed">
          <strong className="font-semibold text-[var(--sea-ink)]">Licensing:</strong> {businessName} is a trading name. Credit services are provided by {principalName} (Credit Representative #{creditRepNumber}), an authorized Credit Representative of {aggregatorName} (ACL #{aclNumber}).
        </p>
        <p className="m-0 leading-relaxed">
          <strong className="font-semibold text-[var(--sea-ink)]">Disclaimer &amp; Warning:</strong> Information is general advice only. Lending criteria, fees, and rates are subject to change. <strong className="font-semibold text-[var(--sea-ink)]">WARNING:</strong> Comparison rates are calculated for a secured loan of $150,000 over 25 years. Different amounts and terms will result in different comparison rates. Fees, redraws, or fee waivers are not included but may alter the total loan cost.
        </p>
      </div>
    </footer>
  )
}
