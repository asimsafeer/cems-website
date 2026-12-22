import 'server-only'

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

import { getEnv } from '@/env'

import { CV_MIME, CV_PREFIX, MAX_CV_BYTES } from './cv'

/** Where the CVs are kept: a bucket that has no public address. */
export type CvStorage = {
  /** A link the browser can PUT the file to, valid for ten minutes. */
  presignUpload: (key: string) => Promise<string>
  /** What is stored under this key (size, type, first bytes), or null if nothing is. */
  inspect: (
    key: string,
  ) => Promise<{ size: number; mimeType: string | undefined; head: Uint8Array } | null>
  put: (key: string, body: Uint8Array) => Promise<void>
  remove: (key: string) => Promise<void>
  /** A link that downloads the file, valid for one minute. */
  presignDownload: (key: string, filename: string) => Promise<string>
  /** Keys under the CV prefix older than `olderThan`. */
  listOlderThan: (olderThan: Date) => Promise<string[]>
}

let cached: { client: S3Client; bucket: string } | null = null

function connection() {
  if (cached) return cached
  const env = getEnv()
  // CVs are personal data: on a live deployment they never go into the publicly served media bucket.
  if (
    process.env.VERCEL_ENV === 'production' &&
    (!env.R2_PRIVATE_BUCKET || env.R2_PRIVATE_BUCKET === env.R2_BUCKET)
  )
    throw new Error('R2_PRIVATE_BUCKET must name a private bucket, different from R2_BUCKET.')
  cached = {
    client: new S3Client({
      region: 'auto',
      endpoint: env.R2_ENDPOINT,
      forcePathStyle: true,
      credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY },
    }),
    bucket: env.R2_PRIVATE_BUCKET || env.R2_BUCKET,
  }
  return cached
}

/** CI and local runs: CV files live in this server's memory; the "signed link" is a route on this site. */
const shared = globalThis as unknown as { __cvCapture?: Map<string, Uint8Array> }
const memory = (shared.__cvCapture ??= new Map<string, Uint8Array>())
export const captureStore = memory

function captureStorage(): CvStorage {
  return {
    presignUpload: async (key) => `/careers/upload-capture?key=${encodeURIComponent(key)}`,
    inspect: async (key) => {
      const bytes = memory.get(key)
      return bytes ? { size: bytes.byteLength, mimeType: CV_MIME, head: bytes.slice(0, 8) } : null
    },
    put: async (key, body) => void memory.set(key, body),
    remove: async (key) => void memory.delete(key),
    presignDownload: async (key) => `/careers/upload-capture?key=${encodeURIComponent(key)}`,
    listOlderThan: async () => [],
  }
}

export function getCvStorage(): CvStorage {
  if (getEnv().CV_CAPTURE === '1') {
    if (process.env.VERCEL_ENV === 'production')
      throw new Error('CV_CAPTURE must not be set on a production deployment.')
    return captureStorage()
  }
  const { client, bucket } = connection()
  return {
    presignUpload: (key) =>
      getSignedUrl(
        client,
        new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: CV_MIME }),
        {
          expiresIn: 600,
        },
      ),
    async inspect(key) {
      try {
        const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
        const first = await client.send(
          new GetObjectCommand({ Bucket: bucket, Key: key, Range: 'bytes=0-7' }),
        )
        const bytes = first.Body ? await first.Body.transformToByteArray() : new Uint8Array()
        return { size: head.ContentLength ?? 0, mimeType: head.ContentType, head: bytes }
      } catch {
        return null
      }
    },
    async put(key, body) {
      if (body.byteLength > MAX_CV_BYTES) throw new Error('CV too large')
      await client.send(
        new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: CV_MIME }),
      )
    },
    async remove(key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
    },
    presignDownload: (key, filename) =>
      getSignedUrl(
        client,
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
          ResponseContentType: CV_MIME,
          ResponseContentDisposition: `attachment; filename="${filename.replace(/[^\w.\- ]/g, '_')}"`,
        }),
        { expiresIn: 60 },
      ),
    async listOlderThan(olderThan) {
      const keys: string[] = []
      let token: string | undefined
      do {
        const page = await client.send(
          new ListObjectsV2Command({ Bucket: bucket, Prefix: CV_PREFIX, ContinuationToken: token }),
        )
        for (const object of page.Contents ?? [])
          if (object.Key && object.LastModified && object.LastModified < olderThan)
            keys.push(object.Key)
        token = page.IsTruncated ? page.NextContinuationToken : undefined
      } while (token)
      return keys
    },
  }
}
