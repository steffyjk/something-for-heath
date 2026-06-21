// PulseDesk Content Script
// Syncs extension data to website localStorage

const STORAGE_KEY = 'pulsedesk_data'

// Check if extension context is still valid
function isExtensionValid() {
  try {
    return chrome.runtime?.id != null
  } catch {
    return false
  }
}

async function syncToLocalStorage() {
  // Don't try to sync if extension was reloaded/uninstalled
  if (!isExtensionValid()) {
    console.log('PulseDesk: Extension context invalidated, stopping sync')
    clearInterval(syncInterval)
    return
  }

  try {
    const data = await chrome.storage.local.get([
      'today', 'sessions', 'stats',
      '_currentSessionStart', '_currentSessionType', '_state'
    ])

    if (data.today) {
      // Calculate live active time including current session
      let activeTimeMs = data.stats?.activeTimeMs || 0
      let currentSessionStart = null

      // Add current session if in focus
      if (data._state?.isActive && data._state?.currentSessionType === 'focus') {
        currentSessionStart = data._state.currentSessionStart
        const currentSessionMs = Date.now() - currentSessionStart
        activeTimeMs += currentSessionMs
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        today: data.today,
        sessions: data.sessions || [],
        stats: {
          activeTimeMs,
          breaksTaken: data.stats?.breaksTaken || 0,
          streak: data.stats?.streak || 0,
        },
        currentSessionStart,
        isLive: true,
      }))

      console.log('PulseDesk: Synced activity data to website')
    }
  } catch (error) {
    // Extension was likely reloaded - stop trying
    if (error.message?.includes('Extension context invalidated')) {
      console.log('PulseDesk: Extension reloaded, stopping sync')
      clearInterval(syncInterval)
    }
  }
}

// Sync on page load
syncToLocalStorage()

// Listen for storage changes and sync
try {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && isExtensionValid()) {
      syncToLocalStorage()
    }
  })
} catch (e) {
  // Extension context already invalid
}

// Also sync periodically while page is open
const syncInterval = setInterval(() => {
  if (isExtensionValid()) {
    syncToLocalStorage()
  } else {
    clearInterval(syncInterval)
  }
}, 30000) // Every 30 seconds
