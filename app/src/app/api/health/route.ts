import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET /api/health — lightweight keep-alive endpoint for Vercel Cron to prevent Supabase free-tier auto-pause
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json({ ok: true, timestamp: new Date().toISOString() })
  } catch (error) {
    console.error('Health check failed:', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
