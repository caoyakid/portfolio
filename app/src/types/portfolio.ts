export interface LinkedPostSummary {
  id: string
  title: string
  titleEn?: string | null
  slug: string
  coverImageUrl?: string | null
  status: string
  year?: number | null
  tripId?: string | null
  countryCode?: string | null
  createdAt: string
}

export interface TravelTripItem {
  id: string
  countryCode: string
  city?: string | null
  cityEn?: string | null
  year: number
  startDate?: string | null
  endDate?: string | null
  summary?: string | null
  privateNote?: string | null
  coverUrl?: string | null
  country?: {
    countryCode: string
    name: string
    nameEn: string
    color: string
    lat?: number | null
    lng?: number | null
  }
  posts?: LinkedPostSummary[]
}

export interface VisitedCountryItem {
  id: string
  countryCode: string
  name: string
  nameEn: string
  color: string
  lat: number
  lng: number
  sortOrder: number
  trips: TravelTripItem[]
  posts: LinkedPostSummary[]
}

export interface ProjectItem {
  id: string
  title: string
  titleEn?: string | null
  description?: string | null
  content?: string | null
  kind: 'project' | 'experience' | string
  scale: 'mini' | 'full' | string
  status: string
  year: number
  startDate?: string | null
  endDate?: string | null
  coverUrl?: string | null
  categoryId?: string | null
  posts?: LinkedPostSummary[]
  createdAt: string
}

export interface MediaLogItem {
  id: string
  type: 'book' | 'movie' | 'series'
  title: string
  creator?: string | null
  year: number
  consumedAt?: string | null
  rating?: number | null
  coverUrl?: string | null
  note?: string | null
  posts?: LinkedPostSummary[]
  createdAt: string
}

export interface PostItem {
  id: string
  title: string
  titleEn?: string | null
  slug: string
  body: string
  coverImageUrl?: string | null
  status: string
  type: string
  tags: string[]
  year?: number | null
  countryCode?: string | null
  tripId?: string | null
  projectId?: string | null
  mediaLogId?: string | null
  category?: { id: string; name: string; nameEn: string; slug: string } | null
  country?: { countryCode: string; name: string; nameEn: string; color: string } | null
  trip?: { id: string; city?: string | null; year: number; countryCode: string } | null
  project?: { id: string; title: string; kind: string; year: number } | null
  mediaLog?: { id: string; title: string; type: string; year: number } | null
  createdAt: string
  updatedAt: string
}

export interface YearGoalItem {
  id: string
  year: number
  content: string
  contentEn?: string | null
}

export interface SearchGroups {
  countries: Array<{ id: string; countryCode: string; name: string; nameEn: string; color: string }>
  trips: TravelTripItem[]
  posts: LinkedPostSummary[]
  projects: ProjectItem[]
  mediaLogs: MediaLogItem[]
}

export type CreatorMode = 'trip' | 'experience' | 'project' | 'post' | 'book' | 'movie' | 'series'

export interface CreatorPrefill {
  countryCode?: string
  tripId?: string
  projectId?: string
  mediaLogId?: string
  year?: number
  label?: string
}
