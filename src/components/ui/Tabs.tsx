'use client'

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'

export type TabItem = { id: string; label: string; content: ReactNode }

type Props = {
  tabs: TabItem[]
  label: string
  orientation?: 'horizontal' | 'vertical'
  /** automatic: arrows select as they move. manual: arrows move focus, Enter/Space select. */
  activation?: 'automatic' | 'manual'
  defaultId?: string
  emptyMessage?: string
}

/** WAI-ARIA tabs: roving tabindex, arrows, Home and End. */
export function Tabs({
  tabs,
  label,
  orientation = 'horizontal',
  activation = 'automatic',
  defaultId,
  emptyMessage = 'Nothing to show yet.',
}: Props) {
  const base = useId()
  const [selected, setSelected] = useState(defaultId ?? tabs[0]?.id)
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})

  const first = tabs[0]
  if (!first) return <p className="empty">{emptyMessage}</p>

  const activeId = tabs.some((tab) => tab.id === selected) ? selected : first.id
  const next = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight'
  const prev = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft'

  const move = (index: number) => {
    const target = tabs[(index + tabs.length) % tabs.length]
    if (!target) return
    refs.current[target.id]?.focus()
    if (activation === 'automatic') setSelected(target.id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.findIndex((tab) => refs.current[tab.id] === document.activeElement)
    if (index === -1) return
    const handled = [next, prev, 'Home', 'End']
    if (!handled.includes(event.key)) return
    event.preventDefault()
    if (event.key === next) move(index + 1)
    else if (event.key === prev) move(index - 1)
    else if (event.key === 'Home') move(0)
    else move(tabs.length - 1)
  }

  return (
    <div className="tabs" data-orientation={orientation}>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- the tabs inside are the focusable elements (roving tabindex) */}
      <div
        aria-label={label}
        aria-orientation={orientation}
        className="tabs__list"
        role="tablist"
        onKeyDown={onKeyDown}
      >
        {tabs.map((tab) => {
          const active = tab.id === activeId
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[tab.id] = el
              }}
              aria-controls={`${base}-panel-${tab.id}`}
              aria-selected={active}
              className="tabs__tab"
              id={`${base}-tab-${tab.id}`}
              role="tab"
              tabIndex={active ? 0 : -1}
              type="button"
              onClick={() => setSelected(tab.id)}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          aria-labelledby={`${base}-tab-${tab.id}`}
          className="tabs__panel"
          hidden={tab.id !== activeId}
          id={`${base}-panel-${tab.id}`}
          role="tabpanel"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WAI-ARIA tabs: panels without focusable content are tabbable
          tabIndex={0}
        >
          {tab.content}
        </div>
      ))}
    </div>
  )
}
