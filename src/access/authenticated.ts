import type { AccessArgs } from 'payload'

import type { User } from '@/payload-types'

import { isStaffUser } from './roles'

type IsStaff = (args: AccessArgs<User>) => boolean

/**
 * Admin or editor. (Named "authenticated" because the Payload website template uses it for its
 * collections; since Phase 2 a signed-in user without a staff role, such as a viewer, no longer passes.)
 */
export const authenticated: IsStaff = ({ req: { user } }) => isStaffUser(user)
