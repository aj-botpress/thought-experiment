import { useState, type ReactNode } from 'react'

interface Props {
  title: string
  subtitle: string
  guide: string
  children: ReactNode
}

export function ChartCard({ title, subtitle, guide, children }: Props) {
  const [showGuide, setShowGuide] = useState(false)

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <div>
          <h3 className="chart-title">{title}</h3>
          <p className="chart-subtitle">{subtitle}</p>
        </div>
        <button
          className={`guide-toggle ${showGuide ? 'active' : ''}`}
          onClick={() => setShowGuide(s => !s)}
          aria-expanded={showGuide}
          aria-label="How to read this chart"
        >
          <span className="guide-toggle-icon">?</span>
          <span className="guide-toggle-label">{showGuide ? 'Hide guide' : 'How to read'}</span>
        </button>
      </div>
      {showGuide && (
        <div className="chart-guide">
          {guide}
        </div>
      )}
      {children}
    </div>
  )
}
