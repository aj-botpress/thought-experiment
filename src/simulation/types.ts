export interface SimulationParams {
  populationSize: number
  years: number
  baseMeritRate: number
  luckEventsPerYear: number
  luckMagnitude: number
  talentLuckCoupling: number
  readyPercent: number
  readinessBoost: number
  seed: number
}

export interface Agent {
  id: number
  talent: number
  isReady: boolean
  wealthHistory: number[]
}

export interface YearMetrics {
  year: number
  gini: number
  talentWealthCorrelation: number
  top1Share: number
  top10Share: number
  medianWealth: number
  meanWealth: number
}

export interface SimulationResult {
  agents: Agent[]
  yearMetrics: YearMetrics[]
  params: SimulationParams
}

export const DEFAULT_PARAMS: SimulationParams = {
  populationSize: 10_000,
  years: 40,
  baseMeritRate: 0.08,
  luckEventsPerYear: 0,
  luckMagnitude: 0.10,
  talentLuckCoupling: 0.5,
  readyPercent: 0,
  readinessBoost: 2.0,
  seed: 42,
}

export const PRESETS: Record<string, Partial<SimulationParams>> = {
  'Pure Meritocracy': {
    luckEventsPerYear: 0,
    readyPercent: 0,
  },
  'Introduce Luck': {
    luckEventsPerYear: 4,
    luckMagnitude: 0.10,
    talentLuckCoupling: 0.5,
    readyPercent: 0,
  },
  'Introduce Readiness': {
    luckEventsPerYear: 4,
    luckMagnitude: 0.10,
    talentLuckCoupling: 0.5,
    readyPercent: 15,
    readinessBoost: 2.0,
  },
}
