import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Accordion } from '@/components/ui/Accordion'
import { BarChart } from '@/components/ui/BarChart'
import { Carousel } from '@/components/ui/Carousel'
import { DistrictMap } from '@/components/map/DistrictMap'
import { Counter } from '@/components/ui/Counter'
import { Gear } from '@/components/ui/Gear'
import { Marquee } from '@/components/ui/Marquee'
import { Media } from '@/components/ui/Media'
import { Orbit } from '@/components/ui/Orbit'
import { Reveal } from '@/components/ui/Reveal'
import { RichText } from '@/components/ui/RichText'
import { SubNav } from '@/components/ui/SubNav'
import { Tabs } from '@/components/ui/Tabs'
import {
  Band,
  Breadcrumb,
  Button,
  Card,
  CtaBand,
  Figure,
  Pill,
  SectionHead,
} from '@/components/ui/primitives'

import { LabClient } from './LabClient'

// Hidden component lab. Never served in production and never indexed.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Component lab',
  robots: { index: false, follow: false },
}

const long = (text: string, times: number) => Array.from({ length: times }, () => text).join(' ')
const LOREM_FREE_SAMPLE =
  'Operation and maintenance of critical infrastructure across Khyber Pakhtunkhwa.'

const labLogo = { url: '/brand/cems-gear.png', width: 237, height: 240 }

const logos = [
  { src: '/brand/cems-energy.png', width: 305, height: 320, alt: 'CEMS Energy logo' },
  { src: '/brand/cems-mep.png', width: 320, height: 299, alt: 'CEMS MEP logo' },
  { src: '/brand/cems-om.png', width: 320, height: 296, alt: 'CEMS O&M logo' },
]

const marqueeItems = [
  'Energy',
  'MEP',
  'O&M',
  'Hospitality',
  'Poultry',
  'Solar',
  'Hydropower',
  'Building services',
].map((label) => ({ label }))

const t = (value: string, format = 0) => ({
  type: 'text',
  version: 1,
  text: value,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
})
const richSample = {
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [
      {
        type: 'heading',
        tag: 'h3',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: [t('Rich text heading')],
      },
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        children: [
          t('Body text with '),
          t('bold', 1),
          t(' and a '),
          {
            type: 'link',
            version: 1,
            direction: 'ltr',
            format: '',
            indent: 0,
            fields: { linkType: 'custom', url: '/', newTab: false },
            children: [t('safe link')],
          },
          t('.'),
        ],
      },
    ],
  },
} as unknown as DefaultTypedEditorState

const slide = (n: number, text = 'Slide content') => (
  <Card key={n}>
    <h3>Slide {n}</h3>
    <p className="small">{text}</p>
  </Card>
)

export default function ComponentLab() {
  if (process.env.VERCEL_ENV === 'production' || process.env.ENABLE_COMPONENT_LAB !== '1')
    notFound()

  const sections = [
    { id: 'primitives', label: 'Primitives' },
    { id: 'tabs', label: 'Tabs' },
    { id: 'dialog', label: 'Dialog' },
    { id: 'carousel', label: 'Carousel' },
    { id: 'counter', label: 'Counter' },
    { id: 'marquee', label: 'Marquee' },
    { id: 'accordion', label: 'Accordion' },
    { id: 'charts', label: 'Charts' },
    { id: 'media', label: 'Media' },
    { id: 'richtext', label: 'Rich text' },
  ]

  return (
    <div className="lab">
      <SubNav items={sections} label="Component lab sections" />
      <Band tone="white">
        <h1 id="top">Component lab</h1>
        <p className="lead">
          Every shared component in its empty, one-item, many-items and long-text states.
        </p>

        <section id="primitives" aria-labelledby="h-primitives">
          <h2 id="h-primitives">Primitives</h2>
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Lab', href: '/_components' },
              { label: 'Primitives' },
            ]}
          />
          <SectionHead eyebrow="Eyebrow" lead={LOREM_FREE_SAMPLE} title="Section heading" />
          <div className="cta-band__actions">
            <Button href="/">Primary</Button>
            <Button href="/" variant="ghost">
              Ghost
            </Button>
            <Button href="/" variant="dark">
              Dark
            </Button>
            <Button disabled>Disabled</Button>
            <Pill>Pill</Pill>
            <Pill accent>Accent pill</Pill>
          </div>
          <div className="lab__grid" style={{ marginTop: 24 }}>
            <Card>
              <Figure label="Journeys in 2024" suffix="M" value="86.5" />
            </Card>
            <Card>
              <Figure
                label={long('A label that is three times longer than normal.', 3)}
                suffix="+"
                value="345,000"
              />
            </Card>
            <Card href="/">
              <h3>{long('Linked card title', 3)}</h3>
            </Card>
          </div>
          <div className="lab__narrow" style={{ marginTop: 24 }}>
            <Card>
              <Figure label="Narrow container" suffix="+" value="300,000" />
            </Card>
          </div>
        </section>

        <section id="tabs" aria-labelledby="h-tabs">
          <h2 id="h-tabs">Tabs</h2>
          <div data-testid="tabs-empty">
            <Tabs label="Empty tabs" tabs={[]} />
          </div>
          <div data-testid="tabs-one">
            <Tabs
              label="One tab"
              tabs={[{ id: 'one', label: 'Only', content: <p>Single panel</p> }]}
            />
          </div>
          <div data-testid="tabs-many">
            <Tabs
              label="Many tabs"
              tabs={['Alpha', 'Beta', 'Gamma', 'Delta'].map((label) => ({
                id: label.toLowerCase(),
                label,
                content: (
                  <p>
                    {label} panel. {long('More text.', 3)}
                  </p>
                ),
              }))}
            />
          </div>
          <div data-testid="tabs-vertical">
            <Tabs
              activation="manual"
              label="Vertical tabs"
              orientation="vertical"
              tabs={['First', 'Second', 'Third'].map((label) => ({
                id: label.toLowerCase(),
                label,
                content: <p>{label} vertical panel</p>,
              }))}
            />
          </div>
        </section>

        <section id="dialog" aria-labelledby="h-dialog">
          <h2 id="h-dialog">Dialog and lightbox</h2>
          <LabClient items={logos.map((item) => ({ ...item, caption: item.alt }))} />
        </section>

        <section id="carousel" aria-labelledby="h-carousel">
          <h2 id="h-carousel">Carousel</h2>
          <div data-testid="carousel-empty">
            <Carousel label="Empty carousel" slides={[]} />
          </div>
          <div data-testid="carousel-one">
            <Carousel label="One slide" slides={[slide(1)]} />
          </div>
          <div data-testid="carousel-many">
            <Carousel
              autoplayMs={6000}
              label="Many slides"
              slides={[1, 2, 3, 4, 5, 6].map((n) => slide(n, long('Longer slide text.', 3)))}
            />
          </div>
        </section>

        <section id="counter" aria-labelledby="h-counter">
          <h2 id="h-counter">Counter</h2>
          <div className="lab__grid" data-testid="counters">
            {['5.2', '300', '345,000', '86.5', '0', 'Not a number', '300M+'].map((value) => (
              <Card key={value}>
                <Figure label={`Input: ${value}`} value={<Counter value={value} />} />
              </Card>
            ))}
          </div>
        </section>

        <section id="marquee" aria-labelledby="h-marquee">
          <h2 id="h-marquee">Marquee</h2>
          <div data-testid="marquee-empty">
            <Marquee items={[]} label="Empty marquee" />
          </div>
          <div data-testid="marquee-one">
            <Marquee items={[{ label: 'Solo' }]} label="One item" />
          </div>
          <div data-testid="marquee-many">
            <Marquee items={marqueeItems} label="Our business areas" />
          </div>
        </section>

        <section id="marquee-sizes" aria-labelledby="h-marquee-sizes">
          <h2 id="h-marquee-sizes">Marquee: few and many clients</h2>
          <div data-testid="marquee-five">
            <Marquee items={marqueeItems.slice(0, 5)} label="Five clients" />
          </div>
          <div data-testid="marquee-forty">
            <Marquee
              items={Array.from({ length: 40 }, (_, i) => ({
                id: `c${i}`,
                label: `Client ${i + 1} ${i % 7 === 0 ? long('with a long name', 3) : ''}`.trim(),
                wide: i % 5 === 0,
              }))}
              label="Forty clients"
            />
          </div>
        </section>

        <section id="orbit" aria-labelledby="h-orbit" className="lab__dark">
          <h2 id="h-orbit">Orbit (on a dark band, as on About)</h2>
          <div data-testid="orbit-many">
            <Orbit
              hub={<span>Hub</span>}
              items={['Energy', 'MEP', 'O&M', 'Hospitality', 'Poultry'].map((label) => ({
                id: label,
                label: `CEMS ${label} with a long name ${long('and more', 2)}`,
                href: '#orbit',
                node: <Media decorative media={labLogo} sizes="60px" />,
              }))}
              label="Lab orbit"
            />
          </div>
          <div data-testid="orbit-one">
            <Orbit
              hub={<span>Hub</span>}
              items={[
                {
                  id: 'one',
                  label: 'Only one',
                  href: '#orbit',
                  node: <Media decorative media={labLogo} sizes="60px" />,
                },
              ]}
              label="Lab orbit with one planet"
            />
          </div>
        </section>

        <section id="map" aria-labelledby="h-map">
          <h2 id="h-map">District map</h2>
          <div data-testid="map-many">
            <DistrictMap
              districts={[
                ['north', 'kp', 900, 400],
                ['west', 'bl', 600, 700],
                ['west-two', 'bl', 680, 640],
                ['south', 'sd', 800, 1200],
              ].map(([id, province, x, y]) => ({
                id: String(id),
                name: String(id),
                province: String(province),
                cx: Number(x) + 30,
                cy: Number(y) + 30,
                d: `m ${x},${y} 60,0 0,60 -60,0 z`,
              }))}
              groups={[
                { key: 'kp', label: 'Khyber Pakhtunkhwa', summary: 'A summary.' },
                { key: 'bl', label: 'Balochistan' },
                { key: 'sd', label: 'Sindh' },
              ]}
              label="Lab map"
              locations={[
                {
                  id: '1',
                  name: 'North place',
                  groups: ['kp'],
                  districtIds: ['north'],
                  highlights: ['One highlight'],
                },
                {
                  id: '2',
                  name: 'West place',
                  groups: ['bl'],
                  districtIds: ['west'],
                  highlights: [],
                },
                {
                  id: '3',
                  name: 'West two',
                  groups: ['bl'],
                  districtIds: ['west-two'],
                  highlights: [],
                },
                {
                  id: '4',
                  name: `South ${long('place with a very long name', 2)}`,
                  groups: ['sd'],
                  districtIds: ['south'],
                  highlights: [],
                },
              ]}
            />
          </div>
          <div data-testid="map-empty">
            <DistrictMap districts={[]} groups={[]} label="Empty map" locations={[]} />
          </div>
        </section>

        <section id="accordion" aria-labelledby="h-accordion">
          <h2 id="h-accordion">Accordion</h2>
          <Accordion items={[]} />
          <Accordion
            items={[1, 2, 3].map((n) => ({
              id: String(n),
              title: `Question ${n}: ${long('long title text', n === 3 ? 4 : 1)}`,
              content: <p>{long('Answer text.', n * 2)}</p>,
            }))}
          />
        </section>

        <section id="charts" aria-labelledby="h-charts">
          <h2 id="h-charts">Bar chart and gear</h2>
          <div data-testid="bars-empty">
            <BarChart items={[]} label="Empty chart" />
          </div>
          <div data-testid="bars-zero">
            <BarChart
              items={[
                { label: 'Zero', value: 0 },
                { label: 'Also zero', value: 0 },
              ]}
              label="All zero"
            />
          </div>
          <div data-testid="bars-many">
            <BarChart
              items={[
                { label: 'Solar', value: 40 },
                { label: 'Hydropower', value: 25 },
                { label: 'Efficiency', value: 12 },
              ]}
              label="Many bars"
            />
          </div>
          <div className="lab__grid" style={{ marginTop: 24, maxWidth: 360 }}>
            <Gear initials="CEO" teeth={12} />
            <Gear initials="MEP" teeth={16} />
          </div>
        </section>

        <section id="media" aria-labelledby="h-media">
          <h2 id="h-media">Media</h2>
          <div className="lab__narrow">
            <Media
              alt="CEMS Energy logo"
              media={{ url: '/brand/cems-energy.png', width: 305, height: 320 }}
              sizes="320px"
            />
          </div>
        </section>

        <section id="richtext" aria-labelledby="h-richtext">
          <h2 id="h-richtext">Rich text</h2>
          <RichText data={richSample} />
        </section>

        <Reveal>
          <p className="lead">Reveal: this paragraph fades in once when scrolled into view.</p>
        </Reveal>
      </Band>
      <CtaBand
        lead="Call to action band"
        primary={{ label: 'Primary action', href: '/' }}
        secondary={{ label: 'Secondary', href: '/' }}
        title="Start a project"
      />
    </div>
  )
}
