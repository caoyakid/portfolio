import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { COUNTRY_BY_CODE } from '@/lib/countries'

// GET /api/posts/[slug]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await getServerSession(authOptions)
  const isAdmin = (session?.user as any)?.isAdmin === true
  const { slug } = await params

  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      category: true,
      country: { select: { countryCode: true, name: true, nameEn: true, color: true } },
      trip: { select: { id: true, city: true, year: true, countryCode: true } },
      project: { select: { id: true, title: true, kind: true, year: true } },
      mediaLog: { select: { id: true, title: true, type: true, year: true } },
    },
  })

  if (!post) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  if ((post.status === 'locked' || post.status === 'private') && !isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json(post)
}

// PATCH /api/posts/[slug]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { slug } = await params
  const body = await req.json()

  if (body.createdAt) {
    body.createdAt = new Date(body.createdAt)
  }

  if (body.countryCode) {
    const code = String(body.countryCode).toUpperCase()
    body.countryCode = code
    const catalog = COUNTRY_BY_CODE[code]
    await prisma.visitedCountry.upsert({
      where: { countryCode: code },
      update: {},
      create: {
        countryCode: code,
        name: catalog?.name || code,
        nameEn: catalog?.nameEn || code,
        color: catalog?.color || '#E8A598',
        lat: catalog?.lat ?? null,
        lng: catalog?.lng ?? null,
      },
    })
  } else if (body.countryCode === '') {
    body.countryCode = null
  }

  if (body.tripId === '') body.tripId = null
  if (body.projectId === '') body.projectId = null
  if (body.mediaLogId === '') body.mediaLogId = null
  if (body.categoryId === '') body.categoryId = null

  try {
    const post = await prisma.post.update({
      where: { slug },
      data: body,
      include: {
        category: true,
        country: { select: { countryCode: true, name: true, nameEn: true, color: true } },
        trip: { select: { id: true, city: true, year: true, countryCode: true } },
        project: { select: { id: true, title: true, kind: true, year: true } },
        mediaLog: { select: { id: true, title: true, type: true, year: true } },
      },
    })
    return NextResponse.json(post)
  } catch (error: any) {
    console.error('Update post error:', error)
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Slug (網址代稱) 已經存在，請換一個' }, { status: 400 })
    }
    return NextResponse.json({ error: '更新失敗，請檢查資料格式' }, { status: 500 })
  }
}

// DELETE /api/posts/[slug]
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { slug } = await params

  await prisma.post.delete({ where: { slug } })

  return NextResponse.json({ success: true })
}
