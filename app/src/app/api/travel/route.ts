import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { COUNTRY_BY_CODE } from '@/lib/countries'

// GET /api/travel — list all visited countries with trips & linked posts
export async function GET() {
  const session = await getServerSession(authOptions)
  const isAdmin = (session?.user as any)?.isAdmin === true

  const countries = await prisma.visitedCountry.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    include: {
      trips: {
        orderBy: [{ year: 'desc' }, { startDate: 'desc' }, { createdAt: 'desc' }],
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
              year: true,
              createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
          },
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
          year: true,
          tripId: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  const sanitized = countries.map((c) => {
    const catalog = COUNTRY_BY_CODE[c.countryCode]
    return {
      ...c,
      lat: c.lat ?? catalog?.lat ?? 0,
      lng: c.lng ?? catalog?.lng ?? 0,
      trips: c.trips.map((t) => ({
        ...t,
        privateNote: isAdmin ? t.privateNote : undefined,
      })),
    }
  })

  return NextResponse.json(sanitized)
}

// POST /api/travel — add or upsert visited country (admin only)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const code = String(body.countryCode || '').toUpperCase()
  const catalog = COUNTRY_BY_CODE[code]

  const country = await prisma.visitedCountry.upsert({
    where: { countryCode: code },
    update: {
      ...(body.name && { name: body.name }),
      ...(body.nameEn && { nameEn: body.nameEn }),
      ...(body.color && { color: body.color }),
      ...(body.lat !== undefined && { lat: body.lat }),
      ...(body.lng !== undefined && { lng: body.lng }),
      ...(body.cities !== undefined && { cities: body.cities }),
      ...(body.sortOrder !== undefined && { sortOrder: body.sortOrder }),
    },
    create: {
      countryCode: code,
      name: body.name || catalog?.name || code,
      nameEn: body.nameEn || catalog?.nameEn || code,
      color: body.color || catalog?.color || '#E8A598',
      lat: body.lat ?? catalog?.lat ?? null,
      lng: body.lng ?? catalog?.lng ?? null,
      cities: body.cities || [],
      sortOrder: body.sortOrder || 0,
    },
  })

  return NextResponse.json(country, { status: 201 })
}
