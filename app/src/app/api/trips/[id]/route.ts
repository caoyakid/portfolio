import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// PUT /api/trips/[id] — update trip (admin only)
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

  const trip = await prisma.travelTrip.update({
    where: { id },
    data: {
      ...(body.city !== undefined && { city: body.city || null }),
      ...(body.cityEn !== undefined && { cityEn: body.cityEn || null }),
      ...(body.year !== undefined && { year: parseInt(String(body.year)) }),
      ...(body.startDate !== undefined && {
        startDate: body.startDate ? new Date(`${body.startDate}T00:00:00.000Z`) : null,
      }),
      ...(body.endDate !== undefined && {
        endDate: body.endDate ? new Date(`${body.endDate}T00:00:00.000Z`) : null,
      }),
      ...(body.summary !== undefined && { summary: body.summary || null }),
      ...(body.privateNote !== undefined && { privateNote: body.privateNote || null }),
      ...(body.coverUrl !== undefined && { coverUrl: body.coverUrl || null }),
    },
    include: {
      country: true,
      posts: true,
    },
  })

  return NextResponse.json(trip)
}

// DELETE /api/trips/[id] — delete trip (admin only)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  await prisma.travelTrip.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
