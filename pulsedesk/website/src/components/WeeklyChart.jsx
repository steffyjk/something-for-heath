import { useMemo } from 'react'
import './WeeklyChart.css'

export default function WeeklyChart({ data = {}, type = 'focus' }) {
  const chartData = useMemo(() => {
    const days = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const dayData = data[dateStr]

      days.push({
        date: dateStr,
        dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        value: type === 'focus'
          ? (dayData?.stats?.activeTimeMs || 0) / (1000 * 60 * 60) // hours
          : (dayData?.stats?.breaksTaken || 0),
        isToday: i === 0,
      })
    }

    return days
  }, [data, type])

  const maxValue = useMemo(() => {
    const max = Math.max(...chartData.map(d => d.value), 1)
    return Math.ceil(max)
  }, [chartData])

  return (
    <div className="weekly-chart">
      <div className="chart-bars">
        {chartData.map((day, index) => (
          <div key={day.date} className="chart-bar-container">
            <div className="chart-bar-wrapper">
              <div
                className={`chart-bar ${day.isToday ? 'today' : ''} ${type}`}
                style={{ height: `${(day.value / maxValue) * 100}%` }}
              >
                {day.value > 0 && (
                  <span className="chart-bar-value">
                    {type === 'focus' ? `${day.value.toFixed(1)}h` : day.value}
                  </span>
                )}
              </div>
            </div>
            <span className={`chart-label ${day.isToday ? 'today' : ''}`}>
              {day.dayName}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
