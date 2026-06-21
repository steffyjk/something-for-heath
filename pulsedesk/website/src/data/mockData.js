// Mock data for the Day Timeline and Dashboard
// Timestamps are relative to start of day (in minutes from midnight)

export const mockDayData = {
  today: new Date().toISOString().split('T')[0],
  sessions: [
    { start: 540, end: 615, type: 'focus' },    // 9:00 - 10:15 (75 min focus)
    { start: 615, end: 625, type: 'break' },    // 10:15 - 10:25 (10 min break)
    { start: 625, end: 720, type: 'focus' },    // 10:25 - 12:00 (95 min focus)
    { start: 720, end: 780, type: 'break' },    // 12:00 - 1:00 (60 min lunch)
    { start: 780, end: 855, type: 'focus' },    // 1:00 - 2:15 (75 min focus)
    { start: 855, end: 865, type: 'break' },    // 2:15 - 2:25 (10 min break)
    { start: 865, end: 960, type: 'focus' },    // 2:25 - 4:00 (95 min focus)
    { start: 960, end: 975, type: 'break' },    // 4:00 - 4:15 (15 min break)
    { start: 975, end: 1050, type: 'focus' },   // 4:15 - 5:30 (75 min focus)
  ],
  stats: {
    activeTimeMs: 6 * 60 * 60 * 1000 + 55 * 60 * 1000, // 6h 55m
    breaksTaken: 4,
    streak: 7,
  },
}

// Hero animation data - a compressed version for the landing page demo
export const heroTimelineData = [
  { start: 0, end: 45, type: 'focus' },
  { start: 45, end: 52, type: 'break' },
  { start: 52, end: 108, type: 'focus' },
  { start: 108, end: 120, type: 'break' },
  { start: 120, end: 175, type: 'focus' },
  { start: 175, end: 182, type: 'break' },
  { start: 182, end: 240, type: 'focus' },
]

// Mock weekly history data
export function generateMockHistory() {
  const history = {}
  const today = new Date()

  for (let i = 1; i <= 30; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]

    // Skip weekends sometimes
    const dayOfWeek = date.getDay()
    if ((dayOfWeek === 0 || dayOfWeek === 6) && Math.random() > 0.3) {
      continue
    }

    const focusHours = 4 + Math.random() * 5 // 4-9 hours
    const breaks = Math.floor(2 + Math.random() * 4) // 2-5 breaks

    history[dateStr] = {
      sessions: [], // We don't need detailed sessions for the chart
      stats: {
        activeTimeMs: focusHours * 60 * 60 * 1000,
        breaksTaken: breaks,
        streak: 30 - i,
      },
    }
  }

  return history
}

// Mock hourly focus data
export function generateMockHourlyFocus() {
  const hourly = {}

  // Simulate typical work day pattern
  const pattern = {
    6: 5,
    7: 15,
    8: 30,
    9: 55, // Peak morning
    10: 60, // Peak morning
    11: 50,
    12: 20, // Lunch dip
    13: 25,
    14: 50, // Afternoon recovery
    15: 55,
    16: 45,
    17: 30,
    18: 15,
    19: 10,
    20: 5,
    21: 5,
    22: 0,
  }

  for (const [hour, base] of Object.entries(pattern)) {
    hourly[hour] = Math.max(0, base + Math.floor(Math.random() * 20 - 10))
  }

  return hourly
}

// Helper to convert minutes to readable time
export function formatTime(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`
}

// Helper to format milliseconds to human readable
export function formatDuration(ms) {
  const hours = Math.floor(ms / (1000 * 60 * 60))
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))

  if (hours === 0) {
    return `${minutes}m`
  }
  return `${hours}h ${minutes}m`
}

// Generate mock data with current time as "live" point
export function generateLiveData() {
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  // Filter sessions to only include those before current time
  const liveSessions = mockDayData.sessions.filter(
    session => session.start <= currentMinutes
  ).map(session => ({
    ...session,
    end: Math.min(session.end, currentMinutes),
    isCurrent: session.start <= currentMinutes && session.end >= currentMinutes,
  }))

  return {
    ...mockDayData,
    sessions: liveSessions,
    currentMinutes,
  }
}
