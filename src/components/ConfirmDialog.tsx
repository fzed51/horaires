import { useEffect, useRef } from 'react'

type Props = {
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/** Fenêtre de confirmation, ouverte tant que le composant est affiché. */
export function ConfirmDialog({ message, confirmLabel, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  // showModal garde le focus dans la fenêtre et permet de fermer avec Échap.
  useEffect(() => ref.current?.showModal(), [])

  return (
    <dialog ref={ref} aria-label={confirmLabel} onClose={onCancel}>
      <p>{message}</p>
      <div className="actions">
        <button type="button" onClick={onCancel}>Annuler</button>
        <button type="button" className="main" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  )
}
