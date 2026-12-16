/**
 * Plain text and the little HTML the prototype uses (links, bold, italic, entities) to the Lexical
 * editor state that rich text fields store. Only what the prototype contains is supported; any other
 * tag is dropped and its text kept.
 */
type TextNode = {
  type: 'text'
  detail: 0
  format: number
  mode: 'normal'
  style: ''
  text: string
  version: 1
}
type LinkNode = {
  type: 'link'
  version: 3
  format: ''
  indent: 0
  direction: 'ltr'
  fields: { linkType: 'custom'; newTab: boolean; url: string }
  children: TextNode[]
}
type Inline = TextNode | LinkNode

export type LexicalState = {
  root: {
    type: 'root'
    format: ''
    indent: 0
    version: 1
    direction: 'ltr'
    children: unknown[]
  }
}

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rarr;': '→',
}
const decode = (text: string) =>
  text.replace(/&[#a-z0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? e)

const text = (value: string, format = 0): TextNode => ({
  type: 'text',
  detail: 0,
  format,
  mode: 'normal',
  style: '',
  text: value,
  version: 1,
})

/** Inline HTML to nodes. Bold is format 1, italic 2. */
export function inlineNodes(html: string): Inline[] {
  const out: Inline[] = []
  let bold = 0
  let italic = 0
  let link: LinkNode | null = null
  const push = (value: string) => {
    if (!value) return
    const node = text(decode(value), (bold ? 1 : 0) | (italic ? 2 : 0))
    if (link) link.children.push(node)
    else out.push(node)
  }
  for (const part of html.split(/(<[^>]+>)/g)) {
    if (!part) continue
    const tag = /^<(\/?)([a-z0-9]+)([^>]*)>$/i.exec(part)
    if (!tag) {
      push(part)
      continue
    }
    const [, closing, name = '', attrs = ''] = tag
    const lower = name.toLowerCase()
    if (lower === 'b' || lower === 'strong') bold += closing ? -1 : 1
    else if (lower === 'i' || lower === 'em') italic += closing ? -1 : 1
    else if (lower === 'br' && !closing) push('\n')
    else if (lower === 'a') {
      if (closing) {
        if (link) out.push(link)
        link = null
      } else {
        const url = /href="([^"]*)"/i.exec(attrs)?.[1] ?? ''
        link = {
          type: 'link',
          version: 3,
          format: '',
          indent: 0,
          direction: 'ltr',
          fields: { linkType: 'custom', newTab: false, url: decode(url) },
          children: [],
        }
      }
    }
  }
  if (link) out.push(link)
  return out
}

/** One paragraph per entry; entries may contain inline HTML. */
export function lexicalFromParagraphs(paragraphs: string[]): LexicalState {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: paragraphs
        .map((p) => p.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .map((p) => ({
          type: 'paragraph',
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          textFormat: 0,
          textStyle: '',
          children: inlineNodes(p),
        })),
    },
  }
}

/** Plain text of a state, for checks and reports. */
export function lexicalPlainText(state: LexicalState): string {
  const parts: string[] = []
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const record = node as { text?: string; children?: unknown[] }
    if (typeof record.text === 'string') parts.push(record.text)
    record.children?.forEach(walk)
  }
  walk(state.root)
  return parts.join(' ')
}

type Block = { p: string } | { ul: string[] }

/** Paragraphs and bullet lists, in order. */
export function lexicalFromBlocks(blocks: Block[]): LexicalState {
  const children = blocks
    .map((block) => {
      if ('p' in block) {
        const text = block.p.replace(/\s+/g, ' ').trim()
        return text ? lexicalFromParagraphs([text]).root.children[0] : null
      }
      if (block.ul.length === 0) return null
      return {
        type: 'list',
        listType: 'bullet',
        start: 1,
        tag: 'ul',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: block.ul.map((item, index) => ({
          type: 'listitem',
          value: index + 1,
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          children: inlineNodes(item.replace(/\s+/g, ' ').trim()),
        })),
      }
    })
    .filter(Boolean)
  return { root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children } }
}
