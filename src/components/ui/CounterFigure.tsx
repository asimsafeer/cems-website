import { Counter } from './Counter'
import { Figure } from './primitives'

/** A figure whose number counts up. The server HTML already holds the final value. */
export function CounterFigure({
  value,
  suffix,
  label,
}: {
  value: string
  suffix?: string
  label: string
}) {
  return <Figure label={label} suffix={suffix} value={<Counter value={value} />} />
}
