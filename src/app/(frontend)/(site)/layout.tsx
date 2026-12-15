import { draftMode } from 'next/headers'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { SiteShell } from '@/components/shell/SiteShell'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <SiteShell>
      <AdminBar adminBarProps={{ preview: isEnabled }} />
      {children}
    </SiteShell>
  )
}
