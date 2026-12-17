import { Head } from '@/components/business/Head'
import { Band } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import type { PoultryPageData } from '@/lib/pages/poultry'

/** The five steps of a flock, and one dash per flock in a year (counted from the farms). */
export function Cycle({ data }: { data: NonNullable<PoultryPageData['cycle']> }) {
  const { section, steps, dashes, note } = data
  return (
    <Band aria-labelledby="cycle-h" id="cycle" tone="dark">
      <Head id="cycle-h" section={section} />
      <ol className="cyc">
        {steps.map((step, i) => (
          <li key={step.title}>
            <Reveal className={i === steps.length - 1 ? 'cs rest' : 'cs'}>
              {step.timing ? <span className="when">{step.timing}</span> : null}
              <h3>
                {i + 1}. {step.title}
              </h3>
              <p>{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
      {dashes > 0 || note ? (
        <div className="cyfoot">
          {dashes > 0 ? (
            <div aria-hidden="true" className="dots">
              {Array.from({ length: dashes }, (_, i) => (
                <i key={i} />
              ))}
            </div>
          ) : null}
          {note ? <span>{note}</span> : null}
        </div>
      ) : null}
    </Band>
  )
}
