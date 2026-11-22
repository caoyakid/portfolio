import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/media-logs?type=book|movie|series
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const isAdmin = (session?.user as any)?.isAdmin === true

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')
  const year = searchParams.get('year')

  const where: any = {}
  if (type) where.type = type
  if (year) where.year = parseInt(year)

  const logs = await prisma.mediaLog.findMany({
    where,
    orderBy: [{ year: 'desc' }, { consumedAt: 'desc' }, { createdAt: 'desc' }],
    include: {
      posts: {
        where: isAdmin ? {} : { status: 'public' },
        select: {
          id: true,
          title: true,
          titleEn: true,
          slug: true,
          coverImageUrl: true,
          status: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  return NextResponse.json(logs)
}

// POST /api/media-logs — create book/movie/series log (admin only)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  if (!body.title?.trim() || !['book', 'movie', 'series'].includes(body.type)) {
    return NextResponse.json({ error: '請提供有效的類別與名稱' }, { status: 400 })
  }

  const consumedAt = body.consumedAt ? new Date(`${body.consumedAt}T00:00:00.000Z`) : null
  const year = body.year
    ? parseInt(String(body.year))
    : consumedAt
      ? consumedAt.getUTCFullYear()
      : new Date().getFullYear()

  const log = await prisma.mediaLog.create({
    data: {
      type: body.type,
      title: body.title.trim(),
      creator: body.creator?.trim() || null,
      year,
      consumedAt,
      rating: body.rating ? parseInt(String(body.rating)) : null,
      coverUrl: body.coverUrl || null,
      note: body.note || null,
    },
    include: { posts: true },
  })

  return NextResponse.json(log, { status: 201 })
}
