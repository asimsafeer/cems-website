import { APIError, type CollectionBeforeValidateHook } from 'payload'

import { passwordMessage } from '@/lib/password'

/**
 * First user and role safety.
 * - The very first user (empty table) is always an admin, whatever the form sent.
 * - On a production deployment the "Create first user" screen is closed unless ALLOW_FIRST_USER=true,
 *   so nobody can claim an empty production database.
 * - Everyone else gets `editor` unless an admin set roles explicitly (field access already stops
 *   non-admins writing `roles`).
 */
export const firstUserAndRoles: CollectionBeforeValidateHook = async ({ data, operation, req }) => {
  if (operation !== 'create') return data

  const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })

  if (totalDocs === 0) {
    const isProduction = process.env.VERCEL_ENV === 'production'
    if (isProduction && process.env.ALLOW_FIRST_USER !== 'true') {
      throw new APIError('Creating the first user is disabled on production.', 403)
    }
    return { ...data, roles: ['admin'] }
  }

  const roles = Array.isArray(data?.roles) && data.roles.length > 0 ? data.roles : ['editor']
  return { ...data, roles }
}

/** Strong password rule on create and on password change. */
export const enforcePasswordRule: CollectionBeforeValidateHook = ({ data, req }) => {
  const password = typeof data?.password === 'string' ? data.password : null
  if (!password) return data
  const email = typeof data?.email === 'string' ? data.email : req.user?.email
  const message = passwordMessage(password, email)
  if (message) throw new APIError(message, 400, undefined, true)
  return data
}
