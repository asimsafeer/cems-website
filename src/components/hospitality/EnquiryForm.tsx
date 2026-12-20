'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { type FormEvent, useActionState, useEffect, useId, useState } from 'react'

import { Turnstile } from '@/components/forms/Turnstile'
import { useSubmitGate } from '@/components/forms/useSubmitGate'
import { trackEvent } from '@/lib/analytics'
import type { SubmitState } from '@/lib/enquiry/pipeline'
import type { ContactView } from '@/lib/pages/hotel'
import {
  MAX_GUESTS,
  MIN_GUESTS,
  hotelEnquirySchema,
  localIsoDay,
  validateStay,
} from '@/lib/hotelEnquiry'

import { HOTEL_LABELS as L, fill } from './labels'

type Option = { key: string; name: string }
type Props = {
  heading: string
  rooms: Option[]
  packages: Option[]
  contact: ContactView
  /** The server action that saves the enquiry (`submitHotelEnquiry`). */
  action: (previous: SubmitState, formData: FormData) => Promise<SubmitState>
  turnstileSiteKey: string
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
 * The hotel's enquiry form. It checks everything in the browser, then posts to the server action,
 * which checks again, stores the enquiry and emails the hotel. Without scripts the form posts
 * natively and the server answers with the same result.
 */
export function EnquiryForm({
  heading,
  rooms,
  packages,
  contact,
  action,
  turnstileSiteKey,
}: Props) {
  const id = useId()
  const params = useSearchParams()
  const queryPackage = params.get('package') ?? ''
  // The select holds the package's name; the address names it by key.
  const validPackage = (key: string) => packages.find((p) => p.key === key)?.name ?? ''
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
  const [state, formAction, sending] = useActionState(action, { status: 'idle' } as SubmitState)
  const [gate, formRef] = useSubmitGate()
  const today = localIsoDay()
  const { refresh } = gate
  useEffect(() => {
    if (state.status === 'success') {
      void trackEvent('enquiry_submitted', { business: 'hospitality', type: 'hotel' })
    }
  }, [state])

  useEffect(() => {
    // A Turnstile token works once: ask for a new one after every send.
    if (state.status !== 'idle') refresh()
  }, [state, refresh])
  const serverErrors: Errors =
    state.status === 'invalid'
      ? Object.fromEntries(state.fields.map((f) => [f, L.errors[f] ?? L.errorsIntro]))
      : {}
  const shownErrors: Errors = { ...serverErrors, ...errors }

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const fieldId = (name: string) => `${id}-${name}`

  const onSubmit = (event: FormEvent) => {
    if (sending) {
      event.preventDefault()
      return
    }
    const found = validate(values, today)
    setErrors(found)
    const first = FIELD_ORDER.find((key) => found[key])
    if (first) {
      event.preventDefault()
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    // Valid: wait for the Turnstile token if it has not arrived yet, then the action runs.
    gate.allow(event)
  }

  const invalid = (name: keyof Values) => Boolean(shownErrors[name])
  const describe = (name: keyof Values) =>
    shownErrors[name] ? `${fieldId(name)}-error` : undefined
  const error = (name: keyof Values) =>
    shownErrors[name] ? (
      <span className="field__error" id={`${fieldId(name)}-error`}>
        {shownErrors[name]}
      </span>
    ) : null

  return (
    <form ref={formRef} action={formAction} className="eform" noValidate onSubmit={onSubmit}>
      {heading ? <h3>{heading}</h3> : null}
      {Object.values(shownErrors).some(Boolean) ? (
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
                <option key={room.key} value={room.name}>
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
              name="package"
              value={values.packageKey}
              onChange={(e) => set('packageKey', e.target.value)}
            >
              <option value="">{L.noPackage}</option>
              {packages.map((pkg) => (
                <option key={pkg.key} value={pkg.name}>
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
        <label htmlFor={fieldId('consent')}>
          {L.consent} {L.privacyBefore} <Link href="/privacy">{L.privacyLink}</Link>.
        </label>
        {error('consent')}
      </div>
      {gate.hydrated ? <input name="js" type="hidden" value="1" /> : null}
      <Turnstile onToken={gate.onToken} resetKey={gate.resetKey} siteKey={turnstileSiteKey} />
      <button className="btn" disabled={sending || gate.waiting} type="submit">
        {sending || gate.waiting ? L.sending : L.send}
      </button>

      <div aria-live="polite" role="status">
        {state.status === 'success' ? (
          <div className="eform__result eform__result--ok">
            <b>{L.successTitle}</b>
            <p>{L.successText}</p>
            <p>
              {L.reference} <strong>{state.reference}</strong>
            </p>
          </div>
        ) : null}
      </div>
      {state.status === 'verification' ||
      state.status === 'rate-limited' ||
      state.status === 'error' ? (
        <div className="eform__result" role="alert">
          <b>{L.failedTitle}</b>
          <p>
            {state.status === 'rate-limited'
              ? fill(L.rateLimited, {
                  minutes: Math.max(1, Math.ceil(state.retryAfterSeconds / 60)),
                })
              : state.status === 'verification'
                ? L.verificationFailed
                : L.failedText}
          </p>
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
          </ul>
        </div>
      ) : null}
    </form>
  )
}
