import './StatsCard.css'

export default function StatsCard({ label, value, icon, accent = 'focus' }) {
  return (
    <div className={`stats-card ${accent}`}>
      <div className="stats-icon">{icon}</div>
      <div className="stats-content">
        <span className="stats-value">{value}</span>
        <span className="stats-label">{label}</span>
      </div>
    </div>
  )
}
