import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// PUT /api/media-logs/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await req.json()

  const log = await prisma.mediaLog.update({
    where: { id },
    data: {
      ...(body.type !== undefined && { type: body.type }),
      ...(body.title !== undefined && { title: body.title }),
      ...(body.creator !== undefined && { creator: body.creator || null }),
      ...(body.year !== undefined && { year: parseInt(String(body.year)) }),
      ...(body.consumedAt !== undefined && {
        consumedAt: body.consumedAt ? new Date(`${body.consumedAt}T00:00:00.000Z`) : null,
      }),
      ...(body.rating !== undefined && { rating: body.rating ? parseInt(String(body.rating)) : null }),
      ...(body.coverUrl !== undefined && { coverUrl: body.coverUrl || null }),
      ...(body.note !== undefined && { note: body.note || null }),
    },
    include: { posts: true },
  })

  return NextResponse.json(log)
}

// DELETE /api/media-logs/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  await prisma.mediaLog.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
