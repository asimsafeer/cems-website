import { Head } from '@/components/business/Head'
import { Icon } from '@/components/ui/Icon'
import { Band } from '@/components/ui/primitives'
import type { HotelPageData } from '@/lib/pages/hotel'

export function Facilities({ data }: { data: NonNullable<HotelPageData['facilities']> }) {
  return (
    <Band aria-labelledby="facilities-h" id="facilities">
      <Head id="facilities-h" section={data.section} />
      <ul className="fgrid">
        {data.items.map((item) => (
          <li className="fc" key={item.name}>
            <Icon className="fc__icon" name={item.icon} set="hospitality" />
            <div>
              <b>{item.name}</b>
              {item.caption ? <span>{item.caption}</span> : null}
            </div>
          </li>
        ))}
      </ul>
    </Band>
  )
}
