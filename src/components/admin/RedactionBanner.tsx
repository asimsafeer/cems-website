import type { UIFieldServerComponent } from 'payload'

/** Prominent warning at the top of the document form. Server component: no client JS. */
export const RedactionBanner: UIFieldServerComponent = () => (
  <div
    role="note"
    style={{
      border: '2px solid var(--theme-warning-500, #d97706)',
      background: 'var(--theme-warning-100, #fef3c7)',
      color: 'var(--theme-warning-900, #78350f)',
      borderRadius: 4,
      padding: '12px 16px',
      marginBottom: 24,
      fontWeight: 600,
    }}
  >
    Only upload redacted PDFs. No contract values, PO numbers or personal contact details.
  </div>
)
