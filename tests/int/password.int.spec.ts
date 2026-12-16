import { describe, expect, it } from 'vitest'

import { passwordMessage, passwordProblems } from '@/lib/password'

describe('password rule', () => {
  it('accepts a strong password', () => {
    expect(passwordProblems('Correct-Horse-Battery-9')).toEqual([])
    expect(passwordMessage('Correct-Horse-Battery-9')).toBeNull()
  })
  it('lists every missing requirement', () => {
    expect(passwordProblems('short')).toEqual([
      'at least 12 characters',
      'an uppercase letter',
      'a digit',
      'a symbol (for example - or !)',
    ])
  })
  it.each([
    ['alllowercase-123!', 'an uppercase letter'],
    ['ALLUPPERCASE-123!', 'a lowercase letter'],
    ['NoDigitsHere-abc!', 'a digit'],
    ['NoSymbols1234Abcd', 'a symbol (for example - or !)'],
  ])('rejects %s', (password, expected) => {
    expect(passwordProblems(password)).toContain(expected)
  })
  it('rejects the email as password', () => {
    expect(passwordProblems('Me-And-You-1@x.org', 'me-and-you-1@x.org')).toContain(
      'something other than your email address',
    )
  })
})
