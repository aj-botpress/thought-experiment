export function computeGini(values: number[]): number {
  const sorted = Float64Array.from(values).sort()
  const n = sorted.length
  let sumNumerator = 0
  let sumValues = 0
  for (let i = 0; i < n; i++) {
    sumNumerator += (2 * (i + 1) - n - 1) * sorted[i]
    sumValues += sorted[i]
  }
  const mean = sumValues / n
  if (mean === 0) return 0
  return sumNumerator / (n * n * mean)
}

export function pearsonCorrelation(x: number[], y: number[]): number {
  const n = x.length
  let sumX = 0, sumY = 0
  for (let i = 0; i < n; i++) {
    sumX += x[i]
    sumY += y[i]
  }
  const meanX = sumX / n
  const meanY = sumY / n

  let num = 0, denX = 0, denY = 0
  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX
    const dy = y[i] - meanY
    num += dx * dy
    denX += dx * dx
    denY += dy * dy
  }
  const den = Math.sqrt(denX * denY)
  return den === 0 ? 0 : num / den
}

export function percentileShare(values: number[], cutoff: number): number {
  const sorted = [...values].sort((a, b) => a - b)
  const total = sorted.reduce((a, b) => a + b, 0)
  if (total === 0) return 0
  const idx = Math.floor((cutoff / 100) * sorted.length)
  let topSum = 0
  for (let i = idx; i < sorted.length; i++) {
    topSum += sorted[i]
  }
  return topSum / total
}

export function percentile(values: number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b)
  const idx = Math.floor((p / 100) * sorted.length)
  return sorted[Math.min(idx, sorted.length - 1)]
}
