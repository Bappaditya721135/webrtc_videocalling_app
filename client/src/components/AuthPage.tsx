import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import { signIn, signUp } from '../api/auth'

export default function AuthPage({ mode, onAuthenticated }: { mode: 'signin' | 'signup'; onAuthenticated: () => void }) {
  const isSignup = mode === 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (isSignup) await signUp(name, email, password)
      else await signIn(email, password)
      onAuthenticated()
      navigate('/dashboard')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to sign in. Check your details and try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand auth-brand" to="/"><span className="brand-mark">m</span> meetly</Link>
      <section className="auth-card">
        <div className="auth-icon">{isSignup ? '✳' : '↗'}</div>
        <p className="eyebrow auth-eyebrow">YOUR SPACE IS WAITING</p>
        <h1>{isSignup ? 'Let’s get you started.' : 'Welcome back.'}</h1>
        <p className="auth-intro">{isSignup ? 'Create an account and bring your meetings together.' : 'Sign in to pick up right where you left off.'}</p>
        {error && <div className="form-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup && <label>Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex Morgan" required maxLength={100} /></label>}
          <label>Email address<input autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
          <label>Password<input autoComplete={isSignup ? 'new-password' : 'current-password'} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'} required minLength={isSignup ? 8 : undefined} maxLength={128} /></label>
          <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'} <span>↗</span></button>
        </form>
        <p className="auth-switch">{isSignup ? 'Already have an account?' : 'New to Meetly?'} <Link to={isSignup ? '/signin' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'}</Link></p>
      </section>
      <p className="auth-footnote">A little more focus for the conversations that matter.</p>
    </main>
  )
}
