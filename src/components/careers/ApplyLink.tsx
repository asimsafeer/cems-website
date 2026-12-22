'use client'

import { PICK_EVENT } from './ApplyForm'

/** "Apply for this role": a plain link to the form that also picks the role in it. */
export function ApplyLink({ jobId, children }: { jobId: number; children: React.ReactNode }) {
  return (
    <a
      className="btn"
      href={`/careers?job=${jobId}#apply`}
      onClick={(event) => {
        // With scripts: pick the role and scroll to the form without reloading. Without: the link does it.
        event.preventDefault()
        window.dispatchEvent(new CustomEvent(PICK_EVENT, { detail: jobId }))
        document.getElementById('apply')?.scrollIntoView()
        history.replaceState(null, '', '#apply')
      }}
    >
      {children}
    </a>
  )
}
