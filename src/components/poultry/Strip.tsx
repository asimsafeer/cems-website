import { CounterFigure } from '@/components/ui/CounterFigure'
import { Band } from '@/components/ui/primitives'
import type { PoultryPageData } from '@/lib/pages/poultry'

import { POULTRY_UI } from './labels'

/** The figures under the hero. Every value is added up from the farms; editors never type them. */
export function Strip({ items }: { items: PoultryPageData['strip'] }) {
  if (items.length === 0) return null
  return (
    <Band aria-label={POULTRY_UI.inNumbers} className="pstrip" tone="dark">
      <ul className="facts">
        {items.map((item) => (
          <li key={item.key}>
            <CounterFigure label={item.label} suffix={item.suffix} value={item.value} />
          </li>
        ))}
      </ul>
    </Band>
  )
}
