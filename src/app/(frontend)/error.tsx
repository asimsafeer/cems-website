'use client'

import Link from 'next/link'
import { useEffect } from 'react'

/** A page failed to render. Plain wording; the cause stays in the server logs (the digest links the two). */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // The message and stack are hidden from visitors in production; the digest is enough to find the log entry.
    console.error('Route error', error.digest ?? '')
  }, [error])

  return (
    <div className="wrap notfound" role="alert">
      <p className="eyebrow">Something went wrong</p>
      <h1>We could not load this page</h1>
      <p className="lead">
        This is a fault on our side, not something you did. Please try again, or go back to the home
        page.
      </p>
      {error.digest ? <p className="notfound__ref">Reference: {error.digest}</p> : null}
      <p className="notfound__actions">
        <button className="btn" onClick={() => reset()} type="button">
          Try again
        </button>{' '}
        <Link className="btn btn--ghost" href="/">
          Go to the home page
        </Link>
      </p>
    </div>
  )
}
