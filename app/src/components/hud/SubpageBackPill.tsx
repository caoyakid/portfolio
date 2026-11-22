'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Globe2 } from 'lucide-react'

export function SubpageBackPill() {
  const pathname = usePathname()
  if (pathname === '/') return null

  return (
    <Link href="/" className="subpage-back-pill" aria-label="返回 3D 世界地圖">
      <Globe2 size={15} />
      <span>返回世界地圖</span>
    </Link>
  )
}
