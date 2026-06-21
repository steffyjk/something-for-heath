// PulseDesk Settings Page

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

let settings = { ...DEFAULT_SETTINGS }

async function init() {
  // Load saved settings
  const stored = await chrome.storage.sync.get('settings')
  if (stored.settings) {
    settings = { ...DEFAULT_SETTINGS, ...stored.settings }
  }

  // Apply settings to UI
  applySettingsToUI()

  // Setup event listeners
  setupEventListeners()

  // Apply theme
  applyTheme(settings.theme)
}

function applySettingsToUI() {
  // Number/Range inputs
  document.getElementById('focusThreshold').value = settings.focusThreshold

  document.getElementById('breakDuration').value = settings.breakDuration
  document.getElementById('breakDurationValue').textContent = `${settings.breakDuration} min`

  // Toggles
  document.getElementById('pomodoroMode').checked = settings.pomodoroMode
  document.getElementById('notificationsEnabled').checked = settings.notificationsEnabled
  document.getElementById('soundEnabled').checked = settings.soundEnabled
  document.getElementById('dimmerEnabled').checked = settings.dimmerEnabled
  document.getElementById('meetingDetection').checked = settings.meetingDetection
  document.getElementById('smartTiming').checked = settings.smartTiming
  document.getElementById('exerciseSuggestions').checked = settings.exerciseSuggestions

  // Selects
  document.getElementById('pomodoroInterval').value = settings.pomodoroInterval
  document.getElementById('soundType').value = settings.soundType
  document.getElementById('theme').value = settings.theme

  // Pomodoro options visibility
  document.getElementById('pomodoroOptions').classList.toggle('visible', settings.pomodoroMode)
}

function setupEventListeners() {
  // Focus threshold (number input)
  const focusThreshold = document.getElementById('focusThreshold')
  focusThreshold.addEventListener('change', (e) => {
    let value = parseInt(e.target.value)
    // Clamp value between 5 and 180
    value = Math.max(5, Math.min(180, value || 45))
    e.target.value = value
    updateSetting('focusThreshold', value)
  })

  const breakDuration = document.getElementById('breakDuration')
  breakDuration.addEventListener('input', (e) => {
    document.getElementById('breakDurationValue').textContent = `${e.target.value} min`
  })
  breakDuration.addEventListener('change', (e) => {
    updateSetting('breakDuration', parseInt(e.target.value))
  })

  // Toggles
  document.getElementById('pomodoroMode').addEventListener('change', (e) => {
    updateSetting('pomodoroMode', e.target.checked)
    document.getElementById('pomodoroOptions').classList.toggle('visible', e.target.checked)
  })

  document.getElementById('notificationsEnabled').addEventListener('change', (e) => {
    updateSetting('notificationsEnabled', e.target.checked)
    if (e.target.checked) {
      Notification.requestPermission()
    }
  })

  document.getElementById('soundEnabled').addEventListener('change', (e) => {
    updateSetting('soundEnabled', e.target.checked)
  })

  document.getElementById('dimmerEnabled').addEventListener('change', (e) => {
    updateSetting('dimmerEnabled', e.target.checked)
  })

  document.getElementById('meetingDetection').addEventListener('change', (e) => {
    updateSetting('meetingDetection', e.target.checked)
  })

  document.getElementById('smartTiming').addEventListener('change', (e) => {
    updateSetting('smartTiming', e.target.checked)
  })

  document.getElementById('exerciseSuggestions').addEventListener('change', (e) => {
    updateSetting('exerciseSuggestions', e.target.checked)
  })

  // Selects
  document.getElementById('pomodoroInterval').addEventListener('change', (e) => {
    updateSetting('pomodoroInterval', e.target.value)
  })

  document.getElementById('soundType').addEventListener('change', (e) => {
    updateSetting('soundType', e.target.value)
  })

  document.getElementById('theme').addEventListener('change', (e) => {
    updateSetting('theme', e.target.value)
    applyTheme(e.target.value)
  })

  // Buttons
  document.getElementById('testSound').addEventListener('click', testSound)
  document.getElementById('exportData').addEventListener('click', exportData)
  document.getElementById('resetData').addEventListener('click', resetData)
}

async function updateSetting(key, value) {
  settings[key] = value
  await chrome.storage.sync.set({ settings })

  // Notify background script
  chrome.runtime.sendMessage({ type: 'SETTINGS_UPDATED', settings })

  showToast('Settings saved')
}

function applyTheme(theme) {
  if (theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    document.body.classList.toggle('light', !prefersDark)
  } else {
    document.body.classList.toggle('light', theme === 'light')
  }
}

function testSound() {
  chrome.runtime.sendMessage({ type: 'TEST_SOUND', soundType: settings.soundType })
  showToast('Playing sound...')
}

async function exportData() {
  const data = await chrome.storage.local.get(null)
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = `pulsedesk-export-${new Date().toISOString().split('T')[0]}.json`
  a.click()

  URL.revokeObjectURL(url)
  showToast('Data exported')
}

async function resetData() {
  if (confirm('Are you sure? This will delete all your tracking history.')) {
    await chrome.storage.local.clear()
    await chrome.storage.sync.set({ settings: DEFAULT_SETTINGS })
    settings = { ...DEFAULT_SETTINGS }
    applySettingsToUI()
    showToast('All data reset')
  }
}

function showToast(message) {
  const toast = document.getElementById('toast')
  toast.textContent = message
  toast.classList.add('visible')

  setTimeout(() => {
    toast.classList.remove('visible')
  }, 2000)
}

init()
