import type { ReactNode } from 'react'

export type AccordionItem = { id: string; title: string; content: ReactNode }

/** Native details/summary: works without JavaScript and is keyboard accessible by default. */
export function Accordion({
  items,
  emptyMessage = 'Nothing to show yet.',
}: {
  items: AccordionItem[]
  emptyMessage?: string
}) {
  if (items.length === 0) return <p className="empty">{emptyMessage}</p>
  return (
    <div className="accordion">
      {items.map((item) => (
        <details key={item.id}>
          <summary>{item.title}</summary>
          <div className="accordion__body">{item.content}</div>
        </details>
      ))}
    </div>
  )
}
