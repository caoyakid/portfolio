import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { COUNTRY_BY_CODE } from '@/lib/countries'

function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  const suffix = Math.random().toString(36).slice(2, 7)
  return base ? `${base}-${suffix}` : `post-${Date.now().toString(36)}`
}

// GET /api/posts — list posts (admin sees all, visitors see only public)
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const isAdmin = (session?.user as any)?.isAdmin === true

  const { searchParams } = new URL(req.url)
  const categorySlug = searchParams.get('category')
  const tag = searchParams.get('tag')
  const type = searchParams.get('type')
  const countryCode = searchParams.get('countryCode')?.toUpperCase()
  const tripId = searchParams.get('tripId')
  const projectId = searchParams.get('projectId')
  const mediaLogId = searchParams.get('mediaLogId')
  const year = searchParams.get('year')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '50')

  const where: any = {}

  if (!isAdmin) {
    where.status = 'public'
  }

  if (categorySlug) {
    where.category = { slug: categorySlug }
  }

  if (tag) {
    where.tags = { has: tag }
  }

  if (type) {
    where.type = type
  }

  if (countryCode) {
    where.countryCode = countryCode
  }

  if (tripId) {
    where.tripId = tripId
  }

  if (projectId) {
    where.projectId = projectId
  }

  if (mediaLogId) {
    where.mediaLogId = mediaLogId
  }

  if (year) {
    where.year = parseInt(year)
  }

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      include: {
        category: true,
        country: { select: { countryCode: true, name: true, nameEn: true, color: true } },
        trip: { select: { id: true, city: true, year: true, countryCode: true } },
        project: { select: { id: true, title: true, kind: true, year: true } },
        mediaLog: { select: { id: true, title: true, type: true, year: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.post.count({ where }),
  ])

  return NextResponse.json({ posts, total, page, limit })
}

// POST /api/posts — create post (admin only)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const {
    title,
    titleEn,
    slug,
    body: postBody,
    coverImageUrl,
    status,
    categoryId,
    tags,
    type,
    projectId,
    countryCode,
    tripId,
    mediaLogId,
    year,
    createdAt,
  } = body

  if (!title?.trim()) {
    return NextResponse.json({ error: '請輸入文章標題' }, { status: 400 })
  }

  let resolvedCountryCode: string | null = countryCode ? String(countryCode).toUpperCase() : null

  // If tripId is provided without countryCode, inherit countryCode from the trip
  if (tripId && !resolvedCountryCode) {
    const trip = await prisma.travelTrip.findUnique({ where: { id: tripId }, select: { countryCode: true } })
    if (trip) resolvedCountryCode = trip.countryCode
  }

  // Ensure the linked country exists in VisitedCountry so it gets marked on the 3D globe
  if (resolvedCountryCode) {
    const catalog = COUNTRY_BY_CODE[resolvedCountryCode]
    await prisma.visitedCountry.upsert({
      where: { countryCode: resolvedCountryCode },
      update: {},
      create: {
        countryCode: resolvedCountryCode,
        name: catalog?.name || resolvedCountryCode,
        nameEn: catalog?.nameEn || resolvedCountryCode,
        color: catalog?.color || '#E8A598',
        lat: catalog?.lat ?? null,
        lng: catalog?.lng ?? null,
      },
    })
  }

  const finalSlug = slug?.trim() || generateSlug(title)
  const resolvedYear = year
    ? parseInt(String(year))
    : createdAt
      ? new Date(createdAt).getFullYear()
      : new Date().getFullYear()

  try {
    const post = await prisma.post.create({
      data: {
        title: title.trim(),
        titleEn: titleEn || null,
        slug: finalSlug,
        body: postBody || '',
        coverImageUrl: coverImageUrl || null,
        status: status || 'public',
        type: type || 'post',
        categoryId: categoryId || null,
        projectId: projectId || null,
        countryCode: resolvedCountryCode,
        tripId: tripId || null,
        mediaLogId: mediaLogId || null,
        year: resolvedYear,
        tags: tags || [],
        ...(createdAt ? { createdAt: new Date(createdAt) } : {}),
      },
      include: {
        category: true,
        country: { select: { countryCode: true, name: true, nameEn: true, color: true } },
        trip: { select: { id: true, city: true, year: true, countryCode: true } },
        project: { select: { id: true, title: true, kind: true, year: true } },
        mediaLog: { select: { id: true, title: true, type: true, year: true } },
      },
    })
    return NextResponse.json(post, { status: 201 })
  } catch (error: any) {
    console.error('Create post error:', error)
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Slug (網址代稱) 已經存在，請換一個' }, { status: 400 })
    }
    return NextResponse.json({ error: '儲存失敗，請檢查資料格式' }, { status: 500 })
  }
}
