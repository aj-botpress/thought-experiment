import { useState, useRef, useEffect } from 'react'
import { DEFAULT_PARAMS, type SimulationParams } from './simulation/types'
import { useSimulation } from './hooks/useSimulation'
import { ScatterPlot } from './components/charts/ScatterPlot'
import { Distribution } from './components/charts/Distribution'
import { Trajectories } from './components/charts/Trajectories'
import { CorrelationDecay } from './components/charts/CorrelationDecay'
import { ConcentrationChart } from './components/charts/ConcentrationChart'
import { RankDisplacement } from './components/charts/RankDisplacement'
import { MetricsBar } from './components/MetricsBar'
import { Slider } from './components/controls/Slider'
import { PresetButtons } from './components/controls/PresetButtons'
import { ChartCard } from './components/ChartCard'
import './index.css'

const GUIDES = {
  scatter: `The horizontal axis shows each person's innate talent (fixed at birth), and the vertical axis shows their final wealth after 40 years on a logarithmic scale. Each dot is one of the 10,000 people — blue dots are regular individuals, gold dots are "ready" ones. The orange trend line traces the median wealth at each talent level. The R² value in the corner tells you how much of the wealth variation is explained by talent alone — 1.0 means talent perfectly predicts wealth, while values near 0 mean talent has almost no predictive power. In a pure meritocracy, dots form a tight upward curve. As you add luck, the cloud explodes vertically — people with the same talent end up with wildly different outcomes.`,

  distribution: `This histogram shows how wealth is spread across the entire population at the end of the simulation. The horizontal axis is wealth on a logarithmic scale (each tick mark represents a 10× increase). The height of each bar shows how many people ended up in that wealth range. The dashed orange line marks the median (the person in the exact middle), and the gray dashed line marks the mean (average). When these two lines are far apart, it means a few extremely wealthy individuals are pulling the average up. The Gini coefficient in the corner measures overall inequality — 0 means perfect equality, 1 means one person has everything.`,

  trajectories: `Each line traces one person's wealth over 40 years. The faint blue lines are a random sample of 200 people. The orange lines highlight the 5 wealthiest outcomes, and the red lines show the 5 poorest. In a pure meritocracy, paths fan out smoothly based on talent. With luck, you'll see dramatic divergence — paths cross, spike, and collapse. Watch for moments where a single lucky or unlucky year sends a trajectory veering off course. The vertical axis uses a log scale, so parallel lines represent the same growth rate.`,

  correlation: `This chart tracks R² — the fraction of wealth variation explained by talent — at each year of the simulation. It always starts near 1.0 (in year 1, talent is the dominant force). As time passes and luck events accumulate, R² typically declines. The steeper the decline, the faster luck is overwhelming talent as the primary driver of outcomes. If the line stays flat near 1.0, the system remains meritocratic. If it plunges toward 0, outcomes have become essentially random with respect to talent.`,

  concentration: `This chart shows what share of all wealth is held by the top slices of the population over time. The solid blue line tracks the top 1% share, and the dashed line tracks the top 10%. The faint reference line at the bottom shows the "fair share" — if wealth were distributed equally, the top 1% would hold exactly 1%. The further the lines rise above fair share, the more concentrated wealth has become. In a meritocracy, some concentration is expected (talent varies). With luck, concentration can reach extreme levels — a small group capturing a disproportionate share of all wealth.`,

  rank: `Each dot maps one person's talent percentile (horizontal) against their wealth percentile (vertical). The dashed diagonal line represents perfect meritocracy — where your talent rank exactly matches your wealth rank. Dots above the diagonal are "over-performers" (wealthier than their talent would predict), and dots below are "under-performers." In a pure meritocracy, all dots sit on the diagonal. As luck increases, the cloud spreads away from the line. Gold dots show ready individuals — look for whether they cluster above the diagonal, indicating that readiness helps people outperform their raw talent level.`,
}


function giniComparable(gini: number): string {
  if (gini < 0.25) return 'comparable to Scandinavian countries'
  if (gini < 0.35) return 'comparable to Western Europe'
  if (gini < 0.45) return 'comparable to the United States'
  if (gini < 0.55) return 'comparable to Brazil or Mexico'
  if (gini < 0.65) return 'comparable to South Africa'
  return 'exceeding any modern nation'
}

export default function App() {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS)
  const result = useSimulation(params)

  const heroRef = useRef<HTMLDivElement>(null)
  const [showMetrics, setShowMetrics] = useState(false)

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const observer = new IntersectionObserver(
      ([entry]) => setShowMetrics(!entry.isIntersecting),
      { threshold: 0 }
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  const update = (key: keyof SimulationParams, value: number) => {
    setParams(p => ({ ...p, [key]: value }))
  }

  const lastMetrics = result?.yearMetrics[result.yearMetrics.length - 1] ?? null
  const r2 = lastMetrics ? lastMetrics.talentWealthCorrelation ** 2 : 1

  return (
    <div className="app">
      <MetricsBar metrics={lastMetrics} visible={showMetrics} />

      {/* ── Hero ── */}
      <header className="hero" ref={heroRef}>
        <p className="hero-eyebrow">A Simulation Experiment</p>
        <h1 className="hero-title">The Architecture of Fortune</h1>
        <p className="hero-subtitle">
          How talent, luck, and readiness shape the distribution of wealth
          across 10,000 lives over 40 years.
        </p>
      </header>

      {/* ── Intro Prose ── */}
      <section className="prose-section">
        <p>
          Imagine 10,000 individuals entering the workforce. Each carries a fixed level of
          innate talent — their capacity to generate value — drawn from a normal distribution.
          No one starts with more or less than anyone else. The question is simple:
        </p>
        <p className="callout">
          If everyone starts equal, what determines who ends up on top?
        </p>
        <p>
          In the purest meritocracy, the answer is talent alone. Wealth compounds annually
          in proportion to ability — the more talented you are, the faster your wealth grows.
          After 40 years, the most talented individuals are the wealthiest, and the
          correlation between talent and outcomes is nearly perfect.
        </p>
        <p>
          But reality is messier. Use the controls below to introduce the forces that
          complicate this tidy picture.
        </p>
      </section>

      {/* ── Controls + Primary Charts ── */}
      <section className="main-panel">
        <div className="controls-column">
          <PresetButtons current={params} onChange={setParams} />

          <div className="control-group">
            <h3 className="control-group-title">Luck</h3>
            <Slider
              label="Events per year"
              value={params.luckEventsPerYear}
              min={0} max={20} step={1}
              onChange={v => update('luckEventsPerYear', v)}
              description="How many random shocks each person faces annually"
            />
            <Slider
              label="Magnitude"
              value={params.luckMagnitude}
              min={0} max={0.30} step={0.01}
              format={v => v.toFixed(2)}
              onChange={v => update('luckMagnitude', v)}
              description="How impactful each random event is"
            />
            <Slider
              label="Talent–luck coupling"
              value={params.talentLuckCoupling}
              min={0} max={1} step={0.05}
              format={v => v.toFixed(2)}
              onChange={v => update('talentLuckCoupling', v)}
              description="How much luck amplifies or diminishes talent"
            />
          </div>

          <div className="control-group">
            <h3 className="control-group-title">Readiness</h3>
            <Slider
              label="Population ready"
              value={params.readyPercent}
              min={0} max={100} step={1}
              format={v => `${v}%`}
              onChange={v => update('readyPercent', v)}
              description="Fraction prepared to capitalize on good luck"
            />
            <Slider
              label="Readiness boost"
              value={params.readinessBoost}
              min={1} max={5} step={0.1}
              format={v => `${v.toFixed(1)}×`}
              onChange={v => update('readinessBoost', v)}
              description="Upside amplification & downside buffer for the prepared"
            />
          </div>

          <div className="control-group">
            <h3 className="control-group-title">Simulation</h3>
            <Slider
              label="Seed"
              value={params.seed}
              min={1} max={999} step={1}
              onChange={v => update('seed', v)}
              description="Change to see a different random realization"
            />
          </div>
        </div>

        <div className="charts-column">
          <ChartCard
            title="Talent vs. Wealth"
            subtitle="Each dot is one life. Gold dots are &quot;ready&quot; individuals."
            guide={GUIDES.scatter}
          >
            {result && <ScatterPlot agents={result.agents} />}
          </ChartCard>
          <ChartCard
            title="Wealth Distribution"
            subtitle="Histogram of final wealth (log scale). Dashed lines mark median and mean."
            guide={GUIDES.distribution}
          >
            {result && <Distribution agents={result.agents} />}
          </ChartCard>
        </div>
      </section>

      {/* ── Narrative Interlude ── */}
      {result && (
        <section className="prose-section insight-prose">
          <p>
            With your current settings, talent explains{' '}
            <strong>{(r2 * 100).toFixed(1)}%</strong> of wealth variation.
            The Gini coefficient is <strong>{lastMetrics!.gini.toFixed(3)}</strong>,{' '}
            {giniComparable(lastMetrics!.gini)}.
            The top 1% holds <strong>{(lastMetrics!.top1Share * 100).toFixed(1)}%</strong>{' '}
            of all wealth.
          </p>
          {r2 < 0.5 && (
            <p className="callout">
              Talent now explains less than half of outcomes.
              The meritocratic ideal has broken down.
            </p>
          )}
          {params.readyPercent > 0 && r2 < 0.8 && (
            <p>
              Among the noise, the <strong>{params.readyPercent}%</strong> who were
              ready have a visible advantage — not because they were more talented, but
              because they were positioned to capture upside and weather downside.
            </p>
          )}
        </section>
      )}

      {/* ── Secondary Charts Grid ── */}
      <section className="charts-grid">
        <ChartCard
          title="Wealth Trajectories"
          subtitle="200 sampled lives. Orange = highest outcomes. Red = lowest."
          guide={GUIDES.trajectories}
        >
          {result && <Trajectories agents={result.agents} />}
        </ChartCard>
        <ChartCard
          title="Meritocracy Decay"
          subtitle="How the talent–wealth correlation erodes over time."
          guide={GUIDES.correlation}
        >
          {result && <CorrelationDecay yearMetrics={result.yearMetrics} />}
        </ChartCard>
        <ChartCard
          title="Wealth Concentration"
          subtitle="Share of total wealth held by the top 1% and top 10%."
          guide={GUIDES.concentration}
        >
          {result && <ConcentrationChart yearMetrics={result.yearMetrics} />}
        </ChartCard>
        <ChartCard
          title="Rank Displacement"
          subtitle="Talent percentile vs. wealth percentile. Diagonal = perfect meritocracy."
          guide={GUIDES.rank}
        >
          {result && <RankDisplacement agents={result.agents} />}
        </ChartCard>
      </section>

      {/* ── Insights ── */}
      {result && (
        <section className="prose-section insights-section">
          <h2>What This Tells Us</h2>
          <div className="insights-grid">
            <div className="insight-card">
              <div className="insight-number">{(r2 * 100).toFixed(0)}%</div>
              <div className="insight-label">of outcomes explained by talent</div>
            </div>
            <div className="insight-card">
              <div className="insight-number">{lastMetrics!.gini.toFixed(2)}</div>
              <div className="insight-label">Gini coefficient</div>
            </div>
            <div className="insight-card">
              <div className="insight-number">{(lastMetrics!.top1Share * 100).toFixed(1)}%</div>
              <div className="insight-label">wealth held by top 1%</div>
            </div>
            <div className="insight-card">
              <div className="insight-number">
                {formatWealth(lastMetrics!.meanWealth / lastMetrics!.medianWealth)}×
              </div>
              <div className="insight-label">mean / median ratio</div>
            </div>
          </div>
          <p className="insight-closing">
            The further the mean/median ratio departs from 1, the more skewed the distribution.
            A high ratio signals that a few extreme outcomes are pulling the average far above
            the typical experience — a hallmark of luck-driven systems.
          </p>
        </section>
      )}

      <footer className="footer">
        <p>
          Inspired by Pluchino, Biondo & Rapisarda,{' '}
          <em>"Talent vs Luck: the role of randomness in success and failure"</em> (2018).
        </p>
      </footer>
    </div>
  )
}

function formatWealth(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}K`
  return v.toFixed(1)
}
