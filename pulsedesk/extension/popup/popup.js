// PulseDesk Popup Script

let currentState = {
  isActive: true,
  sessionType: 'focus',
  sessionStart: Date.now(),
  isInMeeting: false,
}

async function init() {
  // Load theme
  const { settings } = await chrome.storage.sync.get('settings')
  if (settings?.theme === 'light') {
    document.body.classList.add('light')
  } else if (settings?.theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    document.body.classList.toggle('light', !prefersDark)
  }

  // Get current state from background
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_STATE' })
    if (response) {
      currentState = response
    }
  } catch (e) {
    console.log('Could not get state from background')
  }

  // Load stored stats
  const data = await chrome.storage.local.get(['stats'])
  updateStatsDisplay(data.stats || {})

  // Update status display
  updateStatusDisplay()

  // Setup event listeners
  document.getElementById('actionBtn').addEventListener('click', handleActionClick)
  document.getElementById('settingsBtn').addEventListener('click', openSettings)
  document.getElementById('openSettings').addEventListener('click', (e) => {
    e.preventDefault()
    openSettings()
  })

  // Update time every second
  setInterval(() => {
    updateStatusDisplay()
    // Also update stats to show live active time
    chrome.storage.local.get(['stats']).then(data => {
      updateStatsDisplay(data.stats || {})
    })
  }, 1000)
}

function openSettings() {
  chrome.runtime.openOptionsPage()
}

function updateStatusDisplay() {
  const statusEl = document.getElementById('status')
  const statusLabel = document.getElementById('statusLabel')
  const statusTime = document.getElementById('statusTime')
  const actionBtn = document.getElementById('actionBtn')
  const meetingBanner = document.getElementById('meetingBanner')

  const elapsed = Date.now() - currentState.sessionStart
  const minutes = Math.floor(elapsed / 60000)
  const hours = Math.floor(minutes / 60)

  let timeText
  if (hours > 0) {
    timeText = `${hours}h ${minutes % 60}m`
  } else {
    timeText = `${minutes}m`
  }

  // Meeting status
  meetingBanner.classList.toggle('visible', currentState.isInMeeting)

  if (currentState.isInMeeting) {
    statusEl.classList.add('meeting')
    statusEl.classList.remove('break')
    statusLabel.textContent = 'In Meeting'
    statusTime.textContent = 'Reminders paused'
    actionBtn.style.display = 'none'
  } else if (currentState.sessionType === 'break') {
    statusEl.classList.add('break')
    statusEl.classList.remove('meeting')
    statusLabel.textContent = 'On Break'
    statusTime.textContent = timeText
    actionBtn.textContent = 'End Break'
    actionBtn.classList.add('break')
    actionBtn.style.display = 'block'
  } else {
    statusEl.classList.remove('break', 'meeting')
    statusLabel.textContent = currentState.isActive ? 'In Focus' : 'Idle'
    statusTime.textContent = timeText
    actionBtn.textContent = 'Take a Break'
    actionBtn.classList.remove('break')
    actionBtn.style.display = 'block'
  }
}

function updateStatsDisplay(stats) {
  const activeTimeEl = document.getElementById('activeTime')
  const breaksTakenEl = document.getElementById('breaksTaken')
  const streakEl = document.getElementById('streak')

  // Calculate total including current session
  let ms = stats.activeTimeMs || 0

  // Add current focus session time
  if (currentState.isActive && currentState.sessionType === 'focus') {
    const currentSessionMs = Date.now() - currentState.sessionStart
    ms += currentSessionMs
  }

  const hours = Math.floor(ms / (1000 * 60 * 60))
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))

  activeTimeEl.textContent = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  breaksTakenEl.textContent = stats.breaksTaken || 0
  streakEl.textContent = stats.streak || 0
}

async function handleActionClick() {
  if (currentState.sessionType === 'break') {
    await chrome.runtime.sendMessage({ type: 'END_BREAK' })
    currentState.sessionType = 'focus'
    currentState.sessionStart = Date.now()
  } else {
    await chrome.runtime.sendMessage({ type: 'TAKE_BREAK' })
    currentState.sessionType = 'break'
    currentState.sessionStart = Date.now()
  }

  updateStatusDisplay()

  // Refresh stats
  const data = await chrome.storage.local.get(['stats'])
  updateStatsDisplay(data.stats || {})
}

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.stats) {
    updateStatsDisplay(changes.stats.newValue || {})
  }
})

init()
