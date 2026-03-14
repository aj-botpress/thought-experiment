import type { YearMetrics } from '../simulation/types'

interface Props {
  metrics: YearMetrics | null
  visible: boolean
}

const TOOLTIPS: Record<string, string> = {
  'Gini': 'Measures inequality from 0 (perfect equality) to 1 (one person has everything). Scandinavia ≈ 0.25, US ≈ 0.40, South Africa ≈ 0.63.',
  'R²': 'How much of wealth variation is explained by talent. 1.0 = pure meritocracy, 0 = talent has no predictive power.',
  'Top 1%': 'Share of all wealth held by the richest 1%. In a perfectly equal world this would be 1%. The US is around 30%.',
  'Median': 'The wealth of the person in the exact middle — half are richer, half are poorer. More representative than the mean.',
  'Mean / Med': 'How far the average is pulled above the typical outcome. A ratio of 1 means symmetric distribution. Higher values signal extreme wealth at the top skewing the average.',
}

export function MetricsBar({ metrics, visible }: Props) {
  if (!metrics || !visible) return null

  const items = [
    { label: 'Gini', value: metrics.gini.toFixed(3) },
    { label: 'R²', value: (metrics.talentWealthCorrelation ** 2).toFixed(3) },
    { label: 'Top 1%', value: `${(metrics.top1Share * 100).toFixed(1)}%` },
    { label: 'Median', value: formatWealth(metrics.medianWealth) },
    { label: 'Mean / Med', value: `${(metrics.meanWealth / metrics.medianWealth).toFixed(1)}×` },
  ]

  return (
    <div className="metrics-bar">
      {items.map(item => (
        <div key={item.label} className="metric" data-tooltip={TOOLTIPS[item.label]}>
          <span className="metric-label">{item.label}<span className="metric-hint">?</span></span>
          <span className="metric-value">{item.value}</span>
        </div>
      ))}
    </div>
  )
}

function formatWealth(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}K`
  return v.toFixed(0)
}
