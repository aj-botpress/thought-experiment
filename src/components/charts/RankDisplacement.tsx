import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import type { Agent } from '../../simulation/types'

interface Props {
  agents: Agent[]
  width?: number
  height?: number
}

const MARGIN = { top: 24, right: 24, bottom: 48, left: 56 }

export function RankDisplacement({ agents, width = 480, height = 340 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!agents.length) return

    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    const n = agents.length

    // Compute talent ranks
    const byTalent = agents.map((a, i) => ({ i, talent: a.talent }))
    byTalent.sort((a, b) => a.talent - b.talent)
    const talentRank = new Float32Array(n)
    byTalent.forEach((d, rank) => { talentRank[d.i] = rank / n })

    // Compute wealth ranks
    const byWealth = agents.map((a, i) => ({ i, w: a.wealthHistory[a.wealthHistory.length - 1] }))
    byWealth.sort((a, b) => a.w - b.w)
    const wealthRank = new Float32Array(n)
    byWealth.forEach((d, rank) => { wealthRank[d.i] = rank / n })

    const x = d3.scaleLinear().domain([0, 1]).range([MARGIN.left, width - MARGIN.right])
    const y = d3.scaleLinear().domain([0, 1]).range([height - MARGIN.bottom, MARGIN.top])

    ctx.clearRect(0, 0, width, height)

    // Diagonal reference line
    ctx.strokeStyle = '#ddd'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(x(0), y(0))
    ctx.lineTo(x(1), y(1))
    ctx.stroke()
    ctx.setLineDash([])

    // Dots
    for (let i = 0; i < n; i++) {
      const cx = x(talentRank[i])
      const cy = y(wealthRank[i])
      ctx.fillStyle = agents[i].isReady ? 'rgba(199, 153, 42, 0.3)' : 'rgba(74, 127, 181, 0.12)'
      ctx.beginPath()
      ctx.arc(cx, cy, 2, 0, Math.PI * 2)
      ctx.fill()
    }

    // Axes via SVG
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    svg.append('g')
      .attr('transform', `translate(0,${height - MARGIN.bottom})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format('.0%')).tickSize(4))
      .call(g => g.select('.domain').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick text').attr('fill', '#999').attr('font-size', '11px'))

    svg.append('g')
      .attr('transform', `translate(${MARGIN.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('.0%')).tickSize(4))
      .call(g => g.select('.domain').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick text').attr('fill', '#999').attr('font-size', '11px'))

    svg.append('text')
      .attr('x', MARGIN.left + (width - MARGIN.left - MARGIN.right) / 2)
      .attr('y', height - 6)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Talent Percentile')

    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(MARGIN.top + (height - MARGIN.top - MARGIN.bottom) / 2))
      .attr('y', 14)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Wealth Percentile')

  }, [agents, width, height])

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
