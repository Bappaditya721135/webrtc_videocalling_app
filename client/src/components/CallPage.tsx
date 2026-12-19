import { useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

export default function CallPage() {
  const { meetingId = '' } = useParams()
  const navigate = useNavigate()
  const checked = useRef(false)

  useEffect(() => {
    // Avoid checking twice during React Strict Mode's development checks.
    if (checked.current) return
    checked.current = true

    const key = `joining:${meetingId}`
    const cameFromPrejoin = sessionStorage.getItem(key) === 'true'
    sessionStorage.removeItem(key)

    if (!cameFromPrejoin) {
      navigate(`/prejoin/${meetingId}`, { replace: true })
    }
  }, [meetingId, navigate])

  return (
  <main className="call-page">
    <h2>Meeting Call Page</h2>
  </main>
)
}