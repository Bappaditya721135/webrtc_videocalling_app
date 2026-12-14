interface ConfirmDeleteDialogProps {
  meetingTitle: string | null
  busy: boolean
  error: string
  onCancel: () => void
  onConfirm: () => void
}

export default function ConfirmDeleteDialog({
  meetingTitle,
  busy,
  error,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  if (!meetingTitle) return null

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel()
    }}>
      <section className="confirm-delete-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-meeting-title">
        <div className="delete-warning-icon" aria-hidden="true">!</div>
        <p className="eyebrow">PLEASE CONFIRM</p>
        <h2 id="delete-meeting-title">Delete this meeting?</h2>
        <p className="delete-copy"><b>{meetingTitle}</b> will be permanently removed from your meetings.</p>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={onCancel} disabled={busy}>Keep meeting</button>
          <button type="button" className="button button-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete meeting'}</button>
        </div>
      </section>
    </div>
  )
}
