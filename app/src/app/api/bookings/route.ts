import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Resend } from 'resend'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY)
}
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'your-email@example.com'

// POST /api/bookings — visitor submits booking
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, email, reason, timeSlotId, rating, review } = body

  if (!name || !email || !reason || !timeSlotId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Verify the slot exists and is available
  const slot = await prisma.timeSlot.findUnique({
    where: { id: timeSlotId },
    include: { bookings: true },
  })

  if (!slot || slot.status !== 'available') {
    return NextResponse.json({ error: 'Time slot not available' }, { status: 400 })
  }

  // Create booking
  const booking = await prisma.booking.create({
    data: {
      name,
      email,
      reason,
      rating,
      review,
      timeSlotId,
      status: 'pending',
    },
    include: { timeSlot: true },
  })

  try {
    const resend = getResend()
    // 1. 寄給使用者的確認收件通知
    await resend.emails.send({
      // 注意：若是 Resend 免費方案且未驗證網域，from 只能用 onboarding@resend.dev，且 to 只能填自己。
      // 建議到 Resend 驗證你的網域 (如 noreply@murmur-eeoo.studio)
      from: 'murmur-eeoo.studio <onboarding@resend.dev>',
      to: [email],
      subject: '【murmur-eeoo.studio】預訂申請已收到 / Booking Request Received',
      html: `
        <p>Hi ${name},</p>
        <p>已經收到你的預訂申請，原因：<br/><i>${reason}</i></p>
        <p>我會盡快與你聯繫討論詳細的時間與地點。討論完畢後，你會再收到一封正式的確認信。</p>
      `
    })

    // 2. 寄給你的後台通知信
    await resend.emails.send({
      from: 'murmur-eeoo.studio <onboarding@resend.dev>',
      to: [ADMIN_EMAIL],
      subject: `[新預訂申請] 來自 ${name}`,
      html: `<p><strong>姓名:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>原因:</strong> ${reason}</p>`
    })
  } catch (error) {
    console.error('Failed to send email:', error)
    // 即使寄信失敗，我們依然回傳 201 讓預訂流程順利走完
  }

  return NextResponse.json(booking, { status: 201 })
}

// GET /api/bookings — admin only
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')

  const bookings = await prisma.booking.findMany({
    where: status ? { status } : undefined,
    include: { timeSlot: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(bookings)
}
