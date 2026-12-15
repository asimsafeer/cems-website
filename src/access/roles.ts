import type { Access, FieldAccess } from 'payload'

export const ROLES = ['admin', 'editor', 'viewer'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = { id?: unknown; roles?: readonly string[] | null } | null | undefined

/** True when the signed-in user holds the role. Anonymous and role-less users hold none. */
export const hasRole = (user: MaybeUser, role: Role): boolean =>
  Boolean(user && Array.isArray(user.roles) && user.roles.includes(role))

export const isAdminUser = (user: MaybeUser): boolean => hasRole(user, 'admin')
export const isStaffUser = (user: MaybeUser): boolean =>
  hasRole(user, 'admin') || hasRole(user, 'editor')
export const canViewEnquiries = (user: MaybeUser): boolean =>
  hasRole(user, 'admin') || hasRole(user, 'viewer')

/** Admin: everything. */
export const isAdmin: Access = ({ req: { user } }) => isAdminUser(user)

/** Admin or editor: create and update content, publish, upload media. */
export const isAdminOrEditor: Access = ({ req: { user } }) => isStaffUser(user)

/** Admin or the viewer capability: read enquiries and applications. */
export const isAdminOrViewer: Access = ({ req: { user } }) => canViewEnquiries(user)

/** Nobody through the API or admin. Server code uses overrideAccess. */
export const never: Access = () => false

export const anyone: Access = () => true

/** Field-level: only admins may write. */
export const adminFieldAccess: FieldAccess = ({ req: { user } }) => isAdminUser(user)

/** Field-level: staff (admin or editor) only; never returned to the public API. */
export const staffFieldAccess: FieldAccess = ({ req: { user } }) => isStaffUser(user)

/**
 * Public read of a draft-enabled collection: staff see everything, everyone else only published
 * documents. Viewers are not staff and see published only.
 */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  return { _status: { equals: 'published' } }
}
