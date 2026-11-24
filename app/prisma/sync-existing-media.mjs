import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, '')).trim()
}

function extractListItems(html) {
  const items = []
  const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi
  let match
  while ((match = liRegex.exec(html)) !== null) {
    const text = stripTags(match[1])
    if (text) items.push(text)
  }
  return items
}

function parseBookPost(html) {
  // Format: <p>2025<br></p><p>2024<br>Die with zero</p><p>2023<br>我炒的是人生，不是股票-mgk</p>
  const results = []
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi
  let match
  let currentYear = new Date().getFullYear()

  while ((match = pRegex.exec(html)) !== null) {
    const lines = match[1]
      .split(/<br\s*\/?>/i)
      .map((line) => stripTags(line))
      .filter(Boolean)

    for (const line of lines) {
      if (/^\d{4}$/.test(line)) {
        currentYear = parseInt(line, 10)
        continue
      }
      // Split optional "title-author" suffix if present
      const authorSplit = line.match(/^(.+?)\s*[-－—]\s*([^-－—]+)$/)
      if (authorSplit) {
        results.push({
          type: 'book',
          year: currentYear,
          title: authorSplit[1].trim(),
          creator: authorSplit[2].trim(),
        })
      } else {
        results.push({
          type: 'book',
          year: currentYear,
          title: line,
          creator: null,
        })
      }
    }
  }
  return results
}

async function main() {
  const posts = await prisma.post.findMany({
    where: {
      slug: {
        in: [
          'book',
          '2026-movie',
          '2025-movie',
          '2024-movie',
          '2023-movie',
          '2026-series',
          '2025-series',
          '2024-series',
          '2023-series',
        ],
      },
    },
    orderBy: { slug: 'desc' },
  })

  const entries = []

  for (const post of posts) {
    if (post.slug === 'book') {
      entries.push(...parseBookPost(post.body))
      continue
    }

    const slugMatch = post.slug.match(/^(\d{4})-(movie|series)$/)
    if (!slugMatch) continue

    const year = parseInt(slugMatch[1], 10)
    const type = slugMatch[2]
    const titles = extractListItems(post.body)

    for (const title of titles) {
      entries.push({
        type,
        year,
        title,
        creator: null,
      })
    }
  }

  const existingRows = await prisma.mediaLog.findMany({
    select: { type: true, year: true, title: true },
  })
  const existingKeys = new Set(existingRows.map((r) => `${r.type}|${r.year}|${r.title}`))

  // Keep per-year ordering identical to the original post list
  const perYearCounter = new Map()
  const toInsert = []
  let skipped = 0

  for (const item of entries) {
    const yearKey = `${item.type}:${item.year}`
    const idx = perYearCounter.get(yearKey) || 0
    perYearCounter.set(yearKey, idx + 1)

    const dedupeKey = `${item.type}|${item.year}|${item.title}`
    if (existingKeys.has(dedupeKey)) {
      skipped++
      continue
    }
    existingKeys.add(dedupeKey)

    const orderedCreatedAt = new Date(Date.UTC(item.year, 11, 31, 12, 0, 0) - idx * 1000)

    toInsert.push({
      type: item.type,
      title: item.title,
      creator: item.creator,
      year: item.year,
      createdAt: orderedCreatedAt,
    })
  }

  if (toInsert.length > 0) {
    await prisma.mediaLog.createMany({ data: toInsert })
  }
  const inserted = toInsert.length

  const counts = await prisma.mediaLog.groupBy({
    by: ['type'],
    _count: { _all: true },
  })

  console.log(`Synced existing media posts -> inserted: ${inserted}, skipped: ${skipped}`)
  console.log('Current MediaLog counts:', counts)
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
