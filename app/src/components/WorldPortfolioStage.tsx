'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import {
  BookOpen,
  Film,
  Tv,
  Feather,
  Camera,
  Calendar,
  LogIn,
  LogOut,
  Settings2,
  Plus,
} from 'lucide-react'
import { Globe3D } from '@/components/globe/Globe3D'
import { AvatarWidget } from '@/components/hud/AvatarWidget'
import { SearchHud } from '@/components/hud/SearchHud'
import { FrostedOverlay } from '@/components/overlay/FrostedOverlay'
import { CountryOverlay } from '@/components/overlay/CountryOverlay'
import { LifeTimelineOverlay } from '@/components/overlay/LifeTimelineOverlay'
import { MediaTimelineOverlay } from '@/components/overlay/MediaTimelineOverlay'
import { ArticleOverlay } from '@/components/overlay/ArticleOverlay'
import { CreatorOverlay } from '@/components/overlay/CreatorOverlay'
import { HeroSlider } from '@/components/HeroSlider'
import { BookingCalendar } from '@/components/BookingCalendar'
import { useI18n, type Locale } from '@/lib/i18n'
import { COUNTRY_BY_CODE } from '@/lib/countries'
import type {
  VisitedCountryItem,
  TravelTripItem,
  ProjectItem,
  MediaLogItem,
  PostItem,
  YearGoalItem,
  CreatorMode,
  CreatorPrefill,
} from '@/types/portfolio'

type ActiveModal =
  | { type: 'none' }
  | { type: 'country'; countryCode: string }
  | { type: 'life' }
  | { type: 'media'; mediaType: 'book' | 'movie' | 'series' }
  | { type: 'articles'; slug: string | null }
  | { type: 'gallery' }
  | { type: 'booking' }
  | {
      type: 'creator'
      mode: CreatorMode
      prefill?: CreatorPrefill | null
      editingTrip?: TravelTripItem | null
      editingProject?: ProjectItem | null
      editingMedia?: MediaLogItem | null
      editingPost?: PostItem | null
    }

export function WorldPortfolioStage() {
  const { data: session } = useSession()
  const isAdmin = (session?.user as any)?.isAdmin === true
  const { locale, setLocale } = useI18n()

  const [countries, setCountries] = useState<VisitedCountryItem[]>([])
  const [trips, setTrips] = useState<TravelTripItem[]>([])
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [mediaLogs, setMediaLogs] = useState<MediaLogItem[]>([])
  const [posts, setPosts] = useState<PostItem[]>([])
  const [yearGoals, setYearGoals] = useState<YearGoalItem[]>([])

  const [modal, setModal] = useState<ActiveModal>({ type: 'none' })
  const [focusTarget, setFocusTarget] = useState<{ lat: number; lng: number; ts: number } | null>(null)
  const [showLegacyDock, setShowLegacyDock] = useState(false)

  const refreshAll = useCallback(async () => {
    try {
      const [travelRes, tripsRes, projRes, mediaRes, postsRes, goalsRes] = await Promise.all([
        fetch('/api/travel'),
        fetch('/api/trips'),
        fetch('/api/projects'),
        fetch('/api/media-logs'),
        fetch('/api/posts?limit=100'),
        fetch('/api/year-goals'),
      ])

      if (travelRes.ok) setCountries(await travelRes.json())
      if (tripsRes.ok) setTrips(await tripsRes.json())
      if (projRes.ok) setProjects(await projRes.json())
      if (mediaRes.ok) setMediaLogs(await mediaRes.json())
      if (postsRes.ok) {
        const data = await postsRes.json()
        setPosts(data.posts || [])
      }
      if (goalsRes.ok) {
        const goals = await goalsRes.json()
        if (Array.isArray(goals)) setYearGoals(goals)
      }
    } catch (err) {
      console.error('Failed to load portfolio data:', err)
    }
  }, [])

  useEffect(() => {
    refreshAll()
  }, [refreshAll])

  const openCountryByCode = useCallback(
    (code: string) => {
      const upper = code.toUpperCase()
      const found = countries.find((c) => c.countryCode === upper)
      const catalog = COUNTRY_BY_CODE[upper]
      const lat = found?.lat ?? catalog?.lat
      const lng = found?.lng ?? catalog?.lng
      if (lat !== undefined && lng !== undefined) {
        setFocusTarget({ lat, lng, ts: Date.now() })
      }
      setModal({ type: 'country', countryCode: upper })
    },
    [countries]
  )

  const activeCountry =
    modal.type === 'country'
      ? countries.find((c) => c.countryCode === modal.countryCode) || null
      : null

  const isAnyModalOpen = modal.type !== 'none'

  return (
    <div className="world-shell">
      {/* Full-viewport interactive 3D World Globe */}
      <Globe3D
        countries={countries}
        selectedCountryCode={modal.type === 'country' ? modal.countryCode : null}
        focusTarget={focusTarget}
        paused={isAnyModalOpen}
        onSelectCountry={(country) => setModal({ type: 'country', countryCode: country.countryCode })}
        onSelectHome={() => setModal({ type: 'life' })}
      />

      {/* Subtle top-center atmospheric title hint */}
      <div className="world-center-hint" aria-hidden="true">
        <span className="world-hint-dot" />
        <span>拖拉旋轉探索 · {countries.length} 個足跡國家</span>
      </div>

      {/* ===== TOP-LEFT HUD: Pure IG icon + minimal expandable tools for preserved legacy features ===== */}
      <div className="hud-corner hud-top-left">
        <a
          href="https://www.instagram.com/baog__cc"
          target="_blank"
          rel="noopener noreferrer"
          className="hud-icon-btn hud-ig-btn"
          aria-label="Instagram"
          title="Instagram"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </a>

        {/* Articles branch button */}
        <button
          type="button"
          className="hud-icon-btn"
          onClick={() => setModal({ type: 'articles', slug: null })}
          aria-label="文章支線"
          title="文章支線"
        >
          <Feather size={18} strokeWidth={1.8} />
        </button>

        {/* Preserved existing features (Gallery & Booking) as unobtrusive icon pills */}
        <button
          type="button"
          className="hud-icon-btn"
          onClick={() => setModal({ type: 'gallery' })}
          aria-label="攝影作品集"
          title="攝影作品集"
        >
          <Camera size={18} strokeWidth={1.8} />
        </button>

        <button
          type="button"
          className="hud-icon-btn"
          onClick={() => setModal({ type: 'booking' })}
          aria-label="預約交流"
          title="預約交流"
        >
          <Calendar size={18} strokeWidth={1.8} />
        </button>

        {/* Compact Settings / Language / Auth toggle */}
        <div className="hud-utility-wrap">
          <button
            type="button"
            className={`hud-icon-btn ${showLegacyDock ? 'is-active' : ''}`}
            onClick={() => setShowLegacyDock((v) => !v)}
            aria-label="更多選項與登入"
            title="語系・登入・更多"
          >
            <Settings2 size={17} strokeWidth={1.8} />
            {isAdmin && <span className="admin-live-dot" />}
          </button>

          {showLegacyDock && (
            <div className="hud-utility-popover">
              <div className="hud-lang-row">
                {(['zh', 'en', 'ja', 'ko'] as Locale[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={`hud-lang-btn ${locale === lang ? 'is-active' : ''}`}
                    onClick={() => setLocale(lang)}
                  >
                    {lang === 'zh' ? '中' : lang === 'en' ? 'EN' : lang === 'ja' ? '日' : '한'}
                  </button>
                ))}
              </div>

              <div className="hud-utility-divider" />

              <div className="hud-utility-links">
                <Link href="/projects/evolution" className="hud-utility-link">
                  專案進化史頁面
                </Link>
                <Link href="/posts" className="hud-utility-link">
                  完整文章頁
                </Link>
                {isAdmin && (
                  <>
                    <button
                      type="button"
                      className="hud-utility-link"
                      onClick={() => {
                        setShowLegacyDock(false)
                        setModal({ type: 'creator', mode: 'trip' })
                      }}
                    >
                      <Plus size={13} /> 快速新增內容
                    </button>
                    <Link href="/admin" className="hud-utility-link">
                      舊版後台總覽
                    </Link>
                  </>
                )}
              </div>

              <div className="hud-utility-divider" />

              {session ? (
                <button
                  type="button"
                  className="hud-utility-link is-muted"
                  onClick={() => signOut()}
                >
                  <LogOut size={13} /> 登出
                </button>
              ) : (
                <Link href="/login" className="hud-utility-link">
                  <LogIn size={13} /> 管理員登入
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ===== TOP-RIGHT HUD: Global Search Bar ===== */}
      <div className="hud-corner hud-top-right">
        <SearchHud
          onSelectCountryCode={openCountryByCode}
          onSelectPost={(slug) => setModal({ type: 'articles', slug })}
          onSelectProject={() => setModal({ type: 'life' })}
          onSelectMedia={(m) => setModal({ type: 'media', mediaType: m.type })}
        />
      </div>

      {/* ===== BOTTOM-LEFT HUD: Book / Movie / Series Icons ===== */}
      <div className="hud-corner hud-bottom-left" aria-label="書影紀錄">
        <button
          type="button"
          className="hud-media-btn"
          onClick={() => setModal({ type: 'media', mediaType: 'book' })}
          aria-label="書單時間軸"
        >
          <span className="hud-media-icon is-book">
            <BookOpen size={19} strokeWidth={1.75} />
          </span>
          <span className="hud-media-label">書</span>
        </button>

        <button
          type="button"
          className="hud-media-btn"
          onClick={() => setModal({ type: 'media', mediaType: 'movie' })}
          aria-label="電影時間軸"
        >
          <span className="hud-media-icon is-movie">
            <Film size={19} strokeWidth={1.75} />
          </span>
          <span className="hud-media-label">電影</span>
        </button>

        <button
          type="button"
          className="hud-media-btn"
          onClick={() => setModal({ type: 'media', mediaType: 'series' })}
          aria-label="影集時間軸"
        >
          <span className="hud-media-icon is-series">
            <Tv size={19} strokeWidth={1.75} />
          </span>
          <span className="hud-media-label">影集</span>
        </button>
      </div>

      {/* ===== BOTTOM-RIGHT HUD: Virtual Avatar ("Me") ===== */}
      <div className="hud-corner hud-bottom-right">
        <AvatarWidget
          countryCount={countries.length}
          onClick={() => setModal({ type: 'life' })}
        />
      </div>

      {/* ==================== BORDERLESS FROSTED OVERLAYS ==================== */}

      {/* 1. Country Detail Overlay */}
      <CountryOverlay
        country={activeCountry}
        isAdmin={isAdmin}
        onClose={() => setModal({ type: 'none' })}
        onOpenPost={(slug) => setModal({ type: 'articles', slug })}
        onAddTripForCountry={(country) =>
          setModal({
            type: 'creator',
            mode: 'trip',
            prefill: { countryCode: country.countryCode, label: country.name },
          })
        }
        onWritePost={(prefill) => setModal({ type: 'creator', mode: 'post', prefill })}
        onEditTrip={(trip) => setModal({ type: 'creator', mode: 'trip', editingTrip: trip })}
        onDeleteTrip={async (tripId) => {
          await fetch(`/api/trips/${tripId}`, { method: 'DELETE' })
          await refreshAll()
        }}
      />

      {/* 2. Life Two-Column Timeline Overlay (Avatar) */}
      <LifeTimelineOverlay
        open={modal.type === 'life'}
        isAdmin={isAdmin}
        trips={trips}
        projects={projects}
        yearGoals={yearGoals}
        onClose={() => setModal({ type: 'none' })}
        onOpenCreator={(prefill) =>
          setModal({ type: 'creator', mode: 'trip', prefill: prefill || null })
        }
        onSelectCountryCode={openCountryByCode}
        onOpenPost={(slug) => setModal({ type: 'articles', slug })}
        onWritePost={(prefill) => setModal({ type: 'creator', mode: 'post', prefill })}
        onEditTrip={(trip) => setModal({ type: 'creator', mode: 'trip', editingTrip: trip })}
        onEditProject={(project) =>
          setModal({
            type: 'creator',
            mode: project.kind === 'experience' ? 'experience' : 'project',
            editingProject: project,
          })
        }
        onDeleteProject={async (id) => {
          await fetch(`/api/projects/${id}`, { method: 'DELETE' })
          await refreshAll()
        }}
      />

      {/* 3. Book / Movie / Series Timeline Overlay */}
      <MediaTimelineOverlay
        mediaType={modal.type === 'media' ? modal.mediaType : null}
        isAdmin={isAdmin}
        items={mediaLogs}
        onClose={() => setModal({ type: 'none' })}
        onAddMedia={(mediaType) => setModal({ type: 'creator', mode: mediaType })}
        onEditMedia={(item) =>
          setModal({ type: 'creator', mode: item.type, editingMedia: item })
        }
        onDeleteMedia={async (id) => {
          await fetch(`/api/media-logs/${id}`, { method: 'DELETE' })
          await refreshAll()
        }}
        onOpenPost={(slug) => setModal({ type: 'articles', slug })}
        onWritePost={(prefill) => setModal({ type: 'creator', mode: 'post', prefill })}
      />

      {/* 4. Articles Branch & Reader Overlay */}
      <ArticleOverlay
        open={modal.type === 'articles'}
        activeSlug={modal.type === 'articles' ? modal.slug : null}
        posts={posts}
        isAdmin={isAdmin}
        onClose={() => setModal({ type: 'none' })}
        onSelectSlug={(slug) => setModal({ type: 'articles', slug })}
        onSelectCountryCode={openCountryByCode}
        onCreatePost={() => setModal({ type: 'creator', mode: 'post' })}
        onEditPost={(post) => setModal({ type: 'creator', mode: 'post', editingPost: post })}
        onDeletePost={async (slug) => {
          await fetch(`/api/posts/${encodeURIComponent(slug)}`, { method: 'DELETE' })
          await refreshAll()
        }}
      />

      {/* 5. Preserved Legacy Feature: Photography Gallery Overlay */}
      <FrostedOverlay
        open={modal.type === 'gallery'}
        onClose={() => setModal({ type: 'none' })}
        title="攝影作品集"
        subtitle="光影與日常的切片"
        maxWidth="full"
      >
        <div className="legacy-embed-frame">
          <HeroSlider />
        </div>
      </FrostedOverlay>

      {/* 6. Preserved Legacy Feature: Booking Calendar Overlay */}
      <FrostedOverlay
        open={modal.type === 'booking'}
        onClose={() => setModal({ type: 'none' })}
        title="預約交流"
        subtitle="挑一個方便的時段，聊聊專案、旅遊或任何想法"
        maxWidth="medium"
      >
        <div className="legacy-booking-frame">
          <BookingCalendar />
        </div>
      </FrostedOverlay>

      {/* 7. Unified Borderless Creator & Editor Overlay */}
      <CreatorOverlay
        open={modal.type === 'creator'}
        initialMode={modal.type === 'creator' ? modal.mode : 'trip'}
        prefill={modal.type === 'creator' ? modal.prefill : null}
        editingTrip={modal.type === 'creator' ? modal.editingTrip : null}
        editingProject={modal.type === 'creator' ? modal.editingProject : null}
        editingMedia={modal.type === 'creator' ? modal.editingMedia : null}
        editingPost={modal.type === 'creator' ? modal.editingPost : null}
        countries={countries}
        trips={trips}
        projects={projects}
        mediaLogs={mediaLogs}
        onClose={() => setModal({ type: 'none' })}
        onSaved={refreshAll}
      />
    </div>
  )
}
