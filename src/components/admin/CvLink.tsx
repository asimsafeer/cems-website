import type { UIFieldServerComponent } from 'payload'

/** A link to the applicant's CV on the application form. The link only works for signed-in staff. */
export const CvLink: UIFieldServerComponent = async ({ data }) => {
  const id = (data as { id?: number | string } | undefined)?.id
  const key = (data as { cv?: { storageKey?: string } } | undefined)?.cv?.storageKey
  if (!id || !key) return null
  return (
    <p style={{ margin: '0 0 24px' }}>
      <a href={`/applications/${id}/cv`} rel="noopener" target="_blank">
        Open the CV (PDF)
      </a>{' '}
      <span style={{ color: 'var(--theme-elevation-500)' }}>
        Opens a private link that works for about a minute.
      </span>
    </p>
  )
}
