/**
 * Finds every place the prototype uses an image, with the alt text, credit and focal point that
 * travel with it. The result feeds the media manifest, so alt text and credits are reused from the
 * approved prototype instead of being typed again.
 *
 * Pure: takes the already extracted raw data and the page documents.
 */

export type ImageRef = {
  /** Path under `assets/`, for example `brt-dewatering.jpg` or `hosp/deluxe-1.jpg`. */
  file: string
  page: string
  /** Where on the page it appears, in words an editor understands. */
  where: string
  /** The prototype's alt text. `''` means the prototype marked it decorative; absent means none given. */
  alt?: string
  credit?: string
  /** CSS object-position as written, for example `50% 30%`. */
  objectPosition?: string
}

type Raw = Record<string, unknown>
type Tuple = unknown[]

const asString = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined

/** `assets/x.jpg` or `./assets/x.jpg` to `x.jpg`; anything else is not an asset path. */
export function assetFile(src: string | null | undefined): string | null {
  const match = /(?:^|\/)assets\/([^?#"'\s)]+\.(?:jpe?g|png|webp|svg))/i.exec(src ?? '')
  return match ? (match[1] ?? null) : null
}

export type PageData = {
  /** Page name without extension, for example `index`. */
  page: string
  document: Document
  /** Extracted constants of the page, keyed by name. */
  data: Raw
}

function fromHtml({ page, document }: PageData): ImageRef[] {
  const refs: ImageRef[] = []
  for (const img of Array.from(document.querySelectorAll('img'))) {
    const file = assetFile(img.getAttribute('src'))
    if (!file) continue
    const style = img.getAttribute('style') ?? ''
    const position = /object-position:\s*([^;]+)/.exec(style)?.[1]?.trim()
    refs.push({
      file,
      page,
      where: `${page} page`,
      alt: img.getAttribute('alt') ?? undefined,
      ...(position ? { objectPosition: position } : {}),
    })
  }
  return refs
}

function fromData({ page, data }: PageData): ImageRef[] {
  const refs: ImageRef[] = []
  const add = (src: unknown, where: string, extra: Partial<ImageRef> = {}) => {
    const value = asString(src)
    const file = value ? assetFile(value) : null
    if (file) refs.push({ file, page, where, ...extra })
  }
  const list = (name: string): unknown[] =>
    Array.isArray(data[name]) ? (data[name] as unknown[]) : []

  list('SLIDES').forEach((row, i) => add((row as Tuple)[0], `Home hero slide ${i + 1}`))
  list('BIZ').forEach((row) => {
    if (Array.isArray(row)) {
      add(row[1], 'Business card logo')
      add(row[2], 'Business card image')
    } else if (row && typeof row === 'object') {
      add((row as Raw).logo, 'Business logo')
    }
  })
  list('FEAT').forEach((row) => {
    const f = row as Raw
    add(f.img, 'Home featured project', { alt: asString(f.alt) })
  })
  list('REC').forEach((row) => {
    const r = row as Raw
    add(r.img, 'Recognition', { alt: asString(r.alt) })
  })
  list('UNITS').forEach((row) => add((row as Raw).logo, 'Team unit logo'))
  list('FARMS').forEach((row) => {
    const f = row as Raw
    add(f.img, 'Poultry farm', { alt: asString(f.alt) })
  })
  list('OTHERS').forEach((row) => add((row as Tuple)[1], 'Other businesses card logo'))

  // Cases on the Projects page.
  list('CASES').forEach((row) => {
    const c = row as Raw
    add(c.img, 'Case study', { alt: asString(c.alt), credit: asString(c.cr) ?? asString(c.credit) })
  })

  // Business pages: logo, own sites, gallery, other businesses.
  const d = data.D as Raw | undefined
  if (d) {
    add(d.logo, 'Business logo')
    ;((d.own as unknown[]) ?? []).forEach((own) => {
      const o = own as Raw
      for (const photo of (o.ph as Tuple[]) ?? []) {
        add(photo[0], `Own solar site: ${asString(o.n) ?? ''}`, {
          alt: asString(photo[1]),
          objectPosition: asString(photo[2]),
        })
      }
    })
    ;((d.gallery as unknown[]) ?? []).forEach((g) => {
      const item = g as Raw
      add(item.img, `Gallery: ${asString(item.n) ?? ''}`, {
        alt: asString(item.alt),
        credit: asString(item.credit),
      })
    })
    ;((d.others as unknown[]) ?? []).forEach((row) =>
      add((row as Tuple)[1], 'Other businesses card logo'),
    )
  }
  return refs
}

/** Hospitality keeps names without folder or extension: `hosp/<name>.jpg`. */
function fromHospitality({ page, data }: PageData): ImageRef[] {
  if (page !== 'hospitality') return []
  const refs: ImageRef[] = []
  const hosp = (name: string, where: string, extra: Partial<ImageRef> = {}) =>
    refs.push({ file: `hosp/${name}.jpg`, page, where, ...extra })

  const pic = (data.PIC ?? {}) as Record<string, string>
  for (const room of (data.ROOMS as Raw[]) ?? []) {
    const prefix = pic[String(room.id)] ?? String(room.id)
    ;((room.pics as string[]) ?? []).forEach((alt, i) =>
      hosp(`${prefix}-${i + 1}`, `Room: ${asString(room.n) ?? prefix}, photo ${i + 1}`, { alt }),
    )
  }
  for (const exp of (data.EXP as Raw[]) ?? []) {
    for (const [name, alt] of (exp.p as [string, string][]) ?? []) {
      hosp(name, `Experience: ${asString(exp.t) ?? ''}`, { alt })
    }
  }
  for (const [name, title, caption] of (data.KAL as [string, string, string][]) ?? []) {
    hosp(name, `Kalam place: ${title}`, { alt: `${title}. ${caption}` })
  }
  return refs
}

/** Client logos, listed as `[id, name]` pairs. */
function fromLogos({ page, data }: PageData): ImageRef[] {
  if (page !== 'index') return []
  return ((data.LOGOS as [string, string][]) ?? []).map(([id, name]) => ({
    file: `logos/${id}.png`,
    page,
    where: 'Client logo',
    alt: name,
  }))
}

/** The ten goal icons are written into templates as `assets/sdg-${n}.svg`. */
function fromGoals({ page, data }: PageData): ImageRef[] {
  const goals = [...((data.SDGS as Tuple[]) ?? []), ...((data.SDG as Tuple[]) ?? [])]
  return goals
    .filter((row) => typeof row[0] === 'number')
    .map((row) => ({
      file: `sdg-${String(row[0])}.svg`,
      page,
      where: 'Sustainable Development Goal icon',
      alt: `Goal ${String(row[0])}: ${asString(row[1]) ?? ''}`,
    }))
}

export function collectImageRefs(pages: PageData[]): ImageRef[] {
  const refs = pages.flatMap((page) => [
    ...fromHtml(page),
    ...fromData(page),
    ...fromHospitality(page),
    ...fromLogos(page),
    ...fromGoals(page),
  ])
  // One row per file, page and place: the same logo repeated on every page is listed once per page.
  const seen = new Set<string>()
  return refs
    .filter((ref) => {
      const key = [ref.file, ref.page, ref.where, ref.alt ?? '', ref.objectPosition ?? ''].join('|')
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) =>
      a.file === b.file ? a.page.localeCompare(b.page) : a.file.localeCompare(b.file),
    )
}
