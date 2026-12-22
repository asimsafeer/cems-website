'use client'

import {
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type RefObject,
} from 'react'

const subscribe = () => () => undefined

/** True in the browser after hydration, false while the server renders and during hydration. */
const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )

export type SubmitGate = {
  /** True once scripts are running: the form then tells the server (`js`) to expect Turnstile. */
  hydrated: boolean
  /** A send is waiting for the Turnstile token. */
  waiting: boolean
  /** Call from onSubmit once the form is valid. Returns true when the send may go ahead now. */
  allow: (event: FormEvent) => boolean
  /** Give this to <Turnstile onToken>. */
  onToken: (token: string) => void
  /** Change it after each send: Turnstile then asks for a new token. */
  resetKey: number
  /** Drop the used token and ask for another. */
  refresh: () => void
}

/**
 * Holds a send until Turnstile has produced a token, then sends. Returns the gate and the ref to
 * put on the <form>.
 */
export function useSubmitGate(): [SubmitGate, RefObject<HTMLFormElement | null>] {
  const formRef = useRef<HTMLFormElement>(null)
  const token = useRef('')
  const waitingRef = useRef(false)
  const [waiting, setWaiting] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const hydrated = useHydrated()

  const onToken = useCallback((value: string) => {
    token.current = value
    if (value && waitingRef.current) {
      waitingRef.current = false
      setWaiting(false)
      formRef.current?.requestSubmit()
    }
  }, [])

  const allow = useCallback((event: FormEvent) => {
    if (token.current) return true
    event.preventDefault()
    waitingRef.current = true
    setWaiting(true)
    return false
  }, [])

  const refresh = useCallback(() => {
    token.current = ''
    setResetKey((n) => n + 1)
  }, [])

  return [{ hydrated, waiting, allow, onToken, resetKey, refresh }, formRef]
}
