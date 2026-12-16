import { CounterFigure } from '@/components/ui/CounterFigure'
import { Wrap } from '@/components/ui/primitives'
import type { HomeData } from '@/lib/pages/home'

/** "CEMS in numbers": the figures an editor picked, counting up. */
export function Numbers({ data }: { data: HomeData['numbers'] }) {
  if (data.figures.length === 0) return null
  return (
    <section aria-label={data.heading || undefined} className="band" style={{ paddingTop: 0 }}>
      <Wrap>
        <ul className="figs">
          {data.figures.map((figure) => (
            <li key={figure.key}>
              <CounterFigure label={figure.label} suffix={figure.suffix} value={figure.value} />
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  )
}
