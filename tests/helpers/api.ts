import config from '@payload-config'
import { GRAPHQL_POST, REST_DELETE, REST_GET, REST_PATCH, REST_POST } from '@payloadcms/next/routes'

/**
 * Calls Payload's real REST and GraphQL route handlers (the same functions the Next.js routes
 * export) with a Request, so access control is exercised exactly as it is over HTTP, without a server.
 */
const handlers = {
  GET: REST_GET(config),
  POST: REST_POST(config),
  PATCH: REST_PATCH(config),
  DELETE: REST_DELETE(config),
}
const graphqlHandler = GRAPHQL_POST(config)

export type ApiResult<T = Record<string, unknown>> = { status: number; body: T }

const headersFor = (token?: string | null): Record<string, string> => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `JWT ${token}` } : {}),
})

export async function rest<T = Record<string, unknown>>(
  method: keyof typeof handlers,
  path: string,
  { token, body }: { token?: string | null; body?: unknown } = {},
): Promise<ApiResult<T>> {
  const url = new URL(`http://localhost:3000/api/${path}`)
  const request = new Request(url, {
    method,
    headers: headersFor(token),
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const slug = url.pathname.replace(/^\/api\//, '').split('/')
  const response = await handlers[method](request, { params: Promise.resolve({ slug }) })
  const text = await response.text()
  return { status: response.status, body: (text ? JSON.parse(text) : {}) as T }
}

export async function graphql<T = { data?: Record<string, unknown>; errors?: unknown[] }>(
  query: string,
  token?: string | null,
): Promise<ApiResult<T>> {
  const request = new Request('http://localhost:3000/api/graphql', {
    method: 'POST',
    headers: headersFor(token),
    body: JSON.stringify({ query }),
  })
  const response = await graphqlHandler(request)
  const text = await response.text()
  return { status: response.status, body: (text ? JSON.parse(text) : {}) as T }
}
