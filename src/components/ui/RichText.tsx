import type {
  DefaultNodeTypes,
  DefaultTypedEditorState,
  SerializedLinkNode,
} from '@payloadcms/richtext-lexical'
import {
  type JSXConvertersFunction,
  RichText as LexicalRichText,
} from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'

import { isExternal, safeHref } from '@/lib/href'

type RelationDoc = { slug?: string | null } | number | string

function internalHref(node: SerializedLinkNode): string {
  const doc = node.fields.doc
  if (!doc || typeof doc.value !== 'object' || doc.value === null) return '/'
  const value = doc.value as Exclude<RelationDoc, number | string>
  if (!value.slug) return '/'
  return doc.relationTo === 'posts' ? `/posts/${value.slug}` : `/${value.slug}`
}

const converters: JSXConvertersFunction<DefaultNodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  // Every link, internal or custom, goes through safeHref: javascript:, data: and protocol-relative URLs become "/".
  link: ({ node, nodesToJSX }) => {
    const children = nodesToJSX({ nodes: node.children })
    const href = safeHref(
      node.fields.linkType === 'internal' ? internalHref(node) : node.fields.url,
    )
    if (isExternal(href) || node.fields.newTab) {
      return (
        <a href={href} rel="noopener noreferrer" target={node.fields.newTab ? '_blank' : undefined}>
          {children}
        </a>
      )
    }
    return <Link href={href}>{children}</Link>
  },
})

/**
 * Renders Payload Lexical content with the site typography. Text is rendered as React text nodes
 * (escaped) and never as raw HTML; links are sanitised; there is no embedded-HTML block.
 */
export function RichText({
  data,
  className,
}: {
  data: DefaultTypedEditorState | null | undefined
  className?: string
}) {
  if (!data) return null
  return (
    <LexicalRichText
      className={['richtext', className].filter(Boolean).join(' ')}
      converters={converters}
      data={data}
    />
  )
}
