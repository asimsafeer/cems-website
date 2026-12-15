'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/primitives'
import { Lightbox, type LightboxItem } from '@/components/ui/Lightbox'
import { LiveRegion } from '@/components/ui/LiveRegion'

export function LabClient({ items }: { items: LightboxItem[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  return (
    <>
      <div className="cta-band__actions">
        <Button data-testid="open-lightbox" variant="ghost" onClick={() => setOpen(0)}>
          Open lightbox (3 images)
        </Button>
        <Button data-testid="open-lightbox-one" variant="ghost" onClick={() => setOpen(-1)}>
          Open lightbox (1 image)
        </Button>
        <Button
          data-testid="announce"
          variant="ghost"
          onClick={() => setMessage(`Saved at ${new Date().getSeconds()}`)}
        >
          Announce
        </Button>
      </div>
      <Lightbox
        items={open === -1 ? items.slice(0, 1) : items}
        openIndex={open === -1 ? 0 : open}
        onClose={() => setOpen(null)}
      />
      <LiveRegion message={message} />
    </>
  )
}
