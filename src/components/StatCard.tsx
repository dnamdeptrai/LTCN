import type { ReactNode } from 'react'

type Props = {
  label: string
  value: string
  icon: ReactNode
  tone: string
  footnote: string
}

export function StatCard({ label, value, icon, tone, footnote }: Props) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon ${tone}`}>{icon}</span>
      </div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-footnote">{footnote}</span>
    </article>
  )
}
