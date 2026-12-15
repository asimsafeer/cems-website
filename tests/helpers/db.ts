import config from '@payload-config'
import { getPayload } from 'payload'

/** e2e tests wipe the users table, so refuse to run against anything but a local or CI database. */
export function assertThrowawayDatabase(): void {
  const uri = process.env.DATABASE_URI ?? ''
  const host = URL.canParse(uri) ? new URL(uri).hostname : ''
  const local = ['localhost', '127.0.0.1', 'postgres'].includes(host)
  if (!local) {
    throw new Error(`Refusing to run e2e tests against non-local database host "${host}".`)
  }
}

export async function deleteAllUsers(): Promise<void> {
  assertThrowawayDatabase()
  const payload = await getPayload({ config })
  await payload.delete({ collection: 'users', where: { id: { exists: true } } })
}

export async function createUser(data: { email: string; password: string }): Promise<void> {
  assertThrowawayDatabase()
  const payload = await getPayload({ config })
  await payload.create({ collection: 'users', data: { ...data, roles: ['admin'] } })
}
