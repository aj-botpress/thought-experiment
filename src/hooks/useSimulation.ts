import { useState, useEffect, useRef } from 'react'
import type { SimulationParams, SimulationResult } from '../simulation/types'
import { runSimulation } from '../simulation/engine'

export function useSimulation(params: SimulationParams) {
  const [result, setResult] = useState<SimulationResult | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null)

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      const t0 = performance.now()
      const res = runSimulation(params)
      const elapsed = performance.now() - t0
      if (elapsed > 200) {
        console.warn(`Simulation took ${elapsed.toFixed(0)}ms`)
      }
      setResult(res)
    }, 80)

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [
    params.populationSize, params.years, params.baseMeritRate,
    params.luckEventsPerYear, params.luckMagnitude, params.talentLuckCoupling,
    params.readyPercent, params.readinessBoost, params.seed,
  ])

  return result
}
