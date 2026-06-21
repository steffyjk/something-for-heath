import { useMemo } from 'react'
import { formatTime } from '../data/mockData'
import './DayTimeline.css'

export default function DayTimeline({
  data = [],
  animate = false,
  showLabels = false,
  startHour = 9,
  endHour = 18,
  className = '',
}) {
  const timeRange = useMemo(() => {
    const startMinutes = startHour * 60
    const endMinutes = endHour * 60
    return { start: startMinutes, end: endMinutes, total: endMinutes - startMinutes }
  }, [startHour, endHour])

  const segments = useMemo(() => {
    if (!data.length) return []

    return data.map((session, index) => {
      const startPercent = ((session.start - timeRange.start) / timeRange.total) * 100
      const widthPercent = ((session.end - session.start) / timeRange.total) * 100

      return {
        ...session,
        left: Math.max(0, startPercent),
        width: Math.min(widthPercent, 100 - startPercent),
        index,
      }
    }).filter(seg => seg.width > 0 && seg.left < 100)
  }, [data, timeRange])

  const timeMarkers = useMemo(() => {
    if (!showLabels) return []

    const markers = []
    for (let hour = startHour; hour <= endHour; hour += 2) {
      const percent = ((hour * 60 - timeRange.start) / timeRange.total) * 100
      markers.push({ hour, percent, label: formatTime(hour * 60) })
    }
    return markers
  }, [showLabels, startHour, endHour, timeRange])

  const currentSegmentIndex = data.findIndex(s => s.isCurrent)

  return (
    <div className={`day-timeline ${className}`}>
      {showLabels && (
        <div className="timeline-labels">
          {timeMarkers.map(marker => (
            <span
              key={marker.hour}
              className="timeline-label"
              style={{ left: `${marker.percent}%` }}
            >
              {marker.label}
            </span>
          ))}
        </div>
      )}

      <div className="timeline-track">
        <div className="timeline-background" />

        {segments.map(segment => (
          <div
            key={segment.index}
            className={`timeline-segment ${segment.type} ${
              animate && segment.index === currentSegmentIndex ? 'current' : ''
            }`}
            style={{
              left: `${segment.left}%`,
              width: `${segment.width}%`,
            }}
          >
            {animate && segment.index === currentSegmentIndex && (
              <span className="pulse-dot" />
            )}
          </div>
        ))}

        {animate && currentSegmentIndex >= 0 && (
          <div
            className="timeline-cursor"
            style={{
              left: `${segments[currentSegmentIndex]?.left + segments[currentSegmentIndex]?.width}%`,
            }}
          />
        )}
      </div>

      {showLabels && (
        <div className="timeline-legend">
          <span className="legend-item">
            <span className="legend-dot focus" />
            Focus
          </span>
          <span className="legend-item">
            <span className="legend-dot break" />
            Break
          </span>
        </div>
      )}
    </div>
  )
}
