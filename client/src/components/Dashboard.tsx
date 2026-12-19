import { FormEvent, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { createMeeting, deleteMeeting, getMeetings } from '../api/meetings'
import { getProfile } from '../api/auth'
import { getErrorMessage, tokenStore } from '../api/client'
import type { CreateMeetingInput, Meeting, User } from '../types'
import ConfirmDeleteDialog from './ConfirmDeleteDialog'

function prettyDate(date: string) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(date))
}
function prettyTime(date: string) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(date))
}
function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}
function localDateTimeValue(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export default function Dashboard({ onSignOut }: { onSignOut: () => void }) {
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [profile, setProfile] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Meeting | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [notice, setNotice] = useState('')
  const profileRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const stateNotice = (location.state as { notice?: unknown } | null)?.notice
    if (typeof stateNotice === 'string') setNotice(stateNotice)
  }, [location.state])

  async function load() {
    setLoading(true)
    setLoadError('')
    try {
      const [items, me] = await Promise.all([getMeetings(), getProfile()])
      setMeetings(items)
      setProfile(me)
    } catch (error) {
      setLoadError(getErrorMessage(error, 'Could not load your meetings.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])
  useEffect(() => {
    const dismiss = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', dismiss)
    return () => document.removeEventListener('mousedown', dismiss)
  }, [])

  async function submitMeeting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const start = new Date(String(form.get('start')))
    const endValue = String(form.get('end') ?? '')
    const end = endValue ? new Date(endValue) : null
    if (end && end < start) {
      setCreateError('The end time should be after the start time.')
      return
    }
    const input: CreateMeetingInput = {
      title: String(form.get('title')).trim(),
      meeting_description: String(form.get('description')).trim() || null,
      meeting_start_time: start.toISOString(),
      meeting_end_time: end?.toISOString() ?? null,
    }
    setCreating(true)
    setCreateError('')
    try {
      const meeting = await createMeeting(input)
      setMeetings((current) => [meeting, ...current].sort((a, b) => b.created_at.localeCompare(a.created_at)))
      setShowCreate(false)
      navigate(`/meetings/${meeting.id}`)
    } catch (error) {
      setCreateError(getErrorMessage(error, 'Could not create the meeting.'))
    } finally {
      setCreating(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      const response = await deleteMeeting(deleteTarget.id)
      setMeetings((current) => current.filter((meeting) => meeting.id !== deleteTarget.id))
      setNotice(response.message)
      setDeleteTarget(null)
    } catch (error) {
      setDeleteError(getErrorMessage(error, 'Could not delete this meeting.'))
    } finally {
      setDeleting(false)
    }
  }

  function openDeleteDialog(meeting: Meeting) {
    setDeleteError('')
    setDeleteTarget(meeting)
  }

  function signOut() {
    tokenStore.clear()
    onSignOut()
    navigate('/signin')
  }

  const upcoming = meetings.filter((meeting) => new Date(meeting.meeting_start_time) >= new Date()).length

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand sidebar-brand" to="/"><span className="brand-mark">m</span> meetly</Link>
        <div className="sidebar-label">WORKSPACE</div>
        <Link className="sidebar-link active" to="/dashboard"><span>▦</span> Overview</Link>
        <div className="sidebar-label sidebar-label-spaced">YOUR SPACE</div>
        <button className="sidebar-link" onClick={() => setShowCreate(true)}><span>＋</span> New meeting</button>
        <div className="sidebar-bottom"><div className="sidebar-tip"><span className="tip-spark">✳</span><b>Make it a good one.</b><p>Every great conversation starts with showing up.</p></div><button className="sidebar-link" onClick={signOut}><span>↗</span> Sign out</button></div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header"><div className="breadcrumb">Workspace <span>/</span> <b>Overview</b></div><div className="header-right"><span className="header-date">{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</span><div className="profile-anchor" ref={profileRef}>
          <button className="profile-trigger" aria-label="Open profile menu" aria-expanded={profileOpen} onClick={() => setProfileOpen((open) => !open)}>{profile?.profile_pic ? <img src={profile.profile_pic} alt="" /> : <span>{profile ? initials(profile.name) : '·'}</span>}<i /></button>
          {profileOpen && <div className="profile-popover"><div className="popover-person"><div className="popover-avatar">{profile ? initials(profile.name) : '·'}</div><div><b>{profile?.name || 'Your profile'}</b><span>{profile?.email || 'Loading profile…'}</span></div></div><div className="popover-divider" /><button onClick={signOut}>Sign out <span>↗</span></button></div>}
        </div></div></header>

        <section className="welcome-row"><div><p className="eyebrow">YOUR MEETING SPACE</p><h1>{profile ? `Good to see you, ${profile.name.split(' ')[0]}.` : 'Your meetings, together.'}</h1><p className="welcome-sub">Here’s what’s happening in your space.</p></div><button className="button button-primary" onClick={() => setShowCreate(true)}><span className="plus-icon">＋</span> Create a meeting</button></section>

        <section className="stats-row"><div className="stat-card"><span className="stat-icon lavender">▦</span><span className="stat-label">TOTAL MEETINGS</span><strong>{loading ? '—' : meetings.length}</strong><small>In your workspace</small></div><div className="stat-card"><span className="stat-icon peach">◷</span><span className="stat-label">UPCOMING</span><strong>{loading ? '—' : upcoming}</strong><small>Ready to look forward to</small></div><div className="stat-card stat-card-note"><span className="note-asterisk">✳</span><div><b>Good things happen<br />when we make time.</b><small>Start with a conversation.</small></div></div></section>

        <section className="meetings-section"><div className="section-heading"><div><p className="eyebrow">YOUR CALENDAR</p><h2>All meetings <span>{meetings.length}</span></h2></div><button className="text-button" onClick={() => setShowCreate(true)}>＋ New meeting</button></div>
          {notice && <div className="success-banner" role="status"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice('')}>×</button></div>}
          {loadError && <div className="inline-error"><span>{loadError}</span><button onClick={() => void load()}>Try again</button></div>}
          {loading ? <div className="loading-card"><span className="spinner" />Gathering your meetings…</div> : meetings.length === 0 ? <div className="empty-state"><div className="empty-illustration"><span>◷</span><i>✳</i></div><h3>A little breathing room.</h3><p>You haven’t planned any meetings yet. Make the first one count.</p><button className="button button-primary" onClick={() => setShowCreate(true)}>Create your first meeting <span>↗</span></button></div> : <div className="meeting-list">{meetings.map((meeting, index) => <div className="meeting-row" key={meeting.id}><Link className="meeting-row-link" to={`/meetings/${meeting.id}`}><div className={`date-block date-${index % 4}`}><b>{new Date(meeting.meeting_start_time).getDate()}</b><span>{new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(meeting.meeting_start_time)).toUpperCase()}</span></div><div className="meeting-row-main"><b>{meeting.title}</b><span>{meeting.meeting_description || 'No description added'}</span></div><div className="meeting-row-time"><b>{prettyTime(meeting.meeting_start_time)}</b><span>{prettyDate(meeting.meeting_start_time)}</span></div><span className="row-arrow">↗</span></Link><button type="button" className="meeting-join-button" onClick={() => navigate(`/prejoin/${meeting.id}`)}>Join</button><button className="meeting-delete-button" onClick={() => openDeleteDialog(meeting)} aria-label={`Delete ${meeting.title}`}>Delete</button></div>)}</div>}
        </section>
      </main>

      <ConfirmDeleteDialog meetingTitle={deleteTarget?.title ?? null} busy={deleting} error={deleteError} onCancel={() => setDeleteTarget(null)} onConfirm={() => void confirmDelete()} />

      {showCreate && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCreate(false) }}><section className="meeting-modal" role="dialog" aria-modal="true" aria-labelledby="create-title"><button className="modal-close" aria-label="Close" onClick={() => setShowCreate(false)}>×</button><p className="eyebrow">MAKE SOME SPACE</p><h2 id="create-title">Create a meeting</h2><p className="modal-intro">Set the details and we’ll get it on your calendar.</p>{createError && <div className="form-error">{createError}</div>}<form className="meeting-form" onSubmit={submitMeeting}><label>Meeting title<input name="title" placeholder="e.g. Project catch-up" required maxLength={180} /></label><label>A few details <span className="optional">OPTIONAL</span><textarea name="description" rows={3} placeholder="What would you like to talk about?" /></label><div className="form-grid"><label>Starts<input name="start" type="datetime-local" required defaultValue={localDateTimeValue(new Date(Date.now() + 60 * 60 * 1000))} /></label><label>Ends <span className="optional">OPTIONAL</span><input name="end" type="datetime-local" /></label></div><div className="modal-actions"><button type="button" className="button button-quiet" onClick={() => setShowCreate(false)}>Cancel</button><button type="submit" className="button button-primary" disabled={creating}>{creating ? 'Creating…' : 'Create meeting'} <span>↗</span></button></div></form></section></div>}
    </div>
  )
}
