import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import type { YearMetrics } from '../../simulation/types'

interface Props {
  yearMetrics: YearMetrics[]
  width?: number
  height?: number
}

const MARGIN = { top: 24, right: 24, bottom: 48, left: 56 }

export function CorrelationDecay({ yearMetrics, width = 480, height = 340 }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!yearMetrics.length) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const data = yearMetrics.map(m => ({
      year: m.year,
      r2: m.talentWealthCorrelation * m.talentWealthCorrelation,
    }))

    const x = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.year)!])
      .range([MARGIN.left, width - MARGIN.right])

    const y = d3.scaleLinear()
      .domain([0, 1])
      .range([height - MARGIN.bottom, MARGIN.top])

    // Area fill
    const area = d3.area<typeof data[0]>()
      .x(d => x(d.year))
      .y0(y(0))
      .y1(d => y(d.r2))
      .curve(d3.curveMonotoneX)

    svg.append('path')
      .datum(data)
      .attr('d', area)
      .attr('fill', '#D97757')
      .attr('opacity', 0.1)

    // Line
    const line = d3.line<typeof data[0]>()
      .x(d => x(d.year))
      .y(d => y(d.r2))
      .curve(d3.curveMonotoneX)

    svg.append('path')
      .datum(data)
      .attr('d', line)
      .attr('fill', 'none')
      .attr('stroke', '#D97757')
      .attr('stroke-width', 2)

    // End value annotation
    const lastR2 = data[data.length - 1].r2
    svg.append('circle')
      .attr('cx', x(data[data.length - 1].year))
      .attr('cy', y(lastR2))
      .attr('r', 4)
      .attr('fill', '#D97757')

    svg.append('text')
      .attr('x', x(data[data.length - 1].year) - 8)
      .attr('y', y(lastR2) - 10)
      .attr('text-anchor', 'end')
      .attr('fill', '#D97757')
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .text(`R² = ${lastR2.toFixed(3)}`)

    // Axes
    svg.append('g')
      .attr('transform', `translate(0,${height - MARGIN.bottom})`)
      .call(d3.axisBottom(x).ticks(8).tickSize(4).tickFormat(d => `Y${d}`))
      .call(g => g.select('.domain').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick text').attr('fill', '#999').attr('font-size', '11px'))

    svg.append('g')
      .attr('transform', `translate(${MARGIN.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickSize(4))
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
      .attr('y', 14)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Talent–Wealth R²')

  }, [yearMetrics, width, height])

  return (
    <div className="chart">
      <svg ref={svgRef} width={width} height={height} />
    </div>
  )
}
