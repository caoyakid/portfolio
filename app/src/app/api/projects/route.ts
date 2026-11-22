import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/projects — list projects & experiences (public)
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const isAdmin = (session?.user as any)?.isAdmin === true

  const { searchParams } = new URL(req.url)
  const year = searchParams.get('year')
  const status = searchParams.get('status')
  const kind = searchParams.get('kind')

  const where: any = {}
  if (year) where.year = parseInt(year)
  if (status) where.status = status
  if (kind) where.kind = kind

  const projects = await prisma.project.findMany({
    where,
    include: {
      category: true,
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
    orderBy: [{ year: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
  })

  return NextResponse.json(projects)
}

// POST /api/projects — create project or experience (admin only)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const {
    title,
    titleEn,
    description,
    content,
    kind,
    scale,
    status,
    year,
    startDate,
    endDate,
    coverUrl,
    categoryId,
    sortOrder,
  } = body

  if (!title?.trim()) {
    return NextResponse.json({ error: '請輸入標題' }, { status: 400 })
  }

  const project = await prisma.project.create({
    data: {
      title: title.trim(),
      titleEn: titleEn || null,
      description: description || null,
      content: content || null,
      kind: kind === 'experience' ? 'experience' : 'project',
      scale: content?.trim() ? 'full' : scale || 'mini',
      status: status || 'done',
      year: year ? parseInt(String(year)) : new Date().getFullYear(),
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      coverUrl: coverUrl || null,
      categoryId: categoryId || null,
      sortOrder: sortOrder || 0,
    },
    include: { category: true, posts: true },
  })

  return NextResponse.json(project, { status: 201 })
}
