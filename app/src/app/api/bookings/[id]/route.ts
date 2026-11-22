import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Resend } from 'resend'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY)
}
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'your-email@example.com'

// PATCH /api/bookings/[id] — admin updates booking status
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!(session?.user as any)?.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await req.json()
  const { status, meetingDetails } = body

  try {
    // 1. 更新 Booking 狀態
    const booking = await prisma.booking.update({
      where: { id },
      data: { 
        status, // 例如：'confirmed' 
        ...(meetingDetails && { meetingDetails }) // 如果有更新約定細節
      }, 
      include: { timeSlot: true },
    })

    // 2. 如果狀態為確認，則把該 TimeSlot 設為 unavailable (Occupied) 並寄發確認信
    if (status === 'confirmed') {
      await prisma.timeSlot.update({
        where: { id: booking.timeSlotId },
        data: { status: 'unavailable' },
      })

      const dateStr = new Date(booking.timeSlot.date).toLocaleDateString('zh-TW', {
        year: 'numeric', month: 'long', day: 'numeric'
      })
      const timeStr = `${booking.timeSlot.startTime} - ${booking.timeSlot.endTime}`
      
      // 同時寄給使用者並 CC 給你
      await getResend().emails.send({
        from: 'murmur-eeoo.studio <onboarding@resend.dev>', // 請替換成你驗證過的網域
        to: [booking.email],
        cc: [ADMIN_EMAIL],
        subject: `【murmur-eeoo.studio】攝影預訂已確認 - ${dateStr}`,
        html: `
          <h2>攝影預訂確認 / Booking Confirmed</h2>
          <p>Hi ${booking.name},</p>
          <p>我們的攝影預訂已經確認！以下是詳細資訊：</p>
          <ul>
            <li><strong>日期:</strong> ${dateStr}</li>
            <li><strong>時間:</strong> ${timeStr}</li>
            <li><strong>地點與細節:</strong> ${meetingDetails || booking.meetingDetails || '依雙方私訊討論為主'}</li>
          </ul>
          <br/>
          <p><strong>⚠️ 取消政策 / Cancellation Policy:</strong></p>
          <p style="color: #d9534f;">若需取消或更改時間，請務必提早於 <strong>7 日前</strong> 告知，感謝你的配合。</p>
          <br/>
          <p>期待與你的拍攝！</p>
        `
      })
    }

    return NextResponse.json(booking)
  } catch (error: any) {
    console.error('Update booking error:', error)
    return NextResponse.json({ error: error.message || 'Failed to update booking' }, { status: 500 })
  }
}