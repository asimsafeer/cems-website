import type { Access, CollectionConfig, FieldAccess } from 'payload'

import { canViewEnquiries, isAdmin, isAdminUser, isStaffUser, ROLES } from '../../access/roles'
import { enforcePasswordRule, firstUserAndRoles } from './hooks'

/** Admins read everyone; everyone else reads and updates only their own record. */
const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isAdminUser(user)) return true
  return { id: { equals: user.id } }
}

/** Roles are visible to admins and to the user they belong to (the admin UI needs them). */
const readRoles: FieldAccess = ({ req: { user }, id }) =>
  Boolean(user) && (isAdminUser(user) || user?.id === id)

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    // Anyone with a role may open the admin panel. A user without roles cannot.
    admin: ({ req: { user } }) => isStaffUser(user) || canViewEnquiries(user),
    create: isAdmin,
    delete: isAdmin,
    read: adminOrSelf,
    update: adminOrSelf,
  },
  admin: {
    group: 'Settings',
    defaultColumns: ['name', 'email', 'roles'],
    description:
      'Admins can do everything. Editors create, edit and publish content and upload media. Viewers can read enquiries and job applications.',
    useAsTitle: 'name',
  },
  auth: {
    // Five wrong passwords lock the account for ten minutes.
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    // The session cookie is only sent over https on a real deployment.
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production' && process.env.VERCEL_ENV !== undefined,
    },
  },
  hooks: {
    beforeValidate: [firstUserAndRoles, enforcePasswordRule],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Name',
      admin: {
        description: 'Shown in the admin and on document history, for example "Amina Khan".',
      },
    },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      saveToJWT: true,
      options: ROLES.map((role) => ({
        value: role,
        label: { admin: 'Admin', editor: 'Editor', viewer: 'Viewer' }[role],
      })),
      access: {
        // Only an admin can grant roles. The first user is made an admin by the hook, not the form.
        create: ({ req: { user } }) => isAdminUser(user),
        read: readRoles,
        update: ({ req: { user } }) => isAdminUser(user),
      },
      admin: {
        description:
          'Admin: everything, including users, redirects and settings. Editor: content and media only. Viewer: read enquiries and applications.',
      },
    },
  ],
  timestamps: true,
}
