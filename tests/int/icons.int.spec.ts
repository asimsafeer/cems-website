import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Icon } from '@/components/ui/Icon'
import { iconField } from '@/fields/icon'
import { EXPECTED_COUNTS, getIcon, ICON_SET_IDS, iconKeys, iconOptions } from '@/icons/registry'

describe('icon registry', () => {
  it.each(ICON_SET_IDS)('set %s has the expected number of icons', (set) => {
    expect(iconKeys(set)).toHaveLength(EXPECTED_COUNTS[set])
  })

  it('every option resolves to an icon with a label and body', () => {
    for (const set of ICON_SET_IDS) {
      for (const { value, label } of iconOptions(set)) {
        const icon = getIcon(set, value)
        expect(icon, `${set}/${value}`).not.toBeNull()
        expect(label.length).toBeGreaterThan(1)
        expect(icon?.body.length).toBeGreaterThan(10)
      }
    }
  })

  it('uses tokens, never raw hex colours', () => {
    for (const set of ICON_SET_IDS) {
      for (const key of iconKeys(set)) {
        expect(getIcon(set, key)?.body, `${set}/${key}`).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
      }
    }
  })

  it('returns null for unknown or empty names', () => {
    expect(getIcon('energy', 'nope')).toBeNull()
    expect(getIcon('energy', '')).toBeNull()
    expect(getIcon('energy', null)).toBeNull()
  })

  it('builds a select field from a set', () => {
    const field = iconField('om', { name: 'icon' })
    expect(field.type).toBe('select')
    expect(field.options).toHaveLength(9)
  })
})

describe('<Icon>', () => {
  it('renders decorative svg by default', () => {
    const html = renderToStaticMarkup(Icon({ set: 'energy', name: 'solar' }))
    expect(html).toContain('<svg')
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('viewBox="0 0 48 48"')
  })
  it('gives an accessible name when a title is passed', () => {
    const html = renderToStaticMarkup(Icon({ set: 'social', name: 'linkedin', title: 'LinkedIn' }))
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="LinkedIn"')
    expect(html).toContain('fill="currentColor"')
  })
  it('renders nothing for an unknown name', () => {
    expect(Icon({ set: 'energy', name: 'nope' })).toBeNull()
  })
})
