// PulseDesk Background Service Worker
// Smart break reminders with notifications, meeting detection, and more

// Default settings
const DEFAULT_SETTINGS = {
  focusThreshold: 45,
  breakDuration: 5,
  pomodoroMode: false,
  pomodoroInterval: '25/5',
  notificationsEnabled: true,
  soundEnabled: false,
  soundType: 'chime',
  dimmerEnabled: false,
  meetingDetection: true,
  smartTiming: true,
  exerciseSuggestions: true,
  theme: 'dark',
}

// Exercise data
const EXERCISES = {
  quick: [
    { id: 'stand', name: 'Stand Up', duration: 10, description: 'Simply stand up and shake out your legs', icon: '🧍' },
    { id: 'water', name: 'Get Water', duration: 30, description: 'Walk to get a glass of water', icon: '💧' },
    { id: 'window', name: 'Look Outside', duration: 20, description: 'Look at something 20 feet away', icon: '🪟' },
    { id: 'breathe', name: 'Deep Breaths', duration: 30, description: 'Take 5 slow, deep breaths', icon: '🌬️' },
  ],
  stretches: [
    { id: 'neck-rolls', name: 'Neck Rolls', duration: 30, description: 'Slowly roll your head in circles', icon: '🔄' },
    { id: 'shoulder-shrugs', name: 'Shoulder Shrugs', duration: 20, description: 'Raise shoulders to ears, hold, release', icon: '💪' },
    { id: 'wrist-circles', name: 'Wrist Circles', duration: 20, description: 'Rotate wrists to relieve tension', icon: '🤲' },
    { id: 'chest-opener', name: 'Chest Opener', duration: 30, description: 'Open up your chest and stretch', icon: '🫁' },
    { id: 'eye-rest', name: 'Eye Rest', duration: 20, description: 'Look away from screen for 20 seconds', icon: '👀' },
  ],
}

// State (will be loaded from storage)
let settings = { ...DEFAULT_SETTINGS }
let state = {
  isActive: true,
  currentSessionStart: Date.now(),
  currentSessionType: 'focus',
  lastActivityTime: Date.now(),
  isInMeeting: false,
  breakDue: false,
  pomodoroStartTime: null,
}

// Persist state to storage (survives service worker restart)
async function saveState() {
  await chrome.storage.local.set({
    _state: {
      currentSessionStart: state.currentSessionStart,
      currentSessionType: state.currentSessionType,
      lastActivityTime: state.lastActivityTime,
      isActive: state.isActive,
      pomodoroStartTime: state.pomodoroStartTime,
    }
  })
}

// Load state from storage
async function loadState() {
  const { _state } = await chrome.storage.local.get('_state')
  if (_state) {
    state.currentSessionStart = _state.currentSessionStart || Date.now()
    state.currentSessionType = _state.currentSessionType || 'focus'
    state.lastActivityTime = _state.lastActivityTime || Date.now()
    state.isActive = _state.isActive !== false
    state.pomodoroStartTime = _state.pomodoroStartTime
  }
}

// Meeting tab patterns
const MEETING_PATTERNS = [
  /meet\.google\.com/,
  /zoom\.us\/j\//,
  /teams\.microsoft\.com.*\/meeting/,
  /whereby\.com/,
  /webex\.com.*\/meet/,
]

// Initialize
chrome.runtime.onInstalled.addListener(async (details) => {
  await initialize()

  // Show onboarding on first install
  if (details.reason === 'install') {
    const { settings } = await chrome.storage.sync.get('settings')
    if (!settings?.onboardingCompleted) {
      chrome.tabs.create({ url: chrome.runtime.getURL('onboarding/onboarding.html') })
    }
  }

  console.log('PulseDesk installed')
})

chrome.runtime.onStartup.addListener(async () => {
  await initialize()
  console.log('PulseDesk started')
})

async function initialize() {
  // Load settings
  const stored = await chrome.storage.sync.get('settings')
  if (stored.settings) {
    settings = { ...DEFAULT_SETTINGS, ...stored.settings }
  }

  // Load persisted state
  await loadState()

  // Initialize daily storage
  await initializeDailyStorage()

  // Setup listeners
  setupIdleDetection()
  setupAlarms()
  setupTabListeners()

  // Save state periodically
  setInterval(saveState, 10000) // Every 10 seconds
}

async function initializeDailyStorage() {
  const today = new Date().toISOString().split('T')[0]
  const stored = await chrome.storage.local.get(['today', 'sessions', 'stats', 'history'])

  if (stored.today !== today) {
    // Archive yesterday's data to history
    if (stored.today && stored.sessions && stored.sessions.length > 0) {
      const history = stored.history || {}
      history[stored.today] = {
        sessions: stored.sessions,
        stats: stored.stats,
      }

      // Keep last 30 days
      const dates = Object.keys(history).sort().reverse()
      if (dates.length > 30) {
        dates.slice(30).forEach(d => delete history[d])
      }

      await chrome.storage.local.set({ history })
    }

    // Reset for new day
    const previousStreak = stored.stats?.streak || 0
    const hadActivityYesterday = stored.sessions?.length > 0

    await chrome.storage.local.set({
      today,
      sessions: [],
      stats: {
        activeTimeMs: 0,
        breaksTaken: 0,
        streak: hadActivityYesterday ? previousStreak + 1 : 0,
      },
      hourlyFocus: {}, // Track focus per hour for insights
    })
  }

  // Only reset session if it's a new day
  const { _state } = await chrome.storage.local.get('_state')
  if (!_state || _state.currentSessionType !== 'focus') {
    state.currentSessionStart = Date.now()
    state.currentSessionType = 'focus'
    state.isActive = true
  }

  if (settings.pomodoroMode && !state.pomodoroStartTime) {
    state.pomodoroStartTime = Date.now()
  }

  // Save initial state
  await saveState()
}

function setupIdleDetection() {
  chrome.idle.setDetectionInterval(120) // 2 minutes

  chrome.idle.onStateChanged.addListener(async (idleState) => {
    const now = Date.now()

    if (idleState === 'idle' || idleState === 'locked') {
      if (state.isActive) {
        await endSession(now)
        state.isActive = false
        await saveState()
      }
    } else if (idleState === 'active') {
      if (!state.isActive) {
        const idleDuration = now - state.lastActivityTime
        const wasBreak = idleDuration >= settings.breakDuration * 60 * 1000

        if (wasBreak) {
          await recordBreak(state.lastActivityTime, now)
          state.breakDue = false
          chrome.action.setBadgeText({ text: '' })
        }

        state.currentSessionStart = now
        state.currentSessionType = 'focus'
        state.isActive = true

        if (settings.pomodoroMode) {
          state.pomodoroStartTime = now
        }

        await saveState()
      }
      state.lastActivityTime = now
    }
  })
}

function setupAlarms() {
  chrome.alarms.create('checkBreak', { periodInMinutes: 1 })
  chrome.alarms.create('updateHourlyFocus', { periodInMinutes: 5 })
  chrome.alarms.create('updateActiveTime', { periodInMinutes: 1 })

  chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === 'checkBreak') {
      await checkForBreakSuggestion()
    } else if (alarm.name === 'updateHourlyFocus') {
      await updateHourlyFocus()
    } else if (alarm.name === 'updateActiveTime') {
      await updateActiveTime()
    }
  })
}

// Update active time every minute so dashboard shows current values
async function updateActiveTime() {
  if (!state.isActive || state.currentSessionType !== 'focus') return

  const now = Date.now()
  const sessionDuration = now - state.currentSessionStart

  // Get current stats and add the current session time
  const { stats = {} } = await chrome.storage.local.get('stats')

  // Store the current session start so we can calculate total
  await chrome.storage.local.set({
    _currentSessionStart: state.currentSessionStart,
    _currentSessionType: state.currentSessionType,
  })
}

function setupTabListeners() {
  // Track tab switches
  chrome.tabs.onActivated.addListener(async (activeInfo) => {
    state.lastActivityTime = Date.now()

    // Check for meeting
    if (settings.meetingDetection) {
      const tab = await chrome.tabs.get(activeInfo.tabId)
      checkMeetingTab(tab)
    }

    // If break is due and smart timing is on, this is a good moment
    if (state.breakDue && settings.smartTiming) {
      await showBreakReminder()
    }
  })

  // Check for meeting tabs
  chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.url && settings.meetingDetection) {
      checkMeetingTab(tab)
    }
  })
}

function checkMeetingTab(tab) {
  if (!tab.url) return

  const wasInMeeting = state.isInMeeting
  state.isInMeeting = MEETING_PATTERNS.some(pattern => pattern.test(tab.url))

  if (state.isInMeeting && !wasInMeeting) {
    console.log('Meeting detected, pausing break reminders')
    chrome.action.setBadgeText({ text: '📹' })
    chrome.action.setBadgeBackgroundColor({ color: '#5EEAD4' })
  } else if (!state.isInMeeting && wasInMeeting) {
    console.log('Meeting ended')
    chrome.action.setBadgeText({ text: '' })
  }
}

async function checkForBreakSuggestion() {
  if (!state.isActive || state.currentSessionType !== 'focus') return
  if (state.isInMeeting) return // Don't interrupt meetings

  const now = Date.now()
  let threshold

  if (settings.pomodoroMode) {
    const [work] = settings.pomodoroInterval.split('/').map(Number)
    threshold = work * 60 * 1000
    const focusDuration = now - state.pomodoroStartTime

    if (focusDuration >= threshold && !state.breakDue) {
      state.breakDue = true
      if (!settings.smartTiming) {
        await showBreakReminder()
      }
    }
  } else {
    threshold = settings.focusThreshold * 60 * 1000
    const focusDuration = now - state.currentSessionStart

    if (focusDuration >= threshold && !state.breakDue) {
      state.breakDue = true
      chrome.action.setBadgeText({ text: '!' })
      chrome.action.setBadgeBackgroundColor({ color: '#FFB454' })

      if (!settings.smartTiming) {
        await showBreakReminder()
      }
    }
  }
}

async function showBreakReminder() {
  const focusMinutes = Math.round((Date.now() - state.currentSessionStart) / 60000)
  const exercise = settings.exerciseSuggestions ? getRandomExercise() : null

  // Play sound
  if (settings.soundEnabled) {
    playSound(settings.soundType)
  }

  // Show notification
  if (settings.notificationsEnabled) {
    const notifOptions = {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Time for a break!',
      message: `You've been focused for ${focusMinutes} minutes.`,
      buttons: [
        { title: 'Take a Break' },
        { title: 'Dismiss' },
      ],
      priority: 2,
      requireInteraction: true,
    }

    if (exercise) {
      notifOptions.message += ` Try: ${exercise.icon} ${exercise.name}`
    }

    chrome.notifications.create('break-reminder', notifOptions)
  }

  // Show dimmer
  if (settings.dimmerEnabled) {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
    if (tabs[0] && tabs[0].id) {
      try {
        // Inject dimmer script and CSS if not already injected
        await chrome.scripting.insertCSS({
          target: { tabId: tabs[0].id },
          files: ['dimmer.css']
        }).catch(() => {})

        await chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          files: ['dimmer.js']
        }).catch(() => {})

        // Send message to show dimmer
        setTimeout(() => {
          chrome.tabs.sendMessage(tabs[0].id, {
            type: 'SHOW_DIMMER',
            exercise,
            focusMinutes,
          }).catch(() => {})
        }, 100)
      } catch (e) {
        // Can't inject into this tab (chrome:// pages, etc)
      }
    }
  }
}

function getRandomExercise() {
  const allExercises = [...EXERCISES.quick, ...EXERCISES.stretches]
  return allExercises[Math.floor(Math.random() * allExercises.length)]
}

function playSound(soundType) {
  // In MV3, we can't play audio directly. Send message to offscreen doc or use Web Audio
  // For now, we'll use notifications with sound
  console.log('Sound:', soundType)
}

async function endSession(endTime) {
  const startMinutes = getMinuteOfDay(state.currentSessionStart)
  const endMinutes = getMinuteOfDay(endTime)

  if (endMinutes > startMinutes && state.currentSessionType === 'focus') {
    const session = {
      start: startMinutes,
      end: endMinutes,
      type: 'focus',
    }

    const { sessions = [], stats = {} } = await chrome.storage.local.get(['sessions', 'stats'])
    sessions.push(session)

    const sessionDuration = endTime - state.currentSessionStart
    stats.activeTimeMs = (stats.activeTimeMs || 0) + sessionDuration

    await chrome.storage.local.set({ sessions, stats })
  }
}

async function recordBreak(startTime, endTime) {
  const startMinutes = getMinuteOfDay(startTime)
  const endMinutes = getMinuteOfDay(endTime)

  if (endMinutes > startMinutes) {
    const session = {
      start: startMinutes,
      end: endMinutes,
      type: 'break',
    }

    const { sessions = [], stats = {} } = await chrome.storage.local.get(['sessions', 'stats'])
    sessions.push(session)
    stats.breaksTaken = (stats.breaksTaken || 0) + 1

    await chrome.storage.local.set({ sessions, stats })
  }

  // Reset pomodoro timer
  if (settings.pomodoroMode) {
    state.pomodoroStartTime = Date.now()
  }
}

async function updateHourlyFocus() {
  if (!state.isActive || state.currentSessionType !== 'focus') return

  const hour = new Date().getHours()
  const { hourlyFocus = {} } = await chrome.storage.local.get('hourlyFocus')

  hourlyFocus[hour] = (hourlyFocus[hour] || 0) + 5 // Add 5 minutes

  await chrome.storage.local.set({ hourlyFocus })
}

function getMinuteOfDay(timestamp) {
  const date = new Date(timestamp)
  return date.getHours() * 60 + date.getMinutes()
}

// Handle notification clicks
chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
  if (notificationId === 'break-reminder') {
    if (buttonIndex === 0) {
      // Take a Break
      takeBreak()
    }
    chrome.notifications.clear(notificationId)
  }
})

chrome.notifications.onClicked.addListener((notificationId) => {
  if (notificationId === 'break-reminder') {
    takeBreak()
    chrome.notifications.clear(notificationId)
  }
})

async function takeBreak() {
  await endSession(Date.now())
  state.currentSessionType = 'break'
  state.currentSessionStart = Date.now()
  state.breakDue = false
  chrome.action.setBadgeText({ text: '' })
  await saveState()
}

// Message handlers
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'GET_STATE':
      sendResponse({
        isActive: state.isActive,
        sessionType: state.currentSessionType,
        sessionStart: state.currentSessionStart,
        isInMeeting: state.isInMeeting,
        breakDue: state.breakDue,
      })
      break

    case 'TAKE_BREAK':
      takeBreak().then(() => sendResponse({ success: true }))
      return true

    case 'END_BREAK':
      recordBreak(state.currentSessionStart, Date.now()).then(async () => {
        state.currentSessionType = 'focus'
        state.currentSessionStart = Date.now()
        state.breakDue = false
        await saveState()
        sendResponse({ success: true })
      })
      return true

    case 'SETTINGS_UPDATED':
      settings = { ...DEFAULT_SETTINGS, ...message.settings }
      if (settings.pomodoroMode && !state.pomodoroStartTime) {
        state.pomodoroStartTime = Date.now()
      }
      sendResponse({ success: true })
      break

    case 'TEST_SOUND':
      playSound(message.soundType)
      sendResponse({ success: true })
      break

    case 'GET_HISTORY':
      chrome.storage.local.get('history').then(({ history }) => {
        sendResponse({ history: history || {} })
      })
      return true

    case 'GET_HOURLY_FOCUS':
      chrome.storage.local.get('hourlyFocus').then(({ hourlyFocus }) => {
        sendResponse({ hourlyFocus: hourlyFocus || {} })
      })
      return true
  }
})
