import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import type { Agent } from '../../simulation/types'
import { computeGini } from '../../simulation/metrics'

interface Props {
  agents: Agent[]
  width?: number
  height?: number
}

const MARGIN = { top: 24, right: 24, bottom: 48, left: 56 }

export function Distribution({ agents, width = 560, height = 400 }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!agents.length) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const wealths = agents.map(a => a.wealthHistory[a.wealthHistory.length - 1])
    const logWealths = wealths.map(w => Math.log10(Math.max(1, w)))

    const extent = d3.extent(logWealths) as [number, number]
    const x = d3.scaleLinear()
      .domain([extent[0] - 0.1, extent[1] + 0.1])
      .range([MARGIN.left, width - MARGIN.right])

    const histogram = d3.bin()
      .domain(x.domain() as [number, number])
      .thresholds(60)

    const bins = histogram(logWealths)
    const maxCount = d3.max(bins, b => b.length) ?? 1

    const y = d3.scaleLinear()
      .domain([0, maxCount])
      .range([height - MARGIN.bottom, MARGIN.top])

    // Bars
    const barGroup = svg.append('g')
    barGroup.selectAll('rect')
      .data(bins)
      .join('rect')
      .attr('x', d => x(d.x0 ?? 0) + 0.5)
      .attr('width', d => Math.max(0, x(d.x1 ?? 0) - x(d.x0 ?? 0) - 1))
      .attr('y', d => y(d.length))
      .attr('height', d => y(0) - y(d.length))
      .attr('fill', '#4A7FB5')
      .attr('opacity', 0.6)

    // Median line
    const medianLog = d3.median(logWealths) ?? 0
    svg.append('line')
      .attr('x1', x(medianLog))
      .attr('x2', x(medianLog))
      .attr('y1', MARGIN.top)
      .attr('y2', height - MARGIN.bottom)
      .attr('stroke', '#D97757')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '6,4')

    svg.append('text')
      .attr('x', x(medianLog) + 6)
      .attr('y', MARGIN.top + 14)
      .attr('fill', '#D97757')
      .attr('font-size', '11px')
      .text(`Median: ${d3.format(',.0f')(Math.pow(10, medianLog))}`)

    // Mean line
    const meanLog = d3.mean(logWealths) ?? 0
    svg.append('line')
      .attr('x1', x(meanLog))
      .attr('x2', x(meanLog))
      .attr('y1', MARGIN.top)
      .attr('y2', height - MARGIN.bottom)
      .attr('stroke', '#6b6b6b')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '3,3')

    svg.append('text')
      .attr('x', x(meanLog) + 6)
      .attr('y', MARGIN.top + 28)
      .attr('fill', '#6b6b6b')
      .attr('font-size', '11px')
      .text(`Mean: ${d3.format(',.0f')(Math.pow(10, meanLog))}`)

    // Gini annotation
    const gini = computeGini(wealths)
    svg.append('text')
      .attr('x', width - MARGIN.right)
      .attr('y', MARGIN.top + 4)
      .attr('text-anchor', 'end')
      .attr('fill', '#6b6b6b')
      .attr('font-size', '13px')
      .attr('font-family', 'Inter, system-ui, sans-serif')
      .text(`Gini = ${gini.toFixed(3)}`)

    // X axis (log wealth → real labels)
    const xAxis = d3.axisBottom(x)
      .ticks(6)
      .tickSize(4)
      .tickFormat(d => {
        const v = Math.pow(10, d as number)
        return d3.format('~s')(v)
      })

    svg.append('g')
      .attr('transform', `translate(0,${height - MARGIN.bottom})`)
      .call(xAxis)
      .call(g => g.select('.domain').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick text').attr('fill', '#999').attr('font-size', '11px'))

    // Y axis
    const yAxis = d3.axisLeft(y).ticks(5).tickSize(4)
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
      .text('Wealth')

    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(MARGIN.top + (height - MARGIN.top - MARGIN.bottom) / 2))
      .attr('y', 14)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Count')

  }, [agents, width, height])

  return (
    <div className="chart">
      <svg ref={svgRef} width={width} height={height} />
    </div>
  )
}
