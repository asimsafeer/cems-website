import { Band } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import type { PoultryPageData } from '@/lib/pages/poultry'

export function Approach({ data }: { data: NonNullable<PoultryPageData['approach']> }) {
  const { section, pillars } = data
  const [big, ...rest] = section.paragraphs
  return (
    <Band aria-labelledby="approach-h" id="approach">
      <div className="two">
        <div>
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          <h2 id="approach-h">{section.heading}</h2>
        </div>
        <div>
          {big ? <p className="big">{big}</p> : null}
          {rest.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
      {pillars.length > 0 ? (
        <ul className="pillars">
          {pillars.map((pillar) => (
            <li key={pillar.number}>
              <Reveal className="pil">
                <span className="n">{pillar.number}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      ) : null}
    </Band>
  )
}
