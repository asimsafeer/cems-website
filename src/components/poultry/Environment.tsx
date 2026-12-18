import { Head } from '@/components/business/Head'
import { Icon } from '@/components/ui/Icon'
import { Band } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import type { PoultryPageData } from '@/lib/pages/poultry'

export function Environment({ data }: { data: NonNullable<PoultryPageData['environment']> }) {
  return (
    <Band aria-labelledby="environment-h" id="environment">
      <Head id="environment-h" section={data.section} />
      <ul className="env">
        {data.items.map((item) => (
          <li key={item.title}>
            <Reveal className="ec">
              <div className="ec__icon">
                <Icon name={item.icon} set="environment" />
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </Reveal>
          </li>
        ))}
      </ul>
      {data.note ? <p className="envnote">{data.note}</p> : null}
    </Band>
  )
}
