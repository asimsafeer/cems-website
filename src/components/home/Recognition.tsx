import { Band } from '@/components/ui/primitives'
import type { HomeData } from '@/lib/pages/home'

import { Head } from './Head'
import { RecognitionWall } from './RecognitionWall'

export function Recognition({ data }: { data: HomeData['recognition'] }) {
  return (
    <Band id="recognition" tone="grey">
      <Head section={data.section} />
      <RecognitionWall
        issuers={data.issuers}
        items={data.items}
        label={data.section.heading || 'Recognition'}
      />
    </Band>
  )
}
