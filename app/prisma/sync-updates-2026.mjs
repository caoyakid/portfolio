import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const NEW_MEDIA_ITEMS = [
  // New 2026 movies
  { type: 'movie', year: 2026, title: '飢餓遊戲：黎明收割', creator: null },
  { type: 'movie', year: 2026, title: '同事以上戀人未滿', creator: null },
  { type: 'movie', year: 2026, title: '一夜限定 (One Night Only)', creator: null },
  { type: 'movie', year: 2026, title: '綿羊偵探團 (The Sheep Detectives)', creator: null },
  { type: 'movie', year: 2026, title: '曼達洛人與古古 (The Mandalorian & Grogu)', creator: null },
  { type: 'movie', year: 2026, title: '玩命再劫 (Baby Driver)', creator: null },
  { type: 'movie', year: 2026, title: '紳士追殺令 (The Gentlemen)', creator: null },
  { type: 'movie', year: 2026, title: '沙丘3', creator: null },

  // New 2026 series
  { type: 'series', year: 2026, title: '亞森羅蘋S4', creator: null },
  { type: 'series', year: 2026, title: '黃泉使者', creator: '動漫' },
  { type: 'series', year: 2026, title: '青之蘆葦', creator: '動漫' },

  // Synced from existing "動漫" post (counted under series)
  { type: 'series', year: 2025, title: '我獨自升級', creator: '動漫' },
  { type: 'series', year: 2025, title: '擁有超常技能的異世界流浪美食家S2', creator: '動漫' },

  { type: 'series', year: 2024, title: '肌肉魔法使season2', creator: '動漫' },
  { type: 'series', year: 2024, title: '葬送的芙莉蓮', creator: '動漫' },
  { type: 'series', year: 2024, title: '怪獸8號', creator: '動漫' },
  { type: 'series', year: 2024, title: '我獨自升級', creator: '動漫' },
  { type: 'series', year: 2024, title: '和山田談場Lv999的戀愛', creator: '動漫' },
  { type: 'series', year: 2024, title: '地獄樂', creator: '動漫' },
  { type: 'series', year: 2024, title: '無職轉生', creator: '動漫' },
  { type: 'series', year: 2024, title: '擅長逃跑的殿下', creator: '動漫' },

  { type: 'series', year: 2023, title: '夫婦以上 戀人未滿', creator: '動漫' },
  { type: 'series', year: 2023, title: '擁有超常技能的異世界流浪美食家', creator: '動漫' },
  { type: 'series', year: 2023, title: '肌肉魔法使 S1', creator: '動漫' },
  { type: 'series', year: 2023, title: '殭屍100 S1', creator: '動漫' },
  { type: 'series', year: 2023, title: '鏈鋸人', creator: '動漫' },
]

const NEW_TRIPS = [
  {
    country: { countryCode: 'KR', name: '韓國', nameEn: 'South Korea', lat: 35.9078, lng: 127.7669, color: '#9AB7D3' },
    city: '釜山、首爾',
    cityEn: 'Busan & Seoul',
    year: 2026,
    startDate: '2026-06-13',
    endDate: '2026-06-21',
  },
  {
    country: { countryCode: 'JP', name: '日本', nameEn: 'Japan', lat: 36.2048, lng: 138.2529, color: '#E8A598' },
    city: '大阪、京都',
    cityEn: 'Osaka & Kyoto',
    year: 2026,
    startDate: '2026-09-30',
    endDate: '2026-10-04',
  },
  {
    country: { countryCode: 'NZ', name: '紐西蘭', nameEn: 'New Zealand', lat: -40.9006, lng: 174.886, color: '#9EC5AB' },
    city: '南島',
    cityEn: 'South Island',
    year: 2026,
    startDate: '2026-12-02',
    endDate: '2026-12-15',
  },
]

async function main() {
  // 1. Batch insert new media items (movies, series, anime)
  const existingMedia = await prisma.mediaLog.findMany({
    select: { type: true, year: true, title: true },
  })
  const mediaKeys = new Set(existingMedia.map((m) => `${m.type}|${m.year}|${m.title}`))

  const mediaToInsert = []
  let idx = 0
  for (const item of NEW_MEDIA_ITEMS) {
    const key = `${item.type}|${item.year}|${item.title}`
    if (mediaKeys.has(key)) continue
    mediaKeys.add(key)
    idx++
    // Place newly added 2026 items at the top of 2026, and anime after drama in 2023-2025
    const baseTime =
      item.year === 2026
        ? Date.UTC(2026, 11, 31, 18, 0, 0) - idx * 1000
        : Date.UTC(item.year, 11, 31, 11, 0, 0) - idx * 1000
    mediaToInsert.push({
      type: item.type,
      year: item.year,
      title: item.title,
      creator: item.creator,
      createdAt: new Date(baseTime),
    })
  }

  if (mediaToInsert.length > 0) {
    await prisma.mediaLog.createMany({ data: mediaToInsert })
  }
  console.log(`Media inserted: ${mediaToInsert.length}`)

  // 2. Upsert countries & add 3 new 2026 trips
  let tripsInserted = 0
  for (const t of NEW_TRIPS) {
    await prisma.visitedCountry.upsert({
      where: { countryCode: t.country.countryCode },
      update: {},
      create: {
        countryCode: t.country.countryCode,
        name: t.country.name,
        nameEn: t.country.nameEn,
        lat: t.country.lat,
        lng: t.country.lng,
        color: t.country.color,
      },
    })

    const startDate = new Date(`${t.startDate}T00:00:00.000Z`)
    const endDate = new Date(`${t.endDate}T00:00:00.000Z`)
    const existingTrip = await prisma.travelTrip.findFirst({
      where: {
        countryCode: t.country.countryCode,
        year: t.year,
        startDate,
      },
    })
    if (!existingTrip) {
      await prisma.travelTrip.create({
        data: {
          countryCode: t.country.countryCode,
          city: t.city,
          cityEn: t.cityEn,
          year: t.year,
          startDate,
          endDate,
        },
      })
      tripsInserted++
    }
  }
  console.log(`New 2026 trips inserted: ${tripsInserted}`)

  // 3. Link existing post "四個白痴的旅行Part2: 黃刀鎮篇" -> CA 2026 Yellowknife trip
  const caTrip = await prisma.travelTrip.findFirst({
    where: { countryCode: 'CA', year: 2026 },
  })
  const yellowknifePost = await prisma.post.findUnique({
    where: { slug: 'travel-4idiots-yellowknife' },
  })
  if (yellowknifePost && caTrip) {
    await prisma.post.update({
      where: { id: yellowknifePost.id },
      data: {
        countryCode: 'CA',
        tripId: caTrip.id,
        year: 2026,
      },
    })
    console.log('Linked post travel-4idiots-yellowknife -> CA trip', caTrip.id)
  }

  // 4. Create experiences & link existing posts "第一座百岳：北大武" (2024) & "升職等" (2025)
  const experienceLinks = [
    {
      slug: 'mountain',
      title: '第一座百岳：北大武',
      year: 2024,
      startDate: new Date('2024-03-09T00:00:00.000Z'),
      description: '和小時候的朋友們一起挑戰人生第一座百岳，三天兩夜遠離手機的 deep talk。',
    },
    {
      slug: 'promotion',
      title: '升職等',
      year: 2025,
      startDate: new Date('2025-06-30T00:00:00.000Z'),
      description: '在聯發科 DevOps & Automation 耕耘三年多迎來的階段性里程碑。',
    },
  ]

  for (const exp of experienceLinks) {
    const post = await prisma.post.findUnique({ where: { slug: exp.slug } })
    if (!post) continue

    let project = await prisma.project.findFirst({
      where: { title: exp.title, year: exp.year },
    })
    if (!project) {
      project = await prisma.project.create({
        data: {
          title: exp.title,
          description: exp.description,
          kind: 'experience',
          scale: 'mini',
          status: 'done',
          year: exp.year,
          startDate: exp.startDate,
        },
      })
    }

    await prisma.post.update({
      where: { id: post.id },
      data: {
        projectId: project.id,
        year: exp.year,
      },
    })
    console.log(`Linked post ${exp.slug} -> experience ${project.title} (${project.year})`)
  }

  // Print summary
  const [countryCount, tripCount, mediaCounts, projectCount] = await Promise.all([
    prisma.visitedCountry.count(),
    prisma.travelTrip.count(),
    prisma.mediaLog.groupBy({ by: ['type'], _count: { _all: true } }),
    prisma.project.count(),
  ])
  console.log('Summary:', { countryCount, tripCount, projectCount, mediaCounts })
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
