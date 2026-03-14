import type { SimulationParams } from '../../simulation/types'
import { PRESETS } from '../../simulation/types'

interface Props {
  current: SimulationParams
  onChange: (params: SimulationParams) => void
}

export function PresetButtons({ current, onChange }: Props) {
  return (
    <div className="preset-buttons">
      {Object.entries(PRESETS).map(([name, overrides]) => {
        const isActive = Object.entries(overrides).every(
          ([key, val]) => current[key as keyof SimulationParams] === val
        )
        return (
          <button
            key={name}
            className={`preset-btn ${isActive ? 'active' : ''}`}
            onClick={() => onChange({ ...current, ...overrides })}
          >
            {name}
          </button>
        )
      })}
    </div>
  )
}
