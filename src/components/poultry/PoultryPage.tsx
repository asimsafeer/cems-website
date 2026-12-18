import { OthersBand } from '@/components/business/Sections'
import type { Crumb } from '@/components/ui/primitives'
import type { PoultryPageData } from '@/lib/pages/poultry'

import { Approach } from './Approach'
import { Biosecurity } from './Biosecurity'
import { Cycle } from './Cycle'
import { Environment } from './Environment'
import { Farms } from './Farms'
import { PoultryCta } from './PoultryCta'
import { PoultryHero } from './PoultryHero'
import { PoultrySolar } from './PoultrySolar'
import { PoultryTeam } from './PoultryTeam'
import { Strip } from './Strip'

/** The CEMS Poultry page, in the order of the approved prototype. Sections with no content are left out. */
export function PoultryPage({ data, crumbs }: { data: PoultryPageData; crumbs: Crumb[] }) {
  return (
    <>
      <PoultryHero crumbs={crumbs} data={data} />
      <Strip items={data.strip} />
      {data.approach ? <Approach data={data.approach} /> : null}
      {data.biosecurity ? <Biosecurity data={data.biosecurity} /> : null}
      {data.environment ? <Environment data={data.environment} /> : null}
      {data.farms ? <Farms data={data.farms} /> : null}
      {data.cycle ? <Cycle data={data.cycle} /> : null}
      {data.solar ? <PoultrySolar data={data.solar} /> : null}
      {data.team ? <PoultryTeam data={data.team} /> : null}
      <OthersBand items={data.others.items} section={data.others.section} />
      <PoultryCta data={data.cta} />
    </>
  )
}
