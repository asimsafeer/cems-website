'use client'

import Link from 'next/link'
import { type FormEvent, useActionState, useEffect, useId, useRef, useState } from 'react'

import { Turnstile } from '@/components/forms/Turnstile'
import { useSubmitGate } from '@/components/forms/useSubmitGate'
import { trackEvent } from '@/lib/analytics'
import {
  ENQUIRY_BUSINESSES,
  ENQUIRY_TYPES,
  type EnquiryBusiness,
  type EnquiryType,
} from '@/lib/enquiry/options'
import type { SubmitState } from '@/lib/enquiry/pipeline'
import {
  CONTACT_FIELD_ORDER,
  contactSchema,
  fieldProblems,
  type Prefill,
} from '@/lib/enquiry/schema'
import type { GuidanceView } from '@/lib/pages/contact'

import { CONTACT_LABELS as L } from './labels'

type Props = {
  action: (previous: SubmitState, formData: FormData) => Promise<SubmitState>
  turnstileSiteKey: string
  /** Signed by the server when the page was rendered; lets the form be sent without scripts. */
  formToken: string
  initial: Prefill
  guidance: GuidanceView[]
  successMessage: string
  errorMessage: string
  /** The page the form is on, kept with the enquiry. */
  page?: string
  /** An estimate the visitor came with (solar estimator), kept with the enquiry. */
  estimate?: string
}

type InnerProps = Props & { onAnother: () => void }

type Values = {
  name: string
  organisation: string
  email: string
  phone: string
  business: EnquiryBusiness
  type: EnquiryType
  message: string
  consent: boolean
  website: string
}
type Errors = Partial<Record<string, string>>

const GUIDANCE_CAREERS = 'careers'

/** Radio group styled as pills. Native radios: arrow keys, one tab stop and form posting come for free. */
function PillGroup<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  error,
  errorId,
}: {
  legend: string
  name: string
  options: readonly { label: string; value: T }[]
  value: T
  onChange: (value: T) => void
  error?: string
  errorId: string
}) {
  return (
    <fieldset aria-describedby={error ? errorId : undefined} className="cform__group">
      <legend className="cform__label">{legend}</legend>
      <div className="pills">
        {options.map((option) => (
          <label className="pills__item" key={option.value}>
            <input
              checked={value === option.value}
              name={name}
              type="radio"
              value={option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error ? (
        <span className="field__error" id={errorId}>
          {error}
        </span>
      ) : null}
    </fieldset>
  )
}

function ContactFormInner({
  onAnother,
  action,
  turnstileSiteKey,
  formToken,
  initial,
  guidance,
  successMessage,
  errorMessage,
  page,
  estimate,
}: InnerProps) {
  const id = useId()
  const fieldId = (name: string) => `${id}-${name}`
  const [values, setValues] = useState<Values>({
    name: '',
    organisation: '',
    email: '',
    phone: '',
    business: initial.business,
    type: initial.type,
    message: initial.message,
    consent: false,
    website: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [state, formAction, sending] = useActionState(action, { status: 'idle' } as SubmitState)
  const [gate, formRef] = useSubmitGate()
  const resultRef = useRef<HTMLDivElement>(null)
  const { refresh } = gate

  useEffect(() => {
    // A Turnstile token works once: ask for a new one after every send.
    if (state.status !== 'idle') refresh()
    if (state.status === 'success') resultRef.current?.focus()
  }, [state, refresh])

  // One anonymous event per accepted enquiry: the business and the kind of enquiry, nothing typed.
  const submittedBusiness = values.business
  const submittedType = values.type
  useEffect(() => {
    if (state.status === 'success') {
      void trackEvent('enquiry_submitted', { business: submittedBusiness, type: submittedType })
    }
    // Only a new result should fire it, not later edits to the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  const serverErrors: Errors =
    state.status === 'invalid'
      ? Object.fromEntries(state.fields.map((f) => [f, L.errors[f] ?? L.errorsIntro]))
      : {}
  const shown: Errors = { ...serverErrors, ...errors }

  // After the server rejects fields, put the focus on the first of them.
  useEffect(() => {
    if (state.status !== 'invalid') return
    const first = CONTACT_FIELD_ORDER.find((f) => state.fields.includes(f))
    if (!first) return
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)
    el?.focus()
  }, [state, formRef])

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key] || serverErrors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const chooseBusiness = (business: EnquiryBusiness) => {
    setValues((v) => ({
      ...v,
      business,
      // Florid takes bookings; leaving Florid undoes that switch.
      type: business === 'hospitality' ? 'hotel' : v.type === 'hotel' ? 'project' : v.type,
    }))
    setErrors((e) => ({ ...e, business: undefined }))
  }

  const hint =
    guidance.find(
      (g) => g.business === (values.type === 'careers' ? GUIDANCE_CAREERS : values.business),
    ) ?? guidance.find((g) => g.business === values.business)

  const onSubmit = (event: FormEvent) => {
    if (sending) {
      event.preventDefault()
      return
    }
    // The honeypot is for the server to judge; the browser check leaves it out.
    const parsed = contactSchema.safeParse({ ...values, website: '' })
    if (!parsed.success) {
      event.preventDefault()
      const found: Errors = {}
      for (const field of Object.keys(fieldProblems(parsed.error)))
        found[field] = L.errors[field] ?? L.errorsIntro
      setErrors(found)
      const first = CONTACT_FIELD_ORDER.find((f) => found[f])
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setErrors({})
    gate.allow(event)
  }

  if (state.status === 'success') {
    return (
      <div className="cform__sent" ref={resultRef} role="status" tabIndex={-1}>
        <h3>{L.successTitle}</h3>
        <p>{successMessage || L.successDefault}</p>
        <p>
          {L.reference} <strong>{state.reference}</strong>
        </p>
        <button className="btn" type="button" onClick={onAnother}>
          {L.another}
        </button>
      </div>
    )
  }

  const err = (name: string) =>
    shown[name] ? (
      <span className="field__error" id={`${fieldId(name)}-error`}>
        {shown[name]}
      </span>
    ) : null
  const a11y = (name: string) => ({
    'aria-invalid': shown[name] ? (true as const) : undefined,
    'aria-describedby': shown[name] ? `${fieldId(name)}-error` : undefined,
  })

  const failure =
    state.status === 'error' || state.status === 'verification' || state.status === 'rate-limited'

  return (
    <form
      action={formAction}
      className="cform"
      id="form"
      noValidate
      ref={formRef}
      onSubmit={onSubmit}
    >
      {Object.values(shown).some(Boolean) ? (
        <p className="cform__summary" role="alert">
          {L.errorsIntro}
        </p>
      ) : null}

      <PillGroup
        error={shown.business}
        errorId={`${fieldId('business')}-error`}
        legend={L.business}
        name="business"
        options={ENQUIRY_BUSINESSES}
        value={values.business}
        onChange={chooseBusiness}
      />
      <PillGroup
        error={shown.type}
        errorId={`${fieldId('type')}-error`}
        legend={L.type}
        name="type"
        options={ENQUIRY_TYPES}
        value={values.type}
        onChange={(type) => set('type', type)}
      />

      {hint?.text ? (
        <p className="cform__hint" role="status">
          <b>{L.hint}: </b>
          {hint.text}
        </p>
      ) : null}

      <div className="cform__row">
        <div className="field">
          <label htmlFor={fieldId('name')}>
            {L.name} <i aria-hidden="true">*</i>
            <span className="sr-only"> ({L.required})</span>
          </label>
          <input
            {...a11y('name')}
            autoComplete="name"
            id={fieldId('name')}
            name="name"
            type="text"
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
          />
          {err('name')}
        </div>
        <div className="field">
          <label htmlFor={fieldId('organisation')}>{L.organisation}</label>
          <input
            {...a11y('organisation')}
            autoComplete="organization"
            id={fieldId('organisation')}
            name="organisation"
            type="text"
            value={values.organisation}
            onChange={(e) => set('organisation', e.target.value)}
          />
          {err('organisation')}
        </div>
      </div>
      <div className="cform__row">
        <div className="field">
          <label htmlFor={fieldId('email')}>
            {L.email} <i aria-hidden="true">*</i>
            <span className="sr-only"> ({L.required})</span>
          </label>
          <input
            {...a11y('email')}
            autoComplete="email"
            id={fieldId('email')}
            name="email"
            type="email"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
          />
          {err('email')}
        </div>
        <div className="field">
          <label htmlFor={fieldId('phone')}>{L.phone}</label>
          <input
            {...a11y('phone')}
            autoComplete="tel"
            id={fieldId('phone')}
            name="phone"
            placeholder="+92"
            type="tel"
            value={values.phone}
            onChange={(e) => set('phone', e.target.value)}
          />
          {err('phone')}
        </div>
      </div>
      <div className="field">
        <label htmlFor={fieldId('message')}>
          {L.message} <i aria-hidden="true">*</i>
          <span className="sr-only"> ({L.required})</span>
        </label>
        <textarea
          {...a11y('message')}
          id={fieldId('message')}
          name="message"
          placeholder={hint?.placeholder || undefined}
          rows={6}
          value={values.message}
          onChange={(e) => set('message', e.target.value)}
        />
        {err('message')}
      </div>

      {/* Honeypot: people never see or reach it; a bot that fills it is turned away on the server. */}
      <div aria-hidden="true" className="cform__trap">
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
          {...a11y('consent')}
          checked={values.consent}
          id={fieldId('consent')}
          name="consent"
          type="checkbox"
          onChange={(e) => set('consent', e.target.checked)}
        />
        <label htmlFor={fieldId('consent')}>
          {L.consent} {L.privacyBefore} <Link href="/privacy">{L.privacyLink}</Link>.
        </label>
        {err('consent')}
      </div>

      <input name="formToken" type="hidden" value={formToken} />
      {page ? <input name="page" type="hidden" value={page} /> : null}
      {estimate ? <input name="estimate" type="hidden" value={estimate} /> : null}
      {gate.hydrated ? <input name="js" type="hidden" value="1" /> : null}
      <Turnstile onToken={gate.onToken} resetKey={gate.resetKey} siteKey={turnstileSiteKey} />

      <div>
        <button className="btn" disabled={sending || gate.waiting} type="submit">
          {sending || gate.waiting ? L.sending : L.send}
        </button>
      </div>

      {failure ? (
        <div className="cform__failed" role="alert">
          <b>{L.failedTitle}</b>
          <p>
            {state.status === 'rate-limited'
              ? L.rateLimited.replace(
                  '{minutes}',
                  String(Math.max(1, Math.ceil(state.retryAfterSeconds / 60))),
                )
              : state.status === 'verification'
                ? L.verificationFailed
                : errorMessage || L.failedDefault}
          </p>
        </div>
      ) : null}
    </form>
  )
}

/** The Contact form. "Send another" mounts a fresh copy, so nothing from the last send lingers. */
export function ContactForm(props: Props) {
  const [round, setRound] = useState(0)
  return <ContactFormInner key={round} {...props} onAnother={() => setRound((n) => n + 1)} />
}
