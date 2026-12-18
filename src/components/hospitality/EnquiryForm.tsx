'use client'

import { useSearchParams } from 'next/navigation'
import { type FormEvent, useId, useRef, useState } from 'react'

import type { ContactView } from '@/lib/pages/hotel'
import {
  type HotelEnquiryResult,
  MAX_GUESTS,
  MIN_GUESTS,
  hotelEnquirySchema,
  localIsoDay,
  submitHotelEnquiry,
  validateStay,
} from '@/lib/hotelEnquiry'

import { HOTEL_LABELS as L } from './labels'

type Option = { key: string; name: string }
type Props = {
  heading: string
  rooms: Option[]
  packages: Option[]
  contact: ContactView
}

type Values = {
  checkIn: string
  checkOut: string
  guests: string
  roomType: string
  packageKey: string
  name: string
  email: string
  phone: string
  message: string
  consent: boolean
  website: string
}
type Errors = Partial<Record<keyof Values, string>>

const FIELD_ORDER: (keyof Values)[] = [
  'checkIn',
  'checkOut',
  'guests',
  'name',
  'email',
  'phone',
  'consent',
]

function validate(values: Values, today: string): Errors {
  const errors: Errors = {}
  const stay = validateStay(values.checkIn, values.checkOut, today)
  if (stay.checkIn) errors.checkIn = L.errors[stay.checkIn]
  if (stay.checkOut) errors.checkOut = L.errors[stay.checkOut]
  const guests = Number(values.guests)
  if (!Number.isInteger(guests) || guests < MIN_GUESTS || guests > MAX_GUESTS)
    errors.guests = L.errors.guests
  const parsed = hotelEnquirySchema.safeParse({
    ...values,
    guests: Number.isFinite(guests) ? guests : 0,
    consent: values.consent,
  })
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]
      if (field === 'name' && !errors.name) errors.name = L.errors.name
      if (field === 'email' && !errors.email) errors.email = L.errors.email
      if (field === 'phone' && !errors.phone) errors.phone = L.errors.phone
      if (field === 'consent' && !errors.consent) errors.consent = L.errors.consent
    }
  }
  return errors
}

/**
 * The hotel's enquiry form. It checks everything in the browser (the server checks again in
 * Phase 8). Sending goes through `submitHotelEnquiry`, which has no success path until the real
 * pipeline exists, so a valid submit ends in an honest message with the hotel's own contact details.
 */
export function EnquiryForm({ heading, rooms, packages, contact }: Props) {
  const id = useId()
  const params = useSearchParams()
  const queryPackage = params.get('package') ?? ''
  const validPackage = (key: string) => (packages.some((p) => p.key === key) ? key : '')
  const [lastQuery, setLastQuery] = useState(queryPackage)

  const [values, setValues] = useState<Values>({
    checkIn: '',
    checkOut: '',
    guests: '2',
    roomType: '',
    packageKey: validPackage(queryPackage),
    name: '',
    email: '',
    phone: '',
    message: '',
    consent: false,
    website: '',
  })
  if (queryPackage !== lastQuery) {
    setLastQuery(queryPackage)
    setValues((v) => ({ ...v, packageKey: validPackage(queryPackage) }))
  }

  const [errors, setErrors] = useState<Errors>({})
  const [result, setResult] = useState<Extract<HotelEnquiryResult, { ok: false }> | null>(null)
  const [sending, setSending] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const today = localIsoDay()

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const fieldId = (name: string) => `${id}-${name}`

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (sending) return
    const found = validate(values, today)
    setErrors(found)
    setResult(null)
    const first = FIELD_ORDER.find((key) => found[key])
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setSending(true)
    try {
      const outcome = await submitHotelEnquiry({
        ...values,
        guests: Number(values.guests),
        consent: true,
      })
      if (!outcome.ok) setResult(outcome)
    } catch {
      setResult({ ok: false, code: 'failed' })
    } finally {
      setSending(false)
    }
  }

  const invalid = (name: keyof Values) => Boolean(errors[name])
  const describe = (name: keyof Values) => (errors[name] ? `${fieldId(name)}-error` : undefined)
  const error = (name: keyof Values) =>
    errors[name] ? (
      <span className="field__error" id={`${fieldId(name)}-error`}>
        {errors[name]}
      </span>
    ) : null

  return (
    <form ref={formRef} className="eform" noValidate onSubmit={onSubmit}>
      {heading ? <h3>{heading}</h3> : null}
      {Object.values(errors).some(Boolean) ? (
        <p className="eform__summary" role="alert">
          {L.errorsIntro}
        </p>
      ) : null}
      <div className="eform__row">
        <div className="field">
          <label htmlFor={fieldId('checkIn')}>{L.checkIn}</label>
          <input
            aria-describedby={describe('checkIn')}
            aria-invalid={invalid('checkIn')}
            id={fieldId('checkIn')}
            min={today}
            name="checkIn"
            type="date"
            value={values.checkIn}
            onChange={(e) => set('checkIn', e.target.value)}
          />
          {error('checkIn')}
        </div>
        <div className="field">
          <label htmlFor={fieldId('checkOut')}>{L.checkOut}</label>
          <input
            aria-describedby={describe('checkOut')}
            aria-invalid={invalid('checkOut')}
            id={fieldId('checkOut')}
            min={values.checkIn || today}
            name="checkOut"
            type="date"
            value={values.checkOut}
            onChange={(e) => set('checkOut', e.target.value)}
          />
          {error('checkOut')}
        </div>
        <div className="field">
          <label htmlFor={fieldId('guests')}>{L.guests}</label>
          <input
            aria-describedby={describe('guests')}
            aria-invalid={invalid('guests')}
            id={fieldId('guests')}
            inputMode="numeric"
            max={MAX_GUESTS}
            min={MIN_GUESTS}
            name="guests"
            type="number"
            value={values.guests}
            onChange={(e) => set('guests', e.target.value)}
          />
          {error('guests')}
        </div>
      </div>
      <div className="eform__row">
        {rooms.length > 0 ? (
          <div className="field">
            <label htmlFor={fieldId('roomType')}>{L.roomType}</label>
            <select
              id={fieldId('roomType')}
              name="roomType"
              value={values.roomType}
              onChange={(e) => set('roomType', e.target.value)}
            >
              <option value="">{L.anyRoom}</option>
              {rooms.map((room) => (
                <option key={room.key} value={room.key}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        {packages.length > 0 ? (
          <div className="field">
            <label htmlFor={fieldId('packageKey')}>{L.package}</label>
            <select
              id={fieldId('packageKey')}
              name="packageKey"
              value={values.packageKey}
              onChange={(e) => set('packageKey', e.target.value)}
            >
              <option value="">{L.noPackage}</option>
              {packages.map((pkg) => (
                <option key={pkg.key} value={pkg.key}>
                  {pkg.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>
      <div className="eform__row">
        <div className="field">
          <label htmlFor={fieldId('name')}>{L.name}</label>
          <input
            aria-describedby={describe('name')}
            aria-invalid={invalid('name')}
            autoComplete="name"
            id={fieldId('name')}
            name="name"
            type="text"
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
          />
          {error('name')}
        </div>
        <div className="field">
          <label htmlFor={fieldId('email')}>{L.emailField}</label>
          <input
            aria-describedby={describe('email')}
            aria-invalid={invalid('email')}
            autoComplete="email"
            id={fieldId('email')}
            name="email"
            type="email"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
          />
          {error('email')}
        </div>
        <div className="field">
          <label htmlFor={fieldId('phone')}>{L.phone}</label>
          <input
            aria-describedby={describe('phone')}
            aria-invalid={invalid('phone')}
            autoComplete="tel"
            id={fieldId('phone')}
            name="phone"
            type="tel"
            value={values.phone}
            onChange={(e) => set('phone', e.target.value)}
          />
          {error('phone')}
        </div>
      </div>
      <div className="field">
        <label htmlFor={fieldId('message')}>{L.message}</label>
        <textarea
          id={fieldId('message')}
          name="message"
          rows={4}
          value={values.message}
          onChange={(e) => set('message', e.target.value)}
        />
      </div>
      {/* Honeypot: people never see or reach it; a bot that fills it is turned away on the server. */}
      <div aria-hidden="true" className="eform__trap">
        <label htmlFor={fieldId('website')}>Website</label>
        <input
          autoComplete="off"
          id={fieldId('website')}
          name="website"
          tabIndex={-1}
          type="text"
          value={values.website}
          onChange={(e) => set('website', e.target.value)}
        />
      </div>
      <div className="field field--check">
        <input
          aria-describedby={describe('consent')}
          aria-invalid={invalid('consent')}
          checked={values.consent}
          id={fieldId('consent')}
          name="consent"
          type="checkbox"
          onChange={(e) => set('consent', e.target.checked)}
        />
        <label htmlFor={fieldId('consent')}>{L.consent}</label>
        {error('consent')}
      </div>
      <button className="btn" disabled={sending} type="submit">
        {sending ? L.sending : L.send}
      </button>

      {result ? (
        <div className="eform__result" role="alert">
          <b>{result.code === 'not-available' ? L.notAvailableTitle : L.failedTitle}</b>
          <p>{result.code === 'not-available' ? L.notAvailableText : L.failedText}</p>
          <ul>
            {contact.phone.href ? (
              <li>
                <a href={contact.phone.href}>
                  {L.call} {contact.phone.display}
                </a>
              </li>
            ) : null}
            <li>
              <a href={contact.email.href}>{contact.email.address}</a>
            </li>
            <li>
              <a href={contact.website.href} rel="noopener noreferrer" target="_blank">
                {contact.website.label}
              </a>
            </li>
          </ul>
        </div>
      ) : null}
    </form>
  )
}
