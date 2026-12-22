'use client'

import Link from 'next/link'
import { type FormEvent, useActionState, useEffect, useId, useRef, useState } from 'react'

import { Turnstile } from '@/components/forms/Turnstile'
import { useSubmitGate } from '@/components/forms/useSubmitGate'
import { trackEvent } from '@/lib/analytics'
import { CV_MIME, MAX_CV_BYTES } from '@/lib/careers/cv'
import { APPLICATION_FIELD_ORDER, applicationSchema, GENERAL } from '@/lib/careers/schema'
import { fieldProblems } from '@/lib/enquiry/schema'
import type { SubmitState } from '@/lib/enquiry/pipeline'

import { CAREERS_LABELS as L } from './labels'

export const PICK_EVENT = 'careers:pick'

type Props = {
  action: (previous: SubmitState, formData: FormData) => Promise<SubmitState>
  turnstileSiteKey: string
  /** Signed by the server when the page was rendered; lets the form be sent without scripts. */
  formToken: string
  jobs: { id: number; title: string }[]
  successMessage: string
  errorMessage: string
}

type Errors = Partial<Record<string, string>>
type Cv =
  | { status: 'none' }
  | { status: 'uploading' }
  | { status: 'ready'; key: string; token: string; name: string }
  | { status: 'error'; message: string }

function ApplyFormInner({
  onAnother,
  action,
  turnstileSiteKey,
  formToken,
  jobs,
  successMessage,
  errorMessage,
}: Props & { onAnother: () => void }) {
  const id = useId()
  const fieldId = (name: string) => `${id}-${name}`
  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    job: GENERAL,
    message: '',
    consent: false,
    website: '',
  })
  const [cv, setCv] = useState<Cv>({ status: 'none' })
  const [errors, setErrors] = useState<Errors>({})
  const [state, formAction, sending] = useActionState(action, { status: 'idle' } as SubmitState)
  const [gate, formRef] = useSubmitGate()
  const resultRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const { refresh } = gate

  useEffect(() => {
    if (state.status !== 'idle') refresh()
    if (state.status === 'success') {
      resultRef.current?.focus()
      void trackEvent('application_submitted')
    }
    // Only a new result should fire it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  // "Apply for this role" links choose the role here (and ?job= in the address does the same).
  useEffect(() => {
    const pick = (jobId: string) => {
      if (jobs.some((j) => String(j.id) === jobId)) setValues((v) => ({ ...v, job: jobId }))
    }
    const fromAddress = new URLSearchParams(window.location.search).get('job')
    if (fromAddress) pick(fromAddress)
    const onPick = (event: Event) => pick(String((event as CustomEvent).detail ?? ''))
    window.addEventListener(PICK_EVENT, onPick)
    return () => window.removeEventListener(PICK_EVENT, onPick)
  }, [jobs])

  const serverErrors: Errors =
    state.status === 'invalid'
      ? Object.fromEntries(state.fields.map((f) => [f, L.errors[f] ?? L.errorsIntro]))
      : {}
  const shown: Errors = { ...serverErrors, ...errors }

  useEffect(() => {
    if (state.status !== 'invalid') return
    const first = APPLICATION_FIELD_ORDER.find((f) => state.fields.includes(f))
    if (first)
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${first}"], [data-field="${first}"]`)
        ?.focus()
  }, [state, formRef])

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key] || serverErrors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  /** With scripts the file goes straight to private storage; only a signed key goes with the form. */
  const onFile = async (file: File | undefined) => {
    setErrors((e) => ({ ...e, cv: undefined }))
    if (!file) return setCv({ status: 'none' })
    if (file.size > MAX_CV_BYTES) return setCv({ status: 'error', message: L.cvTooBig })
    if (file.type !== CV_MIME && !/\.pdf$/i.test(file.name))
      return setCv({ status: 'error', message: L.cvNotPdf })
    setCv({ status: 'uploading' })
    try {
      const ask = await fetch('/careers/upload-url', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ size: file.size, type: CV_MIME, formToken }),
      })
      if (ask.status === 403) return setCv({ status: 'error', message: L.cvWait })
      if (!ask.ok) return setCv({ status: 'error', message: L.cvUploadFailed })
      const { key, url, token } = (await ask.json()) as { key: string; url: string; token: string }
      const put = await fetch(url, {
        method: 'PUT',
        headers: { 'content-type': CV_MIME },
        body: file,
      })
      if (!put.ok) return setCv({ status: 'error', message: L.cvUploadFailed })
      setCv({ status: 'ready', key, token, name: file.name })
    } catch {
      setCv({ status: 'error', message: L.cvUploadFailed })
    }
  }

  const onSubmit = (event: FormEvent) => {
    if (sending || cv.status === 'uploading') {
      event.preventDefault()
      return
    }
    const parsed = applicationSchema.safeParse({ ...values, website: '' })
    const found: Errors = {}
    if (!parsed.success)
      for (const field of Object.keys(fieldProblems(parsed.error)))
        found[field] = L.errors[field] ?? L.errorsIntro
    if (gate.hydrated && cv.status !== 'ready')
      found.cv = cv.status === 'error' ? cv.message : L.errors.cv
    if (Object.keys(found).length > 0) {
      event.preventDefault()
      setErrors(found)
      const first = APPLICATION_FIELD_ORDER.find((f) => found[f])
      if (first)
        formRef.current
          ?.querySelector<HTMLElement>(`[name="${first}"], [data-field="${first}"]`)
          ?.focus()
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
      encType="multipart/form-data"
      id="application-form"
      noValidate
      ref={formRef}
      onSubmit={onSubmit}
    >
      {Object.values(shown).some(Boolean) ? (
        <p className="cform__summary" role="alert">
          {L.errorsIntro}
        </p>
      ) : null}

      <div className="field">
        <label htmlFor={fieldId('job')}>{L.job}</label>
        <select
          {...a11y('job')}
          id={fieldId('job')}
          name="job"
          value={values.job}
          onChange={(e) => set('job', e.target.value)}
        >
          <option value={GENERAL}>{L.general}</option>
          {jobs.map((job) => (
            <option key={job.id} value={String(job.id)}>
              {job.title}
            </option>
          ))}
        </select>
        {err('job')}
      </div>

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
      <div className="field">
        <label htmlFor={fieldId('message')}>{L.message}</label>
        <textarea
          {...a11y('message')}
          id={fieldId('message')}
          name="message"
          rows={5}
          value={values.message}
          onChange={(e) => set('message', e.target.value)}
        />
        {err('message')}
      </div>

      <div className="field">
        <label htmlFor={fieldId('cv')}>
          {L.cv} <i aria-hidden="true">*</i>
          <span className="sr-only"> ({L.required})</span>
        </label>
        <input
          {...a11y('cv')}
          accept="application/pdf,.pdf"
          data-field="cv"
          id={fieldId('cv')}
          ref={fileRef}
          type="file"
          // With scripts the file is uploaded on its own and only a signed key is sent; without them this input carries the file.
          name={gate.hydrated ? undefined : 'cv'}
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
        <span aria-live="polite" className="field__hint">
          {cv.status === 'uploading'
            ? L.uploading
            : cv.status === 'ready'
              ? `${L.uploaded} ${cv.name}`
              : cv.status === 'error'
                ? cv.message
                : ''}
        </span>
        {err('cv')}
        {cv.status === 'ready' ? (
          <>
            <input name="cvKey" type="hidden" value={cv.key} />
            <input name="cvToken" type="hidden" value={cv.token} />
            <input name="cvName" type="hidden" value={cv.name} />
          </>
        ) : null}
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
      {gate.hydrated ? <input name="js" type="hidden" value="1" /> : null}
      <Turnstile onToken={gate.onToken} resetKey={gate.resetKey} siteKey={turnstileSiteKey} />

      <div>
        <button
          className="btn"
          disabled={sending || gate.waiting || cv.status === 'uploading'}
          type="submit"
        >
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

/** The Careers form. "Send another" mounts a fresh copy, so nothing from the last send lingers. */
export function ApplyForm(props: Props) {
  const [round, setRound] = useState(0)
  return <ApplyFormInner key={round} {...props} onAnother={() => setRound((n) => n + 1)} />
}
