'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, X, Globe2, MapPin, FileText, Sparkles, BookOpen, Film, Tv } from 'lucide-react'
import { getCountryFlag } from '@/lib/countries'
import type { SearchGroups, LinkedPostSummary, ProjectItem, MediaLogItem, TravelTripItem } from '@/types/portfolio'

interface SearchHudProps {
  onSelectCountryCode: (countryCode: string) => void
  onSelectPost: (slug: string) => void
  onSelectProject: (project: ProjectItem) => void
  onSelectMedia: (media: MediaLogItem) => void
}

const EMPTY_GROUPS: SearchGroups = {
  countries: [],
  trips: [],
  posts: [],
  projects: [],
  mediaLogs: [],
}

export function SearchHud({
  onSelectCountryCode,
  onSelectPost,
  onSelectProject,
  onSelectMedia,
}: SearchHudProps) {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [loading, setLoading] = useState(false)
  const [groups, setGroups] = useState<SearchGroups>(EMPTY_GROUPS)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setGroups(EMPTY_GROUPS)
      setLoading(false)
      return
    }

    const controller = new AbortController()
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        })
        if (res.ok) {
          const data = await res.json()
          setGroups(data.groups || EMPTY_GROUPS)
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false)
      }
    }, 220)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  // Close dropdown on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const totalCount =
    groups.countries.length +
    groups.trips.length +
    groups.posts.length +
    groups.projects.length +
    groups.mediaLogs.length

  const showDropdown = focused && query.trim().length > 0

  const handlePick = (fn: () => void) => {
    setFocused(false)
    fn()
  }

  return (
    <div ref={wrapperRef} className={`search-hud ${focused ? 'is-focused' : ''}`}>
      <div className="search-hud-bar">
        <Search size={16} className="search-hud-icon" />
        <input
          ref={inputRef}
          type="search"
          className="search-hud-input"
          placeholder="搜尋國家、文章、專案、書影…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          aria-label="全域搜尋"
        />
        {query && (
          <button
            type="button"
            className="search-hud-clear"
            onClick={() => {
              setQuery('')
              inputRef.current?.focus()
            }}
            aria-label="清除搜尋"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="search-hud-dropdown frosted-scroller" role="region" aria-label="搜尋結果">
          {loading ? (
            <div className="search-hud-empty">搜尋中…</div>
          ) : totalCount === 0 ? (
            <div className="search-hud-empty">找不到「{query}」相關內容</div>
          ) : (
            <div className="search-hud-groups">
              {groups.countries.length > 0 && (
                <div className="search-group">
                  <div className="search-group-label">
                    <Globe2 size={12} /> 國家
                  </div>
                  {groups.countries.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="search-result-row"
                      onClick={() => handlePick(() => onSelectCountryCode(c.countryCode))}
                    >
                      <span>{getCountryFlag(c.countryCode)}</span>
                      <span className="search-result-title">{c.name}</span>
                      <span className="search-result-meta">{c.nameEn}</span>
                    </button>
                  ))}
                </div>
              )}

              {groups.trips.length > 0 && (
                <div className="search-group">
                  <div className="search-group-label">
                    <MapPin size={12} /> 旅遊足跡
                  </div>
                  {groups.trips.map((t: TravelTripItem) => (
                    <button
                      key={t.id}
                      type="button"
                      className="search-result-row"
                      onClick={() => handlePick(() => onSelectCountryCode(t.countryCode))}
                    >
                      <span>{getCountryFlag(t.countryCode)}</span>
                      <span className="search-result-title">
                        {t.country?.name || t.countryCode}
                        {t.city ? ` · ${t.city}` : ''}
                      </span>
                      <span className="search-result-meta">{t.year}</span>
                    </button>
                  ))}
                </div>
              )}

              {groups.posts.length > 0 && (
                <div className="search-group">
                  <div className="search-group-label">
                    <FileText size={12} /> 文章
                  </div>
                  {groups.posts.map((p: LinkedPostSummary) => (
                    <button
                      key={p.id}
                      type="button"
                      className="search-result-row"
                      onClick={() => handlePick(() => onSelectPost(p.slug))}
                    >
                      <span className="search-result-title">{p.title}</span>
                      <span className="search-result-meta">
                        {p.year || new Date(p.createdAt).getFullYear()}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {groups.projects.length > 0 && (
                <div className="search-group">
                  <div className="search-group-label">
                    <Sparkles size={12} /> 專案與體驗
                  </div>
                  {groups.projects.map((pr: ProjectItem) => (
                    <button
                      key={pr.id}
                      type="button"
                      className="search-result-row"
                      onClick={() => handlePick(() => onSelectProject(pr))}
                    >
                      <span className="search-result-badge">
                        {pr.kind === 'experience' ? '體驗' : '專案'}
                      </span>
                      <span className="search-result-title">{pr.title}</span>
                      <span className="search-result-meta">{pr.year}</span>
                    </button>
                  ))}
                </div>
              )}

              {groups.mediaLogs.length > 0 && (
                <div className="search-group">
                  <div className="search-group-label">
                    <BookOpen size={12} /> 書 / 電影 / 影集
                  </div>
                  {groups.mediaLogs.map((m: MediaLogItem) => (
                    <button
                      key={m.id}
                      type="button"
                      className="search-result-row"
                      onClick={() => handlePick(() => onSelectMedia(m))}
                    >
                      <span className="search-result-icon">
                        {m.type === 'book' ? (
                          <BookOpen size={13} />
                        ) : m.type === 'movie' ? (
                          <Film size={13} />
                        ) : (
                          <Tv size={13} />
                        )}
                      </span>
                      <span className="search-result-title">{m.title}</span>
                      <span className="search-result-meta">{m.year}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
