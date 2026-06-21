import { useState } from 'react'
import Navbar from '../components/Navbar'
import DayTimeline from '../components/DayTimeline'
import StatsCard from '../components/StatsCard'
import WeeklyChart from '../components/WeeklyChart'
import FocusHoursChart from '../components/FocusHoursChart'
import ThemeToggle from '../components/ThemeToggle'
import useActivityData from '../hooks/useActivityData'
import { formatDuration, generateMockHistory, generateMockHourlyFocus } from '../data/mockData'
import './Dashboard.css'

export default function Dashboard() {
  const { data, isFromExtension } = useActivityData()
  const [activeTab, setActiveTab] = useState('today')

  // Mock data for charts (would come from extension in real use)
  const mockHistory = generateMockHistory()
  const mockHourlyFocus = generateMockHourlyFocus()

  if (!data) {
    return (
      <div className="dashboard">
        <Navbar />
        <main className="dashboard-main">
          <div className="container">
            <div className="loading">Loading...</div>
          </div>
        </main>
      </div>
    )
  }

  const { sessions, stats } = data

  return (
    <div className="dashboard">
      <Navbar />

      <main className="dashboard-main">
        <div className="container">
          <header className="dashboard-header">
            <div>
              <h1>Your Day</h1>
              <p className="dashboard-date">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>

            <div className="header-actions">
              <ThemeToggle />
              {!isFromExtension && (
                <div className="extension-prompt">
                  <span className="prompt-icon">ℹ</span>
                  <span>Demo data — install extension for real tracking</span>
                </div>
              )}
            </div>
          </header>

          <div className="stats-grid">
            <StatsCard
              label="Active Time"
              value={formatDuration(stats.activeTimeMs)}
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
              }
              accent="focus"
            />
            <StatsCard
              label="Breaks Taken"
              value={stats.breaksTaken}
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              }
              accent="break"
            />
            <StatsCard
              label="Day Streak"
              value={`${stats.streak} days`}
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              }
              accent="focus"
            />
          </div>

          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'today' ? 'active' : ''}`}
              onClick={() => setActiveTab('today')}
            >
              Today
            </button>
            <button
              className={`tab ${activeTab === 'week' ? 'active' : ''}`}
              onClick={() => setActiveTab('week')}
            >
              This Week
            </button>
            <button
              className={`tab ${activeTab === 'insights' ? 'active' : ''}`}
              onClick={() => setActiveTab('insights')}
            >
              Insights
            </button>
          </div>

          {/* Today Tab */}
          {activeTab === 'today' && (
            <>
              <section className="timeline-section">
                <h2>Today's Timeline</h2>
                <div className="timeline-card">
                  <DayTimeline
                    data={sessions}
                    animate={true}
                    showLabels={true}
                    startHour={9}
                    endHour={18}
                  />
                </div>
              </section>

              <section className="summary-section">
                <h2>Summary</h2>
                <div className="summary-grid">
                  <div className="summary-item">
                    <span className="summary-label">Focus Sessions</span>
                    <span className="summary-value">
                      {sessions.filter(s => s.type === 'focus').length}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Average Focus</span>
                    <span className="summary-value">
                      {formatAverageFocus(sessions)}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Longest Focus</span>
                    <span className="summary-value">
                      {formatLongestFocus(sessions)}
                    </span>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* Week Tab */}
          {activeTab === 'week' && (
            <>
              <section className="chart-section">
                <h2>Focus Time</h2>
                <div className="chart-card">
                  <WeeklyChart data={mockHistory} type="focus" />
                </div>
              </section>

              <section className="chart-section">
                <h2>Breaks Taken</h2>
                <div className="chart-card">
                  <WeeklyChart data={mockHistory} type="breaks" />
                </div>
              </section>
            </>
          )}

          {/* Insights Tab */}
          {activeTab === 'insights' && (
            <>
              <section className="chart-section">
                <h2>Peak Focus Hours</h2>
                <p className="section-desc">
                  When you're most productive throughout the day
                </p>
                <div className="chart-card">
                  <FocusHoursChart data={mockHourlyFocus} />
                </div>
              </section>

              <section className="insights-section">
                <h2>Patterns</h2>
                <div className="insights-grid">
                  <div className="insight-card">
                    <span className="insight-icon">🎯</span>
                    <div className="insight-content">
                      <h3>Best Focus Day</h3>
                      <p>Tuesday — 7.2h average</p>
                    </div>
                  </div>
                  <div className="insight-card">
                    <span className="insight-icon">⏰</span>
                    <div className="insight-content">
                      <h3>Optimal Break Frequency</h3>
                      <p>Every 52 minutes</p>
                    </div>
                  </div>
                  <div className="insight-card">
                    <span className="insight-icon">📈</span>
                    <div className="insight-content">
                      <h3>This Week vs Last</h3>
                      <p>+12% more focus time</p>
                    </div>
                  </div>
                  <div className="insight-card">
                    <span className="insight-icon">🧘</span>
                    <div className="insight-content">
                      <h3>Break Quality</h3>
                      <p>85% taken at good times</p>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

function formatAverageFocus(sessions) {
  const focusSessions = sessions.filter(s => s.type === 'focus')
  if (focusSessions.length === 0) return '0m'

  const totalMinutes = focusSessions.reduce(
    (sum, s) => sum + (s.end - s.start),
    0
  )
  const avgMinutes = Math.round(totalMinutes / focusSessions.length)
  return `${avgMinutes}m`
}

function formatLongestFocus(sessions) {
  const focusSessions = sessions.filter(s => s.type === 'focus')
  if (focusSessions.length === 0) return '0m'

  const longest = Math.max(...focusSessions.map(s => s.end - s.start))
  const hours = Math.floor(longest / 60)
  const minutes = longest % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}
