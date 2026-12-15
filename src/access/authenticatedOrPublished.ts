import type { Access } from 'payload'

import { isStaffUser } from './roles'

export const authenticatedOrPublished: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) {
    return true
  }

  return {
    _status: {
      equals: 'published',
    },
  }
}
