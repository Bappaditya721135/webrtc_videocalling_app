import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteMeeting, getMeeting } from '../api/meetings'
import { getErrorMessage } from '../api/client'
import type { Meeting } from '../types'
import ConfirmDeleteDialog from './ConfirmDeleteDialog'

export default function MeetingDetails() {
  const { meetingId = '' } = useParams()
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    getMeeting(meetingId).then(setMeeting).catch((requestError) => setError(getErrorMessage(requestError, 'Could not load this meeting.'))).finally(() => setLoading(false))
  }, [meetingId])

  async function confirmDelete() {
    if (!meeting) return
    setDeleting(true)
    setDeleteError('')
    try {
      const response = await deleteMeeting(meeting.id)
      navigate('/dashboard', { state: { notice: response.message } })
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError, 'Could not delete this meeting.'))
    } finally {
      setDeleting(false)
    }
  }

  return <div className="app-shell"><aside className="sidebar"><Link className="brand sidebar-brand" to="/"><span className="brand-mark">m</span> meetly</Link><div className="sidebar-label">WORKSPACE</div><Link className="sidebar-link" to="/dashboard"><span>▦</span> Overview</Link></aside><main className="dashboard-main"><header className="dashboard-header"><Link className="breadcrumb breadcrumb-link" to="/dashboard">Workspace <span>/</span> Overview <span>/</span> <b>Meeting details</b></Link></header><div className="detail-wrap"><Link to="/dashboard" className="back-link">← Back to meetings</Link>{loading ? <div className="loading-card"><span className="spinner" />Loading meeting details…</div> : error || !meeting ? <div className="inline-error">{error || 'Meeting not found.'}</div> : <article className="detail-card"><div className="detail-topline"><span className="detail-icon">◷</span><span className="eyebrow">MEETING DETAILS</span></div><h1>{meeting.title}</h1><p className="detail-description">{meeting.meeting_description || 'No description was added for this meeting.'}</p><div className="detail-divider"/><div className="detail-facts"><div><span className="fact-icon">▣</span><span><small>DATE</small><b>{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(meeting.meeting_start_time))}</b></span></div><div><span className="fact-icon">◷</span><span><small>TIME</small><b>{new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(meeting.meeting_start_time))}{meeting.meeting_end_time && ` – ${new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(meeting.meeting_end_time))}`}</b></span></div><div><span className="fact-icon">✳</span><span><small>CREATED</small><b>{new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(meeting.created_at))}</b></span></div></div><div className="detail-actions"><button className="button button-danger" onClick={() => { setDeleteError(''); setShowDelete(true) }}>Delete meeting</button></div></article>}</div></main><ConfirmDeleteDialog meetingTitle={showDelete ? meeting?.title ?? null : null} busy={deleting} error={deleteError} onCancel={() => setShowDelete(false)} onConfirm={() => void confirmDelete()} /></div>
}
