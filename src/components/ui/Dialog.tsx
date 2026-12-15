'use client'

import { type ReactNode, useEffect, useId, useRef } from 'react'

type Props = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  className?: string
  /** Hide the visible title bar text but keep it for screen readers. */
  hideTitle?: boolean
}

/**
 * Modal built on the native <dialog>: focus is trapped, the page behind is inert, Escape closes,
 * and focus returns to the control that opened it. Clicking the backdrop closes it.
 */
export function Dialog({ open, onClose, title, children, className, hideTitle }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- backdrop click is a pointer shortcut; Escape and the Close button are the keyboard routes
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={['dialog', className].filter(Boolean).join(' ')}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> element itself, not on its content.
        if (event.target === ref.current) onClose()
      }}
      onClose={onClose}
    >
      <div className="dialog__bar">
        <h2 className={hideTitle ? 'sr-only dialog__title' : 'dialog__title'} id={titleId}>
          {title}
        </h2>
        <button aria-label="Close" className="icon-btn" type="button" onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {open ? children : null}
    </dialog>
  )
}
