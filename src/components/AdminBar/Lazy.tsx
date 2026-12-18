'use client'

import dynamic from 'next/dynamic'
import type { ComponentProps } from 'react'

import type { AdminBar as AdminBarComponent } from './index'

// Only signed-in editors ever see the bar, so its code is fetched after the page is interactive
// instead of with the first scripts every visitor downloads.
const AdminBar = dynamic(() => import('./index').then((m) => m.AdminBar), { ssr: false })

export function LazyAdminBar(props: ComponentProps<typeof AdminBarComponent>) {
  return <AdminBar {...props} />
}
