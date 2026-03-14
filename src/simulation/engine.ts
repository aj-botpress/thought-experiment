import type { SimulationParams, Agent, YearMetrics, SimulationResult } from './types'
import { createRng, normalRandom } from './random'
import { computeGini, pearsonCorrelation, percentileShare, percentile } from './metrics'

export function runSimulation(params: SimulationParams): SimulationResult {
  const {
    populationSize, years, baseMeritRate,
    luckEventsPerYear, luckMagnitude, talentLuckCoupling,
    readyPercent, readinessBoost, seed,
  } = params

  const rng = createRng(seed)

  // Initialize agents
  const agents: Agent[] = new Array(populationSize)
  for (let i = 0; i < populationSize; i++) {
    const rawTalent = normalRandom(rng, 0.6, 0.1)
    agents[i] = {
      id: i,
      talent: Math.max(0.1, Math.min(1.0, rawTalent)),
      isReady: rng() < readyPercent / 100,
      wealthHistory: [100],
    }
  }

  const yearMetrics: YearMetrics[] = []

  // Simulate year by year
  for (let year = 0; year < years; year++) {
    for (let i = 0; i < populationSize; i++) {
      const agent = agents[i]
      const currentWealth = agent.wealthHistory[year]

      // Merit-driven return
      const meritReturn = agent.talent * baseMeritRate

      // Luck events
      let luckReturn = 0
      for (let k = 0; k < luckEventsPerYear; k++) {
        const L = normalRandom(rng, 0, luckMagnitude)
        let direct = L
        let amplified = L * talentLuckCoupling * agent.talent

        if (agent.isReady) {
          if (L > 0) {
            direct *= readinessBoost
            amplified *= readinessBoost
          } else {
            direct /= readinessBoost
            amplified /= readinessBoost
          }
        }

        luckReturn += direct + amplified
      }

      const totalReturn = meritReturn + luckReturn
      const newWealth = currentWealth * Math.max(0.01, 1 + totalReturn)
      agent.wealthHistory.push(newWealth)
    }

    // Compute year-end metrics
    const wealths = new Array(populationSize)
    const talents = new Array(populationSize)
    for (let i = 0; i < populationSize; i++) {
      wealths[i] = agents[i].wealthHistory[year + 1]
      talents[i] = agents[i].talent
    }

    yearMetrics.push({
      year: year + 1,
      gini: computeGini(wealths),
      talentWealthCorrelation: pearsonCorrelation(talents, wealths),
      top1Share: percentileShare(wealths, 99),
      top10Share: percentileShare(wealths, 90),
      medianWealth: percentile(wealths, 50),
      meanWealth: wealths.reduce((a: number, b: number) => a + b, 0) / populationSize,
    })
  }

  return { agents, yearMetrics, params }
}
