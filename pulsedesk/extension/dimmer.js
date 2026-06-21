// PulseDesk Screen Dimmer
// Injects a gentle overlay when break is due

let dimmerElement = null
let currentExercise = null
let breakTimer = null
let breakStartTime = null

// Check if extension context is still valid
function isExtensionValid() {
  try {
    return chrome.runtime?.id != null
  } catch {
    return false
  }
}

function createDimmer() {
  if (dimmerElement) return

  dimmerElement = document.createElement('div')
  dimmerElement.id = 'pulsedesk-dimmer'
  dimmerElement.innerHTML = `
    <div id="pulsedesk-dimmer-content">
      <div id="pulsedesk-dimmer-icon">🧘</div>
      <h2 id="pulsedesk-dimmer-title">Time for a break</h2>
      <p id="pulsedesk-dimmer-subtitle">You've been focused for a while. Take a moment to move.</p>

      <div id="pulsedesk-dimmer-exercise">
        <div id="pulsedesk-dimmer-exercise-name">
          <span id="pulsedesk-exercise-icon"></span>
          <span id="pulsedesk-exercise-title"></span>
        </div>
        <p id="pulsedesk-dimmer-exercise-desc"></p>
      </div>

      <div id="pulsedesk-dimmer-timer">
        <div id="pulsedesk-dimmer-timer-circle">
          <svg width="120" height="120">
            <circle class="bg" cx="60" cy="60" r="54" />
            <circle class="progress" cx="60" cy="60" r="54"
              stroke-dasharray="339.292" stroke-dashoffset="0" />
          </svg>
          <span id="pulsedesk-dimmer-timer-text">5:00</span>
        </div>
        <span id="pulsedesk-dimmer-timer-label">Break time remaining</span>
      </div>

      <div id="pulsedesk-dimmer-buttons">
        <button class="pulsedesk-dimmer-btn primary" id="pulsedesk-start-break">
          Take a Break
        </button>
        <button class="pulsedesk-dimmer-btn secondary" id="pulsedesk-dismiss">
          Not now
        </button>
      </div>
    </div>
  `

  document.body.appendChild(dimmerElement)

  // Event listeners
  document.getElementById('pulsedesk-start-break').addEventListener('click', startBreak)
  document.getElementById('pulsedesk-dismiss').addEventListener('click', dismissDimmer)

  // Click outside to dismiss
  dimmerElement.addEventListener('click', (e) => {
    if (e.target === dimmerElement) {
      dismissDimmer()
    }
  })

  // Escape to dismiss
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dimmerElement.classList.contains('active')) {
      dismissDimmer()
    }
  })
}

function showDimmer(exercise = null, focusMinutes = 45) {
  createDimmer()

  currentExercise = exercise

  // Update subtitle with focus time
  document.getElementById('pulsedesk-dimmer-subtitle').textContent =
    `You've been focused for ${focusMinutes} minutes. Take a moment to move.`

  // Show exercise suggestion if provided
  const exerciseEl = document.getElementById('pulsedesk-dimmer-exercise')
  if (exercise) {
    document.getElementById('pulsedesk-exercise-icon').textContent = exercise.icon
    document.getElementById('pulsedesk-exercise-title').textContent = exercise.name
    document.getElementById('pulsedesk-dimmer-exercise-desc').textContent = exercise.description
    exerciseEl.classList.add('visible')
  } else {
    exerciseEl.classList.remove('visible')
  }

  // Reset to initial state
  document.getElementById('pulsedesk-dimmer-timer').classList.remove('visible')
  document.getElementById('pulsedesk-dimmer-buttons').style.display = 'flex'
  document.getElementById('pulsedesk-start-break').textContent = 'Take a Break'
  document.getElementById('pulsedesk-dismiss').style.display = 'block'

  dimmerElement.classList.add('active')
}

function startBreak() {
  const timerEl = document.getElementById('pulsedesk-dimmer-timer')
  const startBtn = document.getElementById('pulsedesk-start-break')
  const dismissBtn = document.getElementById('pulsedesk-dismiss')

  // Show timer, hide dismiss
  timerEl.classList.add('visible')
  dismissBtn.style.display = 'none'
  startBtn.textContent = 'End Break'
  startBtn.onclick = endBreak

  // Update title
  document.getElementById('pulsedesk-dimmer-title').textContent = 'Break in progress'
  document.getElementById('pulsedesk-dimmer-icon').textContent = '✨'

  // Start timer (5 minutes default)
  const breakDuration = 5 * 60 // seconds
  breakStartTime = Date.now()

  const progressCircle = document.querySelector('#pulsedesk-dimmer-timer-circle .progress')
  const circumference = 2 * Math.PI * 54 // 339.292

  breakTimer = setInterval(() => {
    const elapsed = Math.floor((Date.now() - breakStartTime) / 1000)
    const remaining = Math.max(0, breakDuration - elapsed)

    // Update timer text
    const mins = Math.floor(remaining / 60)
    const secs = remaining % 60
    document.getElementById('pulsedesk-dimmer-timer-text').textContent =
      `${mins}:${secs.toString().padStart(2, '0')}`

    // Update progress circle
    const progress = elapsed / breakDuration
    progressCircle.style.strokeDashoffset = circumference * (1 - progress)

    if (remaining <= 0) {
      endBreak()
    }
  }, 1000)

  // Notify background (safely)
  if (isExtensionValid()) {
    try {
      chrome.runtime.sendMessage({ type: 'TAKE_BREAK' })
    } catch (e) {
      // Extension context invalidated
    }
  }
}

function endBreak() {
  if (breakTimer) {
    clearInterval(breakTimer)
    breakTimer = null
  }

  // Notify background (safely)
  if (isExtensionValid()) {
    try {
      chrome.runtime.sendMessage({ type: 'END_BREAK' })
    } catch (e) {
      // Extension context invalidated
    }
  }

  dismissDimmer()
}

function dismissDimmer() {
  if (breakTimer) {
    clearInterval(breakTimer)
    breakTimer = null
  }

  if (dimmerElement) {
    dimmerElement.classList.remove('active')
  }
}

// Listen for messages from background (safely)
try {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'SHOW_DIMMER') {
      showDimmer(message.exercise, message.focusMinutes)
      sendResponse({ success: true })
    } else if (message.type === 'HIDE_DIMMER') {
      dismissDimmer()
      sendResponse({ success: true })
    }
  })
} catch (e) {
  // Extension context already invalid
}
