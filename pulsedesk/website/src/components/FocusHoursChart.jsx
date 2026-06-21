import { useMemo } from 'react'
import './FocusHoursChart.css'

export default function FocusHoursChart({ data = {} }) {
  const chartData = useMemo(() => {
    const hours = []
    for (let i = 6; i <= 22; i++) {
      hours.push({
        hour: i,
        label: i < 12 ? `${i}am` : i === 12 ? '12pm' : `${i - 12}pm`,
        value: data[i] || 0,
      })
    }
    return hours
  }, [data])

  const maxValue = useMemo(() => {
    return Math.max(...chartData.map(d => d.value), 1)
  }, [chartData])

  const bestHours = useMemo(() => {
    const sorted = [...chartData].sort((a, b) => b.value - a.value)
    const top = sorted.filter(h => h.value > 0).slice(0, 2)
    return top.map(h => h.label).join(' & ')
  }, [chartData])

  return (
    <div className="focus-hours-chart">
      {bestHours && (
        <div className="best-hours-badge">
          <span className="best-hours-icon">⚡</span>
          <span>Peak focus: <strong>{bestHours}</strong></span>
        </div>
      )}

      <div className="hours-grid">
        {chartData.map((hour) => {
          const intensity = hour.value / maxValue
          return (
            <div
              key={hour.hour}
              className="hour-cell"
              style={{
                '--intensity': intensity,
                backgroundColor: `rgba(94, 234, 212, ${0.1 + intensity * 0.6})`,
              }}
              title={`${hour.label}: ${hour.value} min`}
            >
              <span className="hour-label">{hour.label}</span>
            </div>
          )
        })}
      </div>

      <div className="hours-legend">
        <span>Less</span>
        <div className="legend-scale">
          <div className="legend-cell" style={{ opacity: 0.2 }} />
          <div className="legend-cell" style={{ opacity: 0.4 }} />
          <div className="legend-cell" style={{ opacity: 0.6 }} />
          <div className="legend-cell" style={{ opacity: 0.8 }} />
          <div className="legend-cell" style={{ opacity: 1 }} />
        </div>
        <span>More</span>
      </div>
    </div>
  )
}
