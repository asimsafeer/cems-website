import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import type { HomeData } from '@/lib/pages/home'

export function SdgGrid({ data }: { data: HomeData['sdgs'] }) {
  if (data.items.length === 0) return null
  const { section } = data
  return (
    <Band id="sdgs" tone="grey">
      <div className="sdgrow">
        <div>
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          {section.heading ? <h2>{section.heading}</h2> : null}
          {section.lead ? <p className="lead">{section.lead}</p> : null}
        </div>
        <ul aria-label={section.heading || 'Sustainable Development Goals'} className="sdgi">
          {data.items.map((goal) => (
            <li key={goal.number}>
              <Media
                alt={`Goal ${goal.number}: ${goal.name}`}
                media={goal.icon}
                sizes="(min-width: 900px) 100px, 18vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </Band>
  )
}
