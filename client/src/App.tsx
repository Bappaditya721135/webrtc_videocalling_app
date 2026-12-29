import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { tokenStore } from './api/client'
import AuthPage from './components/AuthPage'
import Dashboard from './components/Dashboard'
import Home from './components/Home'
import MeetingDetails from './components/MeetingDetails'
import PreJoin from './components/Prejoin'
import CallPage from './components/CallPage'

function Protected({ children }: { children: JSX.Element }) {
  return tokenStore.access() ? children : <Navigate to="/signin" replace />
}

export default function App() {
  const [signedIn, setSignedIn] = useState(Boolean(tokenStore.access()))
  const navigate = useNavigate()

  useEffect(() => {
    const expire = () => {
      setSignedIn(false)
      navigate('/signin', { replace: true })
    }
    window.addEventListener('meetly:session-expired', expire)
    return () => window.removeEventListener('meetly:session-expired', expire)
  }, [navigate])

  return (
    <Routes>
      <Route path="/" element={<Home signedIn={signedIn} />} />
      <Route path="/signin" element={<AuthPage mode="signin" onAuthenticated={() => setSignedIn(true)} />} />
      <Route path="/signup" element={<AuthPage mode="signup" onAuthenticated={() => setSignedIn(true)} />} />
      <Route path="/dashboard" element={<Protected><Dashboard onSignOut={() => setSignedIn(false)} /></Protected>} />
      <Route path="/meetings/:meetingId" element={<Protected><MeetingDetails /></Protected>} />
      <Route path="/prejoin/:meetingId" element={<Protected><PreJoin /></Protected>} />
      <Route path="/call/:meetingId" element={<Protected><CallPage /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
