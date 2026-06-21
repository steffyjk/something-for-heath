// PulseDesk Onboarding

let currentStep = 1
const totalSteps = 5

function updateUI() {
  // Update steps
  document.querySelectorAll('.step').forEach((step, index) => {
    step.classList.toggle('active', index + 1 === currentStep)
  })

  // Update progress dots
  document.querySelectorAll('.dot').forEach((dot, index) => {
    dot.classList.toggle('active', index + 1 <= currentStep)
  })
}

function nextStep() {
  if (currentStep < totalSteps) {
    currentStep++
    updateUI()
  }
}

function prevStep() {
  if (currentStep > 1) {
    currentStep--
    updateUI()
  }
}

function getFocusValue() {
  const selected = document.querySelector('input[name="focus"]:checked')
  if (!selected) return 45

  if (selected.value === 'custom') {
    const customInput = document.getElementById('customFocusInput')
    const customValue = parseInt(customInput.value)
    if (customValue && customValue >= 5 && customValue <= 180) {
      return customValue
    }
    return 45 // fallback
  }

  return parseInt(selected.value)
}

async function completeSetup() {
  const focusValue = getFocusValue()
  const notifValue = document.querySelector('input[name="notif"]:checked')?.value || 'smart'

  // Save settings
  const settings = {
    focusThreshold: focusValue,
    smartTiming: notifValue === 'smart',
    notificationsEnabled: true,
    onboardingCompleted: true,
  }

  try {
    await chrome.storage.sync.set({ settings })
  } catch (e) {
    console.log('Could not save settings', e)
  }

  // Move to final step
  currentStep = 5
  updateUI()
}

function openDashboard() {
  chrome.tabs.create({ url: 'http://localhost:5173/dashboard' })
}

function closeTab() {
  chrome.tabs.getCurrent((tab) => {
    if (tab) {
      chrome.tabs.remove(tab.id)
    }
  })
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Bind button clicks
  document.querySelectorAll('[data-action="next"]').forEach(btn => {
    btn.addEventListener('click', nextStep)
  })

  document.querySelectorAll('[data-action="prev"]').forEach(btn => {
    btn.addEventListener('click', prevStep)
  })

  document.querySelectorAll('[data-action="complete"]').forEach(btn => {
    btn.addEventListener('click', completeSetup)
  })

  document.querySelectorAll('[data-action="dashboard"]').forEach(btn => {
    btn.addEventListener('click', openDashboard)
  })

  document.querySelectorAll('[data-action="close"]').forEach(btn => {
    btn.addEventListener('click', closeTab)
  })

  // Handle radio button selection UI
  document.querySelectorAll('.radio-option').forEach(option => {
    option.addEventListener('click', () => {
      const input = option.querySelector('input')
      if (!input) return

      const name = input.name

      // Remove selected class from siblings
      option.parentElement.querySelectorAll('.radio-option').forEach(opt => {
        opt.classList.remove('selected')
      })

      // Add to this one
      option.classList.add('selected')
      input.checked = true

      // Show/hide custom input for focus time
      if (name === 'focus') {
        const customGroup = document.getElementById('customFocusGroup')
        if (input.value === 'custom') {
          customGroup.classList.add('visible')
          document.getElementById('customFocusInput').focus()
        } else {
          customGroup.classList.remove('visible')
        }
      }
    })
  })

  // Initialize UI
  updateUI()
})
