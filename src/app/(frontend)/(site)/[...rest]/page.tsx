import { notFound } from 'next/navigation'

// Any address with two or more parts that matches no page ends here, so the branded 404 page
// (src/app/(frontend)/not-found.tsx) answers it. One-part addresses are handled by [slug].
export const dynamicParams = true

export function generateStaticParams() {
  return []
}

export default function UnmatchedPage() {
  notFound()
}
