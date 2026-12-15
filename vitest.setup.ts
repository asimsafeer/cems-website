// Any setup scripts you might need go here

// Load .env files
import 'dotenv/config'

import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Vitest runs without globals, so Testing Library does not unmount rendered trees on its own. A tree
// left mounted can schedule React work that fires after jsdom is torn down ("window is not defined").
afterEach(() => {
  cleanup()
})

// jsdom does not implement matchMedia or IntersectionObserver. Behaviour that depends on them is
// covered in the Playwright suite against a real browser; these stubs only let components mount.
if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      }) as MediaQueryList
  }
}
