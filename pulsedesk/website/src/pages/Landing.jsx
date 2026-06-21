import Navbar from '../components/Navbar'
import DayTimeline from '../components/DayTimeline'
import WaitlistForm from '../components/WaitlistForm'
import { heroTimelineData } from '../data/mockData'
import './Landing.css'

export default function Landing() {
  // Add "current" flag to last focus segment for animation
  const animatedData = heroTimelineData.map((segment, index) => ({
    ...segment,
    isCurrent: index === heroTimelineData.length - 1,
  }))

  return (
    <div className="landing">
      <Navbar />

      {/* Hero */}
      <section className="hero section">
        <div className="container hero-content">
          <h1 className="hero-title">
            Smart breaks,<br />
            <span className="text-gradient">not dumb timers.</span>
          </h1>
          <p className="hero-subtitle">
            PulseDesk watches your work rhythm and nudges you to move
            at natural pause points — not arbitrary 25-minute intervals.
          </p>

          <div className="hero-timeline">
            <DayTimeline
              data={animatedData}
              animate={true}
              startHour={0}
              endHour={4}
            />
          </div>

          <a href="#waitlist" className="btn btn-primary hero-cta">
            Join the Waitlist
          </a>
        </div>
      </section>

      {/* Problem */}
      <section className="problem section">
        <div className="container">
          <h2 className="section-title">The laptop life is killing you softly</h2>
          <div className="problem-grid">
            <div className="problem-card">
              <span className="problem-stat">6.5 hours</span>
              <p>Average daily sitting time for desk workers</p>
            </div>
            <div className="problem-card">
              <span className="problem-stat">40%</span>
              <p>Increased risk of chronic back pain from prolonged sitting</p>
            </div>
            <div className="problem-card">
              <span className="problem-stat">Every 45 min</span>
              <p>How often you should move — but timers don't know when you're deep in flow</p>
            </div>
          </div>
          <p className="problem-note">
            Generic break timers interrupt your best work.
            They don't understand context. PulseDesk does.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="how-it-works section">
        <div className="container">
          <h2 className="section-title">Break reminders that respect your flow</h2>
          <div className="steps-grid">
            <div className="step">
              <span className="step-number">1</span>
              <h3>Install the extension</h3>
              <p>
                A lightweight Chrome extension runs in the background.
                No system permissions, no invasive tracking.
              </p>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <h3>Work naturally</h3>
              <p>
                PulseDesk learns your rhythm by watching tab activity
                and idle time — never what you type or view.
              </p>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <h3>Get smart nudges</h3>
              <p>
                After 45+ minutes of focus, we wait for a natural pause
                (tab switch, idle moment) to suggest a break.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy */}
      <section id="privacy" className="privacy section">
        <div className="container">
          <div className="privacy-card">
            <div className="privacy-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <h2>Privacy isn't an afterthought. It's the architecture.</h2>
            <div className="privacy-points">
              <div className="privacy-point">
                <span className="check">&#10003;</span>
                <p>We track <strong>activity patterns</strong>, not content</p>
              </div>
              <div className="privacy-point">
                <span className="check">&#10003;</span>
                <p><strong>Nothing</strong> is logged about what you type or view</p>
              </div>
              <div className="privacy-point">
                <span className="check">&#10003;</span>
                <p>All data processed <strong>locally first</strong></p>
              </div>
              <div className="privacy-point">
                <span className="check">&#10003;</span>
                <p>Cloud sync is <strong>opt-in only</strong>, aggregate stats only</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Waitlist CTA */}
      <section id="waitlist" className="waitlist section">
        <div className="container waitlist-content">
          <h2>Get early access</h2>
          <p className="waitlist-subtitle">
            Be the first to try PulseDesk when we launch.
            Free for early adopters.
          </p>
          <WaitlistForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-content">
          <span className="footer-copy">
            &copy; {new Date().getFullYear()} PulseDesk
          </span>
          <span className="footer-tagline">
            Built for people who sit too much.
          </span>
        </div>
      </footer>
    </div>
  )
}
