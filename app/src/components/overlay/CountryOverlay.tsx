'use client'

import React from 'react'
import { Plus, PenLine, Calendar, FileText, Trash2, Edit3 } from 'lucide-react'
import { FrostedOverlay } from './FrostedOverlay'
import { getCountryFlag } from '@/lib/countries'
import type { VisitedCountryItem, TravelTripItem, CreatorPrefill } from '@/types/portfolio'

interface CountryOverlayProps {
  country: VisitedCountryItem | null
  isAdmin: boolean
  onClose: () => void
  onOpenPost: (slug: string) => void
  onAddTripForCountry: (country: VisitedCountryItem) => void
  onWritePost: (prefill: CreatorPrefill) => void
  onEditTrip: (trip: TravelTripItem) => void
  onDeleteTrip: (tripId: string) => Promise<void>
}

function formatDateRange(start?: string | null, end?: string | null): string | null {
  if (!start) return null
  const fmt = (d: string) => d.slice(0, 10).replace(/-/g, '.')
  if (end && end.slice(0, 10) !== start.slice(0, 10)) {
    return `${fmt(start)} – ${fmt(end)}`
  }
  return fmt(start)
}

export function CountryOverlay({
  country,
  isAdmin,
  onClose,
  onOpenPost,
  onAddTripForCountry,
  onWritePost,
  onEditTrip,
  onDeleteTrip,
}: CountryOverlayProps) {
  if (!country) {
    return (
      <FrostedOverlay open={false} onClose={onClose} title="">
        <></>
      </FrostedOverlay>
    )
  }

  const flag = getCountryFlag(country.countryCode)
  const tripIdsWithPosts = new Set(
    country.trips.flatMap((t) => (t.posts || []).map((p) => p.id))
  )
  const countryOnlyPosts = country.posts.filter((p) => !tripIdsWithPosts.has(p.id))

  return (
    <FrostedOverlay
      open={Boolean(country)}
      onClose={onClose}
      title={`${flag} ${country.name}`}
      subtitle={`${country.nameEn} · ${country.trips.length} 趟足跡${country.posts.length > 0 ? ` · ${country.posts.length} 篇文章` : ''}`}
      maxWidth="medium"
      headerActions={
        isAdmin ? (
          <div className="overlay-action-row">
            <button
              type="button"
              className="pill-action-btn"
              onClick={() => onAddTripForCountry(country)}
            >
              <Plus size={14} /> 新增趟次
            </button>
            <button
              type="button"
              className="pill-action-btn is-primary"
              onClick={() =>
                onWritePost({
                  countryCode: country.countryCode,
                  label: `${flag} ${country.name}`,
                })
              }
            >
              <PenLine size={14} /> 寫文章
            </button>
          </div>
        ) : undefined
      }
    >
      <div className="country-detail-stack">
        {/* Trips list */}
        <section className="overlay-section">
          <h3 className="overlay-section-heading">旅行足跡</h3>
          {country.trips.length === 0 ? (
            <p className="overlay-empty-text">尚無旅遊日期紀錄。</p>
          ) : (
            <div className="trip-timeline-list">
              {country.trips.map((trip) => {
                const dateLabel = formatDateRange(trip.startDate, trip.endDate)
                return (
                  <article key={trip.id} className="frosted-item-row">
                    <div className="frosted-item-year">{trip.year}</div>
                    <div className="frosted-item-main">
                      <div className="frosted-item-top">
                        <h4 className="frosted-item-title">
                          {trip.city || country.name}
                        </h4>
                        {dateLabel && (
                          <span className="frosted-item-date">
                            <Calendar size={12} /> {dateLabel}
                          </span>
                        )}
                      </div>

                      {trip.summary && (
                        <p className="frosted-item-desc">{trip.summary}</p>
                      )}

                      {isAdmin && trip.privateNote && (
                        <p className="frosted-item-private">
                          私密筆記：{trip.privateNote}
                        </p>
                      )}

                      {/* Posts linked to this specific trip */}
                      {trip.posts && trip.posts.length > 0 && (
                        <div className="linked-post-chips">
                          {trip.posts.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              className="linked-post-chip"
                              onClick={() => onOpenPost(p.slug)}
                            >
                              <FileText size={12} />
                              <span>{p.title}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {isAdmin && (
                        <div className="item-admin-actions">
                          <button
                            type="button"
                            className="inline-link-btn"
                            onClick={() =>
                              onWritePost({
                                countryCode: country.countryCode,
                                tripId: trip.id,
                                year: trip.year,
                                label: `${flag} ${country.name} · ${trip.city || ''} (${trip.year})`,
                              })
                            }
                          >
                            <PenLine size={12} /> 補寫文章
                          </button>
                          <button
                            type="button"
                            className="inline-link-btn"
                            onClick={() => onEditTrip(trip)}
                          >
                            <Edit3 size={12} /> 編輯
                          </button>
                          <button
                            type="button"
                            className="inline-link-btn is-danger"
                            onClick={() => {
                              if (confirm('確定要刪除這筆旅遊紀錄嗎？')) {
                                onDeleteTrip(trip.id)
                              }
                            }}
                          >
                            <Trash2 size={12} /> 刪除
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* Country-level posts (not tied to a single trip) */}
        {countryOnlyPosts.length > 0 && (
          <section className="overlay-section">
            <h3 className="overlay-section-heading">相關文章</h3>
            <div className="linked-post-grid">
              {countryOnlyPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  className="frosted-post-card"
                  onClick={() => onOpenPost(post.slug)}
                >
                  {post.coverImageUrl && (
                    <img
                      src={post.coverImageUrl}
                      alt={post.title}
                      className="frosted-post-thumb"
                    />
                  )}
                  <div className="frosted-post-card-body">
                    <span className="frosted-post-card-title">{post.title}</span>
                    <span className="frosted-post-card-date">
                      {post.year || new Date(post.createdAt).getFullYear()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </FrostedOverlay>
  )
}
