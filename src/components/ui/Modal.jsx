export function Modal({ open, onClose, title, children }) {
  if (!open) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        {title && (
          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0F1B3B', marginBottom: 20, marginTop: 0 }}>
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  )
}
