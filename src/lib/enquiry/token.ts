import 'server-only'

import { getEnv } from '@/env'

import { issueFormToken } from './guards'

/** The signed token a form carries so it can be sent without scripts. Server components only. */
export const newFormToken = (form: 'contact' | 'careers'): string =>
  issueFormToken(getEnv().PAYLOAD_SECRET, form)
