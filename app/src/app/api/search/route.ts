import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/search?q=keyword — searches countries, trips, posts, projects/experiences, books/movies/series
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const isAdmin = (session?.user as any)?.isAdmin === true

  const { searchParams } = new URL(req.url)
  const query = searchParams.get('q')?.trim()

  if (!query) {
    return NextResponse.json({
      query: '',
      results: [],
      groups: { countries: [], trips: [], posts: [], projects: [], mediaLogs: [] },
    })
  }

  const keywords = query.split(/\s+/).filter(Boolean)

  const [countries, trips, posts, projects, mediaLogs] = await Promise.all([
    prisma.visitedCountry.findMany({
      where: {
        AND: keywords.map((kw) => ({
          OR: [
            { name: { contains: kw, mode: 'insensitive' } },
            { nameEn: { contains: kw, mode: 'insensitive' } },
            { countryCode: { contains: kw, mode: 'insensitive' } },
          ],
        })),
      },
      take: 10,
      orderBy: { name: 'asc' },
    }),

    prisma.travelTrip.findMany({
      where: {
        AND: keywords.map((kw) => ({
          OR: [
            { city: { contains: kw, mode: 'insensitive' } },
            { cityEn: { contains: kw, mode: 'insensitive' } },
            { summary: { contains: kw, mode: 'insensitive' } },
            { country: { name: { contains: kw, mode: 'insensitive' } } },
            { country: { nameEn: { contains: kw, mode: 'insensitive' } } },
            ...(Number.isInteger(Number(kw)) ? [{ year: Number(kw) }] : []),
          ],
        })),
      },
      include: {
        country: { select: { countryCode: true, name: true, nameEn: true, color: true } },
      },
      take: 12,
      orderBy: [{ year: 'desc' }, { startDate: 'desc' }],
    }),

    prisma.post.findMany({
      where: {
        ...(isAdmin ? {} : { status: 'public' }),
        AND: keywords.map((kw) => ({
          OR: [
            { title: { contains: kw, mode: 'insensitive' } },
            { titleEn: { contains: kw, mode: 'insensitive' } },
            { body: { contains: kw, mode: 'insensitive' } },
            { tags: { has: kw } },
          ],
        })),
      },
      select: {
        id: true,
        title: true,
        titleEn: true,
        slug: true,
        coverImageUrl: true,
        status: true,
        year: true,
        countryCode: true,
        createdAt: true,
        category: { select: { name: true, nameEn: true, slug: true } },
      },
      take: 15,
      orderBy: { createdAt: 'desc' },
    }),

    prisma.project.findMany({
      where: {
        AND: keywords.map((kw) => ({
          OR: [
            { title: { contains: kw, mode: 'insensitive' } },
            { titleEn: { contains: kw, mode: 'insensitive' } },
            { description: { contains: kw, mode: 'insensitive' } },
            { content: { contains: kw, mode: 'insensitive' } },
            ...(Number.isInteger(Number(kw)) ? [{ year: Number(kw) }] : []),
          ],
        })),
      },
      take: 12,
      orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
    }),

    prisma.mediaLog.findMany({
      where: {
        AND: keywords.map((kw) => ({
          OR: [
            { title: { contains: kw, mode: 'insensitive' } },
            { creator: { contains: kw, mode: 'insensitive' } },
            { note: { contains: kw, mode: 'insensitive' } },
            ...(Number.isInteger(Number(kw)) ? [{ year: Number(kw) }] : []),
          ],
        })),
      },
      take: 12,
      orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
    }),
  ])

  const sanitizedTrips = trips.map((t) => ({
    ...t,
    privateNote: isAdmin ? t.privateNote : undefined,
  }))

  return NextResponse.json({
    query,
    results: posts, // backward-compatible
    groups: {
      countries,
      trips: sanitizedTrips,
      posts,
      projects,
      mediaLogs,
    },
  })
}
