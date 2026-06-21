import { useState, useEffect } from 'react'
import { mockDayData, generateLiveData } from '../data/mockData'

const STORAGE_KEY = 'pulsedesk_data'

export default function useActivityData() {
  const [data, setData] = useState(null)
  const [isFromExtension, setIsFromExtension] = useState(false)

  const loadData = () => {
    // Try to read from localStorage (synced by extension)
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        // Check if data is from today
        const today = new Date().toISOString().split('T')[0]
        if (parsed.today === today) {
          // If we have a current session, calculate live time
          let stats = { ...parsed.stats }

          if (parsed.currentSessionStart && parsed.isLive) {
            // Recalculate current session time for live updates
            const currentSessionMs = Date.now() - parsed.currentSessionStart
            // Stats already include the session time from content.js,
            // but we need to keep updating it client-side
            stats.activeTimeMs = (parsed.stats?.activeTimeMs || 0)
          }

          setData({
            ...parsed,
            stats,
          })
          setIsFromExtension(true)
          return
        }
      } catch (e) {
        console.warn('Failed to parse stored activity data')
      }
    }

    // Fall back to mock data
    setData(generateLiveData())
    setIsFromExtension(false)
  }

  useEffect(() => {
    loadData()

    // Refresh data every 5 seconds to get live updates
    const interval = setInterval(loadData, 5000)

    return () => clearInterval(interval)
  }, [])

  return { data, isFromExtension }
}
