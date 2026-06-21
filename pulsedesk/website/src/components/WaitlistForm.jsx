import { useState } from 'react'
import './WaitlistForm.css'

export default function WaitlistForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle, loading, success, error

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!email || !email.includes('@')) {
      return
    }

    setStatus('loading')

    // For demo purposes, simulate a successful submission
    // In production, replace with Formspree endpoint:
    // await fetch('https://formspree.io/f/YOUR_FORM_ID', {
    //   method: 'POST',
    //   body: JSON.stringify({ email }),
    //   headers: { 'Content-Type': 'application/json' },
    // })

    setTimeout(() => {
      setStatus('success')
      // Store locally for demo
      const waitlist = JSON.parse(localStorage.getItem('pulsedesk_waitlist') || '[]')
      waitlist.push({ email, timestamp: Date.now() })
      localStorage.setItem('pulsedesk_waitlist', JSON.stringify(waitlist))
    }, 800)
  }

  if (status === 'success') {
    return (
      <div className="waitlist-success">
        <span className="success-icon">&#10003;</span>
        <p>You're on the list! We'll notify you when PulseDesk launches.</p>
      </div>
    )
  }

  return (
    <form className="waitlist-form" onSubmit={handleSubmit}>
      <div className="input-wrapper">
        <input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'loading'}
          required
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={status === 'loading'}
        >
          {status === 'loading' ? 'Joining...' : 'Join Waitlist'}
        </button>
      </div>
      <p className="waitlist-note">No spam, ever. Just launch updates.</p>
    </form>
  )
}
