import { draftMode } from 'next/headers'
import React from 'react'

import { LazyAdminBar } from '@/components/AdminBar/Lazy'
import { SiteShell } from '@/components/shell/SiteShell'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <SiteShell>
      <LazyAdminBar adminBarProps={{ preview: isEnabled }} />
      {children}
    </SiteShell>
  )
}
