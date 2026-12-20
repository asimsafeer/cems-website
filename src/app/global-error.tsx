'use client'

/**
 * Last resort: the root layout itself failed. It replaces the whole document, so it carries its
 * own html and body, plain inline styles and no stack trace.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: 'system-ui, sans-serif',
          margin: 0,
          padding: '12vh 24px',
          background: '#fff',
          color: '#1e1e1e',
        }}
      >
        <main style={{ maxWidth: 560, margin: '0 auto' }}>
          <h1>Something went wrong</h1>
          <p>
            The page could not be loaded. This is a fault on our side. Please try again in a moment.
          </p>
          {error.digest ? <p>Reference: {error.digest}</p> : null}
          <button
            onClick={() => reset()}
            style={{
              padding: '12px 20px',
              font: 'inherit',
              background: '#ea7622',
              color: '#1e1e1e',
              border: 0,
              borderRadius: 6,
              cursor: 'pointer',
            }}
            type="button"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
