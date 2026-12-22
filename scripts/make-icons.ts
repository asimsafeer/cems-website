/**
 * Builds the PNG icons from public/favicon.svg: 192 and 512 (web manifest) and 180 (Apple touch
 * icon, on a white square so it has no transparent corners). Run `pnpm make:icons` after changing
 * the favicon; the PNGs are committed.
 */
import path from 'node:path'
import sharp from 'sharp'

const pub = path.resolve(process.cwd(), 'public')
const svg = path.join(pub, 'favicon.svg')

async function main() {
  for (const size of [192, 512]) {
    await sharp(svg, { density: 300 })
      .resize(size, size)
      .png()
      .toFile(path.join(pub, `icon-${size}.png`))
  }
  await sharp(svg, { density: 300 })
    .resize(150, 150)
    .extend({ top: 15, bottom: 15, left: 15, right: 15, background: '#ffffff' })
    .flatten({ background: '#ffffff' })
    .png()
    .toFile(path.join(pub, 'apple-touch-icon.png'))
  console.log('Wrote icon-192.png, icon-512.png, apple-touch-icon.png')
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
