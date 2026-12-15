/**
 * Password rule for admin users (phase-02 task 1). Pure, so it is unit tested and reused by the
 * users collection hook. Returns a list of problems; empty means the password is acceptable.
 */
export const PASSWORD_MIN_LENGTH = 12

export function passwordProblems(password: string, email?: string | null): string[] {
  const problems: string[] = []
  if (password.length < PASSWORD_MIN_LENGTH) {
    problems.push(`at least ${PASSWORD_MIN_LENGTH} characters`)
  }
  if (!/[a-z]/.test(password)) problems.push('a lowercase letter')
  if (!/[A-Z]/.test(password)) problems.push('an uppercase letter')
  if (!/\d/.test(password)) problems.push('a digit')
  if (!/[^A-Za-z0-9]/.test(password)) problems.push('a symbol (for example - or !)')
  if (email && password.toLowerCase() === email.toLowerCase()) {
    problems.push('something other than your email address')
  }
  return problems
}

/** Human message for the admin form, or null when the password is fine. */
export function passwordMessage(password: string, email?: string | null): string | null {
  const problems = passwordProblems(password, email)
  return problems.length === 0 ? null : `Password needs ${problems.join(', ')}.`
}
