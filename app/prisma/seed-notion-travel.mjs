import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const COUNTRIES = [
  { countryCode: 'CA', name: '加拿大', nameEn: 'Canada', lat: 56.1304, lng: -106.3468, color: '#DF9A8F' },
  { countryCode: 'US', name: '美國', nameEn: 'United States', lat: 37.0902, lng: -95.7129, color: '#9AB7D3' },
  { countryCode: 'DK', name: '丹麥', nameEn: 'Denmark', lat: 56.2639, lng: 9.5018, color: '#DF9A8F' },
  { countryCode: 'NO', name: '挪威', nameEn: 'Norway', lat: 60.4720, lng: 8.4689, color: '#8CC0B8' },
  { countryCode: 'SE', name: '瑞典', nameEn: 'Sweden', lat: 60.1282, lng: 18.6435, color: '#E9C484' },
  { countryCode: 'FR', name: '法國', nameEn: 'France', lat: 46.2276, lng: 2.2137, color: '#C3AED6' },
  { countryCode: 'HK', name: '香港', nameEn: 'Hong Kong', lat: 22.3193, lng: 114.1694, color: '#E9C484' },
  { countryCode: 'JP', name: '日本', nameEn: 'Japan', lat: 36.2048, lng: 138.2529, color: '#E8A598' },
  { countryCode: 'KR', name: '韓國', nameEn: 'South Korea', lat: 35.9078, lng: 127.7669, color: '#9AB7D3' },
  { countryCode: 'FI', name: '芬蘭', nameEn: 'Finland', lat: 61.9241, lng: 25.7482, color: '#9AB7D3' },
  { countryCode: 'CZ', name: '捷克', nameEn: 'Czech Republic', lat: 49.8175, lng: 15.4730, color: '#E9C484' },
  { countryCode: 'AU', name: '澳洲', nameEn: 'Australia', lat: -25.2744, lng: 133.7751, color: '#E9C484' },
  { countryCode: 'TH', name: '泰國', nameEn: 'Thailand', lat: 15.8700, lng: 100.9925, color: '#9EC5AB' },
  { countryCode: 'VN', name: '越南', nameEn: 'Vietnam', lat: 14.0583, lng: 108.2772, color: '#8CC0B8' },
  { countryCode: 'CN', name: '中國', nameEn: 'China', lat: 35.8617, lng: 104.1954, color: '#D8B58A' },
  { countryCode: 'MO', name: '澳門', nameEn: 'Macau', lat: 22.1987, lng: 113.5439, color: '#DF9A8F' },
]

const TRIPS = [
  { countryCode: 'CA', city: '溫哥華 / 黃刀鎮', cityEn: 'Vancouver / Yellowknife', year: 2026, startDate: '2026-02-21', endDate: '2026-03-01', summary: null },
  { countryCode: 'US', city: '洛杉磯', cityEn: 'Los Angeles', year: 2026, startDate: '2026-02-17', endDate: '2026-02-20', summary: null },
  { countryCode: 'US', city: '夏威夷', cityEn: 'Hawaii', year: 2025, startDate: '2025-11-15', endDate: '2025-11-26', summary: null },
  { countryCode: 'DK', city: '哥本哈根', cityEn: 'Copenhagen', year: 2025, startDate: '2025-07-10', endDate: '2025-07-12', summary: null },
  { countryCode: 'NO', city: '挪威', cityEn: 'Norway', year: 2025, startDate: '2025-07-06', endDate: '2025-07-10', summary: null },
  { countryCode: 'SE', city: '瑞典', cityEn: 'Sweden', year: 2025, startDate: '2025-07-04', endDate: '2025-07-06', summary: null },
  { countryCode: 'FR', city: '尼斯 / 馬賽', cityEn: 'Nice / Marseille', year: 2025, startDate: '2025-06-28', endDate: '2025-07-03', summary: null },
  { countryCode: 'HK', city: '香港', cityEn: 'Hong Kong', year: 2025, startDate: '2025-05-01', endDate: '2025-05-04', summary: null },
  { countryCode: 'JP', city: '東京、青森', cityEn: 'Tokyo & Aomori', year: 2025, startDate: '2025-04-15', endDate: '2025-04-20', summary: null },
  { countryCode: 'KR', city: '釜山', cityEn: 'Busan', year: 2025, startDate: '2025-02-27', endDate: '2025-03-03', summary: null },
  { countryCode: 'FI', city: '赫爾辛基', cityEn: 'Helsinki', year: 2024, startDate: '2024-12-20', endDate: '2025-01-01', summary: '跨年北歐與中歐之旅' },
  { countryCode: 'CZ', city: '布拉格', cityEn: 'Prague', year: 2024, startDate: '2024-12-20', endDate: '2025-01-01', summary: '跨年北歐與中歐之旅' },
  { countryCode: 'JP', city: '沖繩', cityEn: 'Okinawa', year: 2024, startDate: '2024-07-18', endDate: '2024-07-21', summary: null },
  { countryCode: 'AU', city: '墨爾本、雪梨', cityEn: 'Melbourne & Sydney', year: 2024, startDate: '2024-04-24', endDate: '2024-05-02', summary: null },
  { countryCode: 'TH', city: '清邁', cityEn: 'Chiang Mai', year: 2024, startDate: '2024-04-11', endDate: '2024-04-14', summary: null },
  { countryCode: 'HK', city: '香港', cityEn: 'Hong Kong', year: 2024, startDate: '2024-02-23', endDate: '2024-02-25', summary: null },
  { countryCode: 'TH', city: '曼谷', cityEn: 'Bangkok', year: 2024, startDate: '2024-02-11', endDate: '2024-02-15', summary: null },
  { countryCode: 'VN', city: '胡志明', cityEn: 'Ho Chi Minh City', year: 2023, startDate: '2023-12-28', endDate: '2024-01-02', summary: null },
  { countryCode: 'JP', city: '東京', cityEn: 'Tokyo', year: 2023, startDate: '2023-06-26', endDate: null, summary: null },
  { countryCode: 'TH', city: '曼谷', cityEn: 'Bangkok', year: 2019, startDate: '2019-05-28', endDate: null, summary: '大學畢業旅行' },
  { countryCode: 'CN', city: '青島', cityEn: 'Qingdao', year: 2018, startDate: '2018-11-23', endDate: null, summary: '海洋大學交流賽' },
  { countryCode: 'JP', city: '東京', cityEn: 'Tokyo', year: 2018, startDate: '2018-06-30', endDate: null, summary: '準備考研前旅行' },
  { countryCode: 'CN', city: '上海', cityEn: 'Shanghai', year: 2017, startDate: '2017-10-17', endDate: null, summary: '海洋大學交流賽' },
  { countryCode: 'JP', city: '石垣島', cityEn: 'Ishigaki Island', year: 2016, startDate: '2016-07-10', endDate: null, summary: '大一升大二 跟媽媽渡輪' },
  { countryCode: 'JP', city: '大阪', cityEn: 'Osaka', year: 2014, startDate: '2014-04-15', endDate: null, summary: '高二教育旅行' },
  { countryCode: 'MO', city: '澳門', cityEn: 'Macau', year: 2011, startDate: null, endDate: null, summary: '國中去找爸爸' },
]

async function main() {
  console.log('Upserting visited countries...')
  for (let i = 0; i < COUNTRIES.length; i++) {
    const c = COUNTRIES[i]
    await prisma.visitedCountry.upsert({
      where: { countryCode: c.countryCode },
      update: {
        name: c.name,
        nameEn: c.nameEn,
        lat: c.lat,
        lng: c.lng,
        color: c.color,
      },
      create: {
        countryCode: c.countryCode,
        name: c.name,
        nameEn: c.nameEn,
        lat: c.lat,
        lng: c.lng,
        color: c.color,
        sortOrder: i,
      },
    })
  }

  console.log('Seeding Notion travel trips (idempotent)...')
  let inserted = 0
  let skipped = 0
  for (const t of TRIPS) {
    const startDate = t.startDate ? new Date(`${t.startDate}T00:00:00.000Z`) : null
    const endDate = t.endDate ? new Date(`${t.endDate}T00:00:00.000Z`) : null
    const existing = await prisma.travelTrip.findFirst({
      where: {
        countryCode: t.countryCode,
        year: t.year,
        city: t.city,
        ...(startDate ? { startDate } : {}),
      },
    })
    if (existing) {
      skipped++
      continue
    }
    await prisma.travelTrip.create({
      data: {
        countryCode: t.countryCode,
        city: t.city,
        cityEn: t.cityEn,
        year: t.year,
        startDate,
        endDate,
        summary: t.summary,
      },
    })
    inserted++
  }

  console.log(`Done! Countries: ${COUNTRIES.length}, Trips inserted: ${inserted}, skipped: ${skipped}`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
