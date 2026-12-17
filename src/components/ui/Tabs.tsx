'use client'

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'

import { nextTabIndex } from '@/lib/rovingTabs'

export type TabItem = { id: string; label: ReactNode; content: ReactNode }

type Props = {
  tabs: TabItem[]
  label: string
  orientation?: 'horizontal' | 'vertical'
  /** automatic: arrows select as they move. manual: arrows move focus, Enter/Space select. */
  activation?: 'automatic' | 'manual'
  defaultId?: string
  /** Controlled mode: the selected tab is owned by the parent (the orbit and the map links drive it). */
  value?: string
  onValueChange?: (id: string) => void
  emptyMessage?: string
  className?: string
}

/** WAI-ARIA tabs: roving tabindex, arrows, Home and End. */
export function Tabs({
  tabs,
  label,
  orientation = 'horizontal',
  activation = 'automatic',
  defaultId,
  value,
  onValueChange,
  emptyMessage = 'Nothing to show yet.',
  className,
}: Props) {
  const base = useId()
  const [internal, setInternal] = useState(defaultId ?? tabs[0]?.id)
  const selected = value ?? internal
  const setSelected = (id: string) => {
    setInternal(id)
    onValueChange?.(id)
  }
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})

  const first = tabs[0]
  if (!first) return <p className="empty">{emptyMessage}</p>

  const activeId = tabs.some((tab) => tab.id === selected) ? selected : first.id

  const move = (index: number) => {
    const target = tabs[index]
    if (!target) return
    refs.current[target.id]?.focus()
    if (activation === 'automatic') setSelected(target.id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.findIndex((tab) => refs.current[tab.id] === document.activeElement)
    if (index === -1) return
    const target = nextTabIndex(index, tabs.length, event.key, orientation)
    if (target === null) return
    event.preventDefault()
    move(target)
  }

  return (
    <div className={['tabs', className].filter(Boolean).join(' ')} data-orientation={orientation}>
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
