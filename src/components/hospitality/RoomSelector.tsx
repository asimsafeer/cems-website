'use client'

import { type KeyboardEvent, type PointerEvent, useId, useRef, useState } from 'react'

import { Head } from '@/components/business/Head'
import { Lightbox } from '@/components/ui/Lightbox'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import {
  type Traveller,
  TRAVELLERS,
  fitFor,
  pickRoomAfterFilter,
  swipeDirection,
  wrapIndex,
} from '@/lib/hotel-rooms'
import type { HotelPageData, RoomView } from '@/lib/pages/hotel'
import { nextTabIndex } from '@/lib/rovingTabs'

import { HOTEL_LABELS as L, fill } from './labels'

type Props = NonNullable<HotelPageData['stay']>

/**
 * "Find your stay". Traveller chips mark each room "A good fit" or "Not the best fit" (all rooms
 * stay selectable). Room tabs follow WAI-ARIA (roving tabindex, arrows, Home and End) and share one
 * panel; the panel is not a live region, only a short status line speaks, and only after the visitor acts.
 */
export function RoomSelector({ section, rooms, included }: Props) {
  const base = useId()
  const [who, setWho] = useState<Traveller>('all')
  const [roomIdx, setRoomIdx] = useState(0)
  const [photoIdx, setPhotoIdx] = useState(0)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [status, setStatus] = useState('')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const swipeStart = useRef<number | null>(null)

  const room: RoomView | undefined = rooms[Math.min(roomIdx, rooms.length - 1)]
  const photos = room?.photos ?? []
  const photoCount = photos.length
  const photo = photos[Math.min(photoIdx, Math.max(photoCount - 1, 0))]

  const announcePhoto = (r: RoomView, index: number) => {
    const p = r.photos[index]
    if (p) setStatus(fill(L.photoOf, { n: index + 1, total: r.photos.length, alt: p.alt }))
  }
  const selectRoom = (index: number, announce = true) => {
    setRoomIdx(index)
    setPhotoIdx(0)
    const next = rooms[index]
    if (announce && next) setStatus(next.name)
  }
  const showPhoto = (index: number) => {
    if (!room || photoCount === 0) return
    const next = wrapIndex(index, photoCount)
    setPhotoIdx(next)
    announcePhoto(room, next)
  }
  const chooseWho = (value: Traveller) => {
    setWho(value)
    const target = pickRoomAfterFilter(rooms, roomIdx, value)
    if (target !== roomIdx) selectRoom(target, false)
    if (value === 'all') {
      setStatus('')
      return
    }
    const fits = rooms.filter((r) => fitFor(r, value) === 'fit').length
    setStatus(
      fits === 0
        ? L.noFit
        : fill(L.fitSummary, {
            who: L.travellers[value].toLowerCase(),
            n: fits,
            total: rooms.length,
          }),
    )
  }

  const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabRefs.current.findIndex((el) => el === document.activeElement)
    if (index === -1) return
    const target =
      nextTabIndex(index, rooms.length, event.key, 'vertical') ??
      nextTabIndex(index, rooms.length, event.key, 'horizontal')
    if (target === null) return
    event.preventDefault()
    selectRoom(target)
    tabRefs.current[target]?.focus()
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return
    swipeStart.current = event.clientX
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (swipeStart.current === null) return
    const direction = swipeDirection(event.clientX - swipeStart.current)
    swipeStart.current = null
    if (direction !== 0) showPhoto(photoIdx + direction)
  }

  if (!room) return null
  const tabId = (i: number) => `${base}-tab-${i}`
  const panelId = `${base}-panel`

  return (
    <Band aria-labelledby="stay-h" id="stay" tone="grey">
      <Head id="stay-h" section={section} />
      <div aria-label={L.whoIsTravelling} className="who" role="group">
        <span>{L.whoIsTravelling}</span>
        {TRAVELLERS.map((value) => (
          <button
            key={value}
            aria-pressed={who === value}
            className="chip"
            type="button"
            onClick={() => chooseWho(value)}
          >
            {L.travellers[value]}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only" role="status">
        {status}
      </p>
      <div className="rgrid">
        <div className="rgrid__side">
          {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- the tabs inside are the focusable elements (roving tabindex) */}
          <div aria-label={L.roomTypes} className="rtabs" role="tablist" onKeyDown={onTabKey}>
            {rooms.map((r, i) => {
              const fit = fitFor(r, who)
              const cover = r.photos[0]
              return (
                <button
                  key={r.key}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  aria-controls={panelId}
                  aria-selected={i === roomIdx}
                  className={['rtab', fit === 'not-fit' ? 'dim' : '', fit === 'fit' ? 'hit' : '']
                    .filter(Boolean)
                    .join(' ')}
                  id={tabId(i)}
                  role="tab"
                  tabIndex={i === roomIdx ? 0 : -1}
                  type="button"
                  onClick={() => selectRoom(i)}
                >
                  {cover ? (
                    <Media decorative media={cover} sizes="96px" />
                  ) : (
                    <span className="rtab__blank" />
                  )}
                  <span className="rtab__text">
                    <b>{r.name}</b>
                    {r.where ? <small>{r.where}</small> : null}
                    {fit === 'fit' ? <span className="match">{L.goodFit}</span> : null}
                    {fit === 'not-fit' ? (
                      <span className="match match--no">{L.notBestFit}</span>
                    ) : null}
                  </span>
                </button>
              )
            })}
          </div>
          {included.length > 0 ? (
            <div className="incl">
              <h3>{L.includedHeading}</h3>
              <ul className="tick">
                {included.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a href="#visit">{L.askAvailability} →</a>
            </div>
          ) : null}
        </div>

        <div aria-labelledby={tabId(roomIdx)} className="rpanel" id={panelId} role="tabpanel">
          {photo ? (
            // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- pointer swipe is a shortcut; the buttons inside are the keyboard route
            <div
              aria-label={fill(L.roomPhotos, { room: room.name })}
              className="stage"
              role="group"
              onDragStart={(event) => event.preventDefault()}
              onPointerCancel={() => {
                swipeStart.current = null
              }}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
            >
              <Media key={photo.url} media={photo} sizes="(min-width: 1100px) 700px, 100vw" />
              {photoCount > 1 ? (
                <>
                  <button
                    aria-label={L.previousPhoto}
                    className="nav2 prev"
                    type="button"
                    onClick={() => showPhoto(photoIdx - 1)}
                  >
                    <span aria-hidden="true">‹</span>
                  </button>
                  <button
                    aria-label={L.nextPhoto}
                    className="nav2 next"
                    type="button"
                    onClick={() => showPhoto(photoIdx + 1)}
                  >
                    <span aria-hidden="true">›</span>
                  </button>
                  <span className="count">
                    {photoIdx + 1} / {photoCount}
                  </span>
                </>
              ) : null}
              <button className="zoom" type="button" onClick={() => setLightbox(photoIdx)}>
                {L.viewFullSize}
              </button>
            </div>
          ) : (
            <p className="empty">{L.noPhotos}</p>
          )}
          {photoCount > 1 ? (
            <ul className="thumbs">
              {photos.map((p, i) => (
                <li key={p.url + i}>
                  <button
                    aria-current={i === photoIdx}
                    aria-label={`${i + 1}: ${p.alt}`}
                    type="button"
                    onClick={() => showPhoto(i)}
                  >
                    <Media decorative media={p} sizes="96px" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="rinfo">
            {room.where ? <span className="tag">{room.where}</span> : null}
            <h3>{room.name}</h3>
            {room.strap ? <div className="strap">{room.strap}</div> : null}
            <p>{room.description}</p>
            {room.highlights.length > 0 || room.idealFor ? (
              <div className="rcols">
                {room.highlights.length > 0 ? (
                  <div>
                    <h4>{L.highlights}</h4>
                    <ul className="tick">
                      {room.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {room.idealFor ? (
                  <div>
                    <h4>{L.idealFor}</h4>
                    <p>{room.idealFor}</p>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <Lightbox
        items={photos.map((p, i) => ({
          src: p.url,
          width: p.width,
          height: p.height,
          alt: p.alt,
          title: room.name,
          caption: `${room.name} · ${p.alt} · ${i + 1} of ${photoCount}`,
        }))}
        openIndex={lightbox}
        showCounter={false}
        title={room.name}
        onClose={() => setLightbox(null)}
        onIndexChange={(i) => {
          setPhotoIdx(i)
        }}
      />
    </Band>
  )
}
