import { Link } from 'react-router-dom'

export default function Home({ signedIn }: { signedIn: boolean }) {
  return (
    <main className="landing">
      <nav className="landing-nav shell">
        <Link className="brand" to="/"><span className="brand-mark">m</span> meetly</Link>
        <div className="nav-actions">
          <Link className="nav-link" to={signedIn ? '/dashboard' : '/signin'}>{signedIn ? 'Dashboard' : 'Sign in'}</Link>
          {!signedIn && <Link className="button button-primary button-small" to="/signup">Get started <span>↗</span></Link>}
        </div>
      </nav>
      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A calmer way to meet</div>
          <h1>Make room for<br /><span>good conversations.</span></h1>
          <p className="hero-description">Plan your next meeting, keep the details together, and give every conversation a little more focus.</p>
          <div className="hero-actions">
            <Link className="button button-primary" to={signedIn ? '/dashboard' : '/signup'}>{signedIn ? 'Open dashboard' : 'Create your account'} <span>↗</span></Link>
            {!signedIn && <Link className="button button-quiet" to="/signin">I already have an account</Link>}
          </div>
          <div className="hero-note"><span className="avatar-stack"><i>M</i><i>A</i><i>J</i></span><span>Made for the conversations that matter</span></div>
        </div>
        <div className="hero-art" aria-label="A preview of the Meetly meeting dashboard">
          <div className="art-glow" />
          <div className="preview-window">
            <div className="preview-top"><div className="window-dots"><i /><i /><i /></div><span>MEETLY / YOUR SPACE</span><div className="preview-user">M</div></div>
            <div className="preview-content"><div className="preview-sidebar"><span className="side-logo">m</span><span className="side-item selected">▦</span><span className="side-item">◷</span><span className="side-item">⚙</span></div>
              <div className="preview-main"><div className="preview-date">MONDAY, OCTOBER 21</div><h3>Your meetings</h3><p className="preview-sub">A little space for what’s next.</p><div className="preview-meeting featured"><span className="meeting-time">09:30 <small>AM</small></span><span className="meeting-color purple" /><div><b>Product catch-up</b><small>Weekly sync · 45 min</small></div><span className="meeting-arrow">↗</span></div><div className="preview-meeting"><span className="meeting-time">01:00 <small>PM</small></span><span className="meeting-color orange" /><div><b>Ideas &amp; inspiration</b><small>Planning session · 1 hr</small></div><span className="meeting-arrow">↗</span></div><div className="preview-meeting"><span className="meeting-time">03:15 <small>PM</small></span><span className="meeting-color green" /><div><b>Project check-in</b><small>Team conversation · 30 min</small></div><span className="meeting-arrow">↗</span></div></div>
            </div>
          </div>
          <div className="floating-note"><span className="note-check">✓</span><span><b>You’re all set</b><small>Your next meeting is ready</small></span></div>
          <div className="art-caption">YOUR DAY, WITH A LITTLE MORE CLARITY</div>
        </div>
      </section>
      <footer className="landing-footer shell"><span>Thoughtful meetings start here.</span><span>© 2025 Meetly</span></footer>
    </main>
  )
}
