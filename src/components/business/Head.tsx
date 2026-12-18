import type { SectionView } from '@/lib/pages/shared'

/** Eyebrow, heading and lead of a section, in the same layout as the About page. */
export function Head({
  section,
  id,
  children,
}: {
  section: SectionView
  id: string
  /** Extra controls on the right of the heading (arrow buttons, for example). */
  children?: React.ReactNode
}) {
  if (!section.heading) return null
  return (
    <div className="shead">
      <div>
        {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
        <h2 id={id}>{section.heading}</h2>
      </div>
      {section.lead ? <p className="lead">{section.lead}</p> : null}
      {children}
    </div>
  )
}
