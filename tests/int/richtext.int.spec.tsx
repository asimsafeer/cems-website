import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RichText } from '@/components/ui/RichText'

const text = (value: string, format = 0) => ({
  type: 'text',
  version: 1,
  text: value,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
})

const doc = (children: unknown[]) =>
  ({
    root: { type: 'root', version: 1, direction: 'ltr', format: '', indent: 0, children },
  }) as never

const paragraph = (children: unknown[]) => ({
  type: 'paragraph',
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  textFormat: 0,
  children,
})

const link = (url: string, label: string, newTab = false) => ({
  type: 'link',
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  fields: { linkType: 'custom', url, newTab },
  children: [text(label)],
})

describe('RichText', () => {
  it('renders nothing for empty content', () => {
    expect(render(<RichText data={null} />).container.innerHTML).toBe('')
  })

  it('renders paragraphs with the shared typography class', () => {
    const { container } = render(<RichText data={doc([paragraph([text('Hello')])])} />)
    expect(container.querySelector('.richtext p')?.textContent).toBe('Hello')
  })

  it('escapes markup typed as text: nothing becomes an element', () => {
    const payload = '<script>alert(1)</script><img src=x onerror=alert(1)>'
    const { container } = render(<RichText data={doc([paragraph([text(payload)])])} />)
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toBe(payload)
  })

  it('neutralises javascript:, data: and protocol-relative links', () => {
    const { container } = render(
      <RichText
        data={doc([
          paragraph([
            link('javascript:alert(1)', 'a'),
            link('data:text/html,x', 'b'),
            link('//evil.example/x', 'c'),
          ]),
        ])}
      />,
    )
    const hrefs = Array.from(container.querySelectorAll('a')).map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(['/', '/', '/'])
  })

  it('keeps safe links, opens external ones safely and honours new-tab', () => {
    const { container } = render(
      <RichText
        data={doc([
          paragraph([
            link('/about', 'internal'),
            link('https://example.org', 'external'),
            link('mailto:a@b.co', 'mail', true),
          ]),
        ])}
      />,
    )
    const [internal, external, mail] = Array.from(
      container.querySelectorAll('a'),
    ) as HTMLAnchorElement[]
    expect(internal?.getAttribute('href')).toBe('/about')
    expect(internal?.getAttribute('rel')).toBeNull()
    expect(external?.getAttribute('rel')).toBe('noopener noreferrer')
    expect(mail?.getAttribute('target')).toBe('_blank')
    expect(mail?.getAttribute('rel')).toBe('noopener noreferrer')
  })
})
