import type { Metadata } from 'next'
import './globals.css'
import './world-stage.css'
import { Providers } from '@/components/Providers'
import { SubpageBackPill } from '@/components/hud/SubpageBackPill'

export const metadata: Metadata = {
  title: {
    default: 'murmur-eeoo.studio',
    template: '%s | murmur-eeoo.studio',
  },
  description: '3D 世界足跡・旅遊・體驗・文章・書影記錄 — murmur-eeoo.studio',
  openGraph: {
    title: 'murmur-eeoo.studio',
    description: '3D 世界足跡・旅遊・體驗・文章・書影記錄',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-TW" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body>
        <Providers>
          <SubpageBackPill />
          <main className="app-canvas-root">{children}</main>
        </Providers>
      </body>
    </html>
  )
}
