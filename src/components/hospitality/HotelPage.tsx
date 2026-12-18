import dynamic from 'next/dynamic'

import { OthersBand } from '@/components/business/Sections'
import type { Crumb } from '@/components/ui/primitives'
import { SubNav } from '@/components/ui/SubNav'
import type { HotelPageData } from '@/lib/pages/hotel'

import { Different } from './Different'
import { Facilities } from './Facilities'
import { HotelHero } from './HotelHero'
import { HotelTeam } from './HotelTeam'
import { HOTEL_LABELS } from './labels'
import { Packages } from './Packages'
import { Solar } from './Solar'
import { Story } from './Story'
import { Visit } from './Visit'

// The interactive sections are server-rendered as usual, but each hydrates in its own step, so the
// browser never spends one long task hydrating the whole page.
const Experiences = dynamic(() => import('./Experiences').then((m) => m.Experiences))
const Kalam = dynamic(() => import('./Kalam').then((m) => m.Kalam))
const Reviews = dynamic(() => import('./Reviews').then((m) => m.Reviews))
const RoomSelector = dynamic(() => import('./RoomSelector').then((m) => m.RoomSelector))

/** The Florid Hotel Kalam page, in the order of the approved prototype. Sections with no content are left out. */
export function HotelPage({ data, crumbs }: { data: HotelPageData; crumbs: Crumb[] }) {
  return (
    <>
      <SubNav items={data.nav} label={HOTEL_LABELS.onThisPage} />
      <HotelHero crumbs={crumbs} data={data} />
      {data.story ? <Story data={data.story} /> : null}
      {data.different ? <Different data={data.different} /> : null}
      {data.stay ? <RoomSelector {...data.stay} /> : null}
      {data.facilities ? <Facilities data={data.facilities} /> : null}
      {data.experiences ? <Experiences data={data.experiences} /> : null}
      {data.kalam ? <Kalam data={data.kalam} /> : null}
      {data.power ? <Solar data={data.power} /> : null}
      {data.packages ? <Packages data={data.packages} /> : null}
      {data.reviews ? <Reviews data={data.reviews} /> : null}
      {data.team ? <HotelTeam data={data.team} /> : null}
      <Visit data={data.visit} />
      <OthersBand items={data.others.items} section={data.others.section} />
    </>
  )
}
