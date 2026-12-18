import { SectionHead } from '@/components/ui/primitives'
import type { SectionView } from '@/lib/pages/shared'

/** Section heading from CMS copy. A section an editor left without a heading shows no heading. */
export function Head({ section, id }: { section: SectionView; id?: string }) {
  if (!section.heading) return null
  return (
    <SectionHead
      eyebrow={section.eyebrow || undefined}
      id={id}
      lead={section.lead || undefined}
      title={section.heading}
    />
  )
}
