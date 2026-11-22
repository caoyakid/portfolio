import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { COUNTRY_BY_CODE } from '@/lib/countries'

// GET /api/trips — list all travel trips ordered by year desc
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const isAdmin = (session?.user as any)?.isAdmin === true

  const { searchParams } = new URL(req.url)
  const countryCode = searchParams.get('countryCode')?.toUpperCase()
  const year = searchParams.get('year')

  const where: any = {}
  if (countryCode) where.countryCode = countryCode
  if (year) where.year = parseInt(year)

  const trips = await prisma.travelTrip.findMany({
    where,
    orderBy: [{ year: 'desc' }, { startDate: 'desc' }, { createdAt: 'desc' }],
    include: {
      country: {
        select: {
          countryCode: true,
          name: true,
          nameEn: true,
          color: true,
          lat: true,
          lng: true,
        },
      },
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

  const sanitized = trips.map((t) => ({
    ...t,
    privateNote: isAdmin ? t.privateNote : undefined,
  }))

  return NextResponse.json(sanitized)
}

// POST /api/trips — create a travel trip & auto-upsert its VisitedCountry (admin only)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const code = String(body.countryCode || '').toUpperCase().trim()
  if (!code) {
    return NextResponse.json({ error: '請選擇國家' }, { status: 400 })
  }

  const catalog = COUNTRY_BY_CODE[code]

  await prisma.visitedCountry.upsert({
    where: { countryCode: code },
    update: {},
    create: {
      countryCode: code,
      name: body.countryName || catalog?.name || code,
      nameEn: body.countryNameEn || catalog?.nameEn || code,
      color: body.color || catalog?.color || '#E8A598',
      lat: body.lat ?? catalog?.lat ?? null,
      lng: body.lng ?? catalog?.lng ?? null,
    },
  })

  const startDate = body.startDate ? new Date(`${body.startDate}T00:00:00.000Z`) : null
  const endDate = body.endDate ? new Date(`${body.endDate}T00:00:00.000Z`) : null
  const parsedYear =
    body.year ? parseInt(String(body.year)) : startDate ? startDate.getUTCFullYear() : new Date().getFullYear()

  const trip = await prisma.travelTrip.create({
    data: {
      countryCode: code,
      city: body.city || null,
      cityEn: body.cityEn || null,
      year: parsedYear,
      startDate,
      endDate,
      summary: body.summary || null,
      privateNote: body.privateNote || null,
      coverUrl: body.coverUrl || null,
    },
    include: {
      country: true,
      posts: true,
    },
  })

  return NextResponse.json(trip, { status: 201 })
}
