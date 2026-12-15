import { percentOf } from '@/lib/numbers'

export type Bar = { label: string; value: number; display?: string }

type Props = {
  items: Bar[]
  /** Scale maximum. Defaults to the largest value. A max of 0 draws empty bars, never NaN. */
  max?: number
  label: string
  emptyMessage?: string
}

export function BarChart({ items, max, label, emptyMessage = 'No data yet.' }: Props) {
  if (items.length === 0) return <p className="empty">{emptyMessage}</p>
  const scale =
    max ?? Math.max(0, ...items.map((item) => (Number.isFinite(item.value) ? item.value : 0)))

  return (
    <ul aria-label={label} className="bars">
      {items.map((item) => {
        const width = percentOf(item.value, scale)
        return (
          <li key={item.label} className="bars__row">
            <span>{item.label}</span>
            <span aria-hidden="true" className="bars__track">
              <span className="bars__fill" style={{ width: `${width}%` }} />
            </span>
            <span className="bars__value">
              {item.display ?? (Number.isFinite(item.value) ? item.value : 0)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
