import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import type { Agent } from '../../simulation/types'
import { pearsonCorrelation } from '../../simulation/metrics'

interface Props {
  agents: Agent[]
  width?: number
  height?: number
}

const MARGIN = { top: 24, right: 24, bottom: 48, left: 64 }

export function ScatterPlot({ agents, width = 560, height = 400 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const innerW = width - MARGIN.left - MARGIN.right
  const innerH = height - MARGIN.top - MARGIN.bottom

  useEffect(() => {
    if (!agents.length) return

    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    const finalWealth = agents.map(a => a.wealthHistory[a.wealthHistory.length - 1])
    const wMin = Math.max(1, d3.min(finalWealth)!)
    const wMax = d3.max(finalWealth)!

    const x = d3.scaleLinear().domain([0.1, 1.0]).range([MARGIN.left, width - MARGIN.right])
    const y = d3.scaleLog().domain([wMin, wMax]).range([height - MARGIN.bottom, MARGIN.top]).nice()

    // Clear
    ctx.clearRect(0, 0, width, height)

    // Draw non-ready agents (blue)
    ctx.fillStyle = 'rgba(74, 127, 181, 0.2)'
    for (const agent of agents) {
      if (agent.isReady) continue
      const cx = x(agent.talent)
      const cy = y(Math.max(wMin, agent.wealthHistory[agent.wealthHistory.length - 1]))
      ctx.beginPath()
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }

    // Draw ready agents (gold, on top)
    ctx.fillStyle = 'rgba(199, 153, 42, 0.45)'
    for (const agent of agents) {
      if (!agent.isReady) continue
      const cx = x(agent.talent)
      const cy = y(Math.max(wMin, agent.wealthHistory[agent.wealthHistory.length - 1]))
      ctx.beginPath()
      ctx.arc(cx, cy, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    // Median trend line
    const bins = d3.bin<Agent, number>()
      .domain([0.1, 1.0])
      .thresholds(25)
      .value(d => d.talent)(agents)

    const medianPoints = bins
      .filter(b => b.length > 0)
      .map(b => ({
        talent: ((b.x0 ?? 0) + (b.x1 ?? 0)) / 2,
        wealth: d3.median(b, d => d.wealthHistory[d.wealthHistory.length - 1]) ?? 100,
      }))

    if (medianPoints.length > 1) {
      ctx.strokeStyle = '#D97757'
      ctx.lineWidth = 2.5
      ctx.setLineDash([])
      ctx.beginPath()
      medianPoints.forEach((p, i) => {
        const px = x(p.talent)
        const py = y(Math.max(wMin, p.wealth))
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      })
      ctx.stroke()
    }

    // R² annotation
    const r = pearsonCorrelation(
      agents.map(a => a.talent),
      agents.map(a => a.wealthHistory[a.wealthHistory.length - 1])
    )
    ctx.font = '13px Inter, system-ui, sans-serif'
    ctx.fillStyle = '#6b6b6b'
    ctx.textAlign = 'right'
    ctx.fillText(`R² = ${(r * r).toFixed(3)}`, width - MARGIN.right, MARGIN.top + 4)

    // Axes via SVG overlay
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const xAxis = d3.axisBottom(x).ticks(6).tickSize(4)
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
      .attr('x', MARGIN.left + innerW / 2)
      .attr('y', height - 6)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Talent')

    svg.append('text')
      .attr('transform', `rotate(-90)`)
      .attr('x', -(MARGIN.top + innerH / 2))
      .attr('y', 16)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Wealth (log)')

  }, [agents, width, height, innerW, innerH])

  return (
    <div className="chart" style={{ position: 'relative', width, height }}>
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', top: 0, left: 0, width, height }}
      />
      <svg
        ref={svgRef}
        width={width}
        height={height}
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      />
    </div>
  )
}
