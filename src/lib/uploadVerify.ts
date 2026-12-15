import { HeadObjectCommand, type S3Client } from '@aws-sdk/client-s3'

import { documentFileProblem } from './integrity'

/**
 * With `clientUploads` the browser sends the file straight to R2 and only tells Payload its name,
 * size and type. Those claims are not trustworthy, so before a document is stored we ask R2 what
 * is really there (HeadObject: size and content type, no download).
 */
export async function verifyUploadedObject({
  client,
  bucket,
  key,
}: {
  client: Pick<S3Client, 'send'>
  bucket: string
  key: string
}): Promise<true | string> {
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
    return documentFileProblem({ mimeType: head.ContentType, filesize: head.ContentLength })
  } catch {
    return 'The uploaded file could not be found in storage. Upload it again.'
  }
}
