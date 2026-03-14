import { useRef, useEffect, useMemo } from 'react'
import * as d3 from 'd3'
import type { Agent } from '../../simulation/types'

interface Props {
  agents: Agent[]
  width?: number
  height?: number
  sampleSize?: number
}

const MARGIN = { top: 24, right: 24, bottom: 48, left: 64 }

export function Trajectories({ agents, width = 480, height = 340, sampleSize = 200 }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)

  // Deterministic sample: pick evenly spaced indices + top/bottom 5
  const sampled = useMemo(() => {
    if (!agents.length) return { regular: [] as Agent[], top5: [] as Agent[], bottom5: [] as Agent[] }

    const finalWealth = agents.map((a, i) => ({ i, w: a.wealthHistory[a.wealthHistory.length - 1] }))
    finalWealth.sort((a, b) => b.w - a.w)

    const top5 = finalWealth.slice(0, 5).map(d => agents[d.i])
    const bottom5 = finalWealth.slice(-5).map(d => agents[d.i])
    const topBottomIds = new Set([...top5, ...bottom5].map(a => a.id))

    const step = Math.max(1, Math.floor(agents.length / sampleSize))
    const regular: Agent[] = []
    for (let i = 0; i < agents.length && regular.length < sampleSize; i += step) {
      if (!topBottomIds.has(agents[i].id)) regular.push(agents[i])
    }

    return { regular, top5, bottom5 }
  }, [agents, sampleSize])

  useEffect(() => {
    if (!agents.length) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const years = agents[0].wealthHistory.length
    const allSampled = [...sampled.regular, ...sampled.top5, ...sampled.bottom5]
    const allValues = allSampled.flatMap(a => a.wealthHistory)
    const wMin = Math.max(1, d3.min(allValues)!)
    const wMax = d3.max(allValues)!

    const x = d3.scaleLinear().domain([0, years - 1]).range([MARGIN.left, width - MARGIN.right])
    const y = d3.scaleLog().domain([wMin, wMax]).range([height - MARGIN.bottom, MARGIN.top]).nice()

    const lineGen = d3.line<number>()
      .x((_, i) => x(i))
      .y(d => y(Math.max(wMin, d)))

    // Regular paths
    svg.append('g')
      .selectAll('path')
      .data(sampled.regular)
      .join('path')
      .attr('d', d => lineGen(d.wealthHistory))
      .attr('fill', 'none')
      .attr('stroke', '#4A7FB5')
      .attr('stroke-width', 0.5)
      .attr('opacity', 0.15)

    // Bottom 5
    svg.append('g')
      .selectAll('path')
      .data(sampled.bottom5)
      .join('path')
      .attr('d', d => lineGen(d.wealthHistory))
      .attr('fill', 'none')
      .attr('stroke', '#c0392b')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.7)

    // Top 5
    svg.append('g')
      .selectAll('path')
      .data(sampled.top5)
      .join('path')
      .attr('d', d => lineGen(d.wealthHistory))
      .attr('fill', 'none')
      .attr('stroke', '#D97757')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.8)

    // Axes
    const xAxis = d3.axisBottom(x).ticks(8).tickSize(4).tickFormat(d => `Y${d}`)
    const yAxis = d3.axisLeft(y).ticks(5, '~s').tickSize(4)

    svg.append('g')
      .attr('transform', `translate(0,${height - MARGIN.bottom})`)
      .call(xAxis)
      .call(g => g.select('.domain').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick text').attr('fill', '#999').attr('font-size', '11px'))

    svg.append('g')
      .attr('transform', `translate(${MARGIN.left},0)`)
      .call(yAxis)
      .call(g => g.select('.domain').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick text').attr('fill', '#999').attr('font-size', '11px'))

    // Axis labels
    svg.append('text')
      .attr('x', MARGIN.left + (width - MARGIN.left - MARGIN.right) / 2)
      .attr('y', height - 6)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Year')

    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(MARGIN.top + (height - MARGIN.top - MARGIN.bottom) / 2))
      .attr('y', 16)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Wealth (log)')

  }, [agents, sampled, width, height])

  return (
    <div className="chart">
      <svg ref={svgRef} width={width} height={height} />
    </div>
  )
}
