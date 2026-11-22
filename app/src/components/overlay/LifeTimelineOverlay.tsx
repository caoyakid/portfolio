'use client'

import React, { useMemo, useState } from 'react'
import { Plus, PenLine, FileText, MapPin, Sparkles, FolderKanban, Edit3, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { FrostedOverlay } from './FrostedOverlay'
import { getCountryFlag } from '@/lib/countries'
import type {
  TravelTripItem,
  ProjectItem,
  YearGoalItem,
  CreatorPrefill,
} from '@/types/portfolio'

interface LifeTimelineOverlayProps {
  open: boolean
  isAdmin: boolean
  trips: TravelTripItem[]
  projects: ProjectItem[]
  yearGoals: YearGoalItem[]
  onClose: () => void
  onOpenCreator: (prefill?: CreatorPrefill) => void
  onSelectCountryCode: (countryCode: string) => void
  onOpenPost: (slug: string) => void
  onWritePost: (prefill: CreatorPrefill) => void
  onEditTrip: (trip: TravelTripItem) => void
  onEditProject: (project: ProjectItem) => void
  onDeleteProject: (id: string) => Promise<void>
}

export function LifeTimelineOverlay({
  open,
  isAdmin,
  trips,
  projects,
  yearGoals,
  onClose,
  onOpenCreator,
  onSelectCountryCode,
  onOpenPost,
  onWritePost,
  onEditTrip,
  onEditProject,
  onDeleteProject,
}: LifeTimelineOverlayProps) {
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null)

  const timelineYears = useMemo(() => {
    const yearSet = new Set<number>()
    trips.forEach((t) => yearSet.add(t.year))
    projects.forEach((p) => yearSet.add(p.year))
    yearGoals.forEach((g) => yearSet.add(g.year))
    if (yearSet.size === 0) yearSet.add(new Date().getFullYear())
    return Array.from(yearSet).sort((a, b) => b - a)
  }, [trips, projects, yearGoals])

  const goalByYear = useMemo(() => {
    const map = new Map<number, YearGoalItem>()
    yearGoals.forEach((g) => map.set(g.year, g))
    return map
  }, [yearGoals])

  return (
    <FrostedOverlay
      open={open}
      onClose={onClose}
      title="足跡與體驗時間軸"
      subtitle="左欄：去過的國家與城市　｜　右欄：完成的專案與體驗"
      maxWidth="wide"
      headerActions={
        isAdmin ? (
          <button
            type="button"
            className="pill-action-btn is-primary"
            onClick={() => onOpenCreator()}
          >
            <Plus size={15} /> 新增紀錄
          </button>
        ) : undefined
      }
    >
      <div className="life-timeline">
        {/* Column legend */}
        <div className="life-timeline-legend">
          <div className="life-legend-col">
            <MapPin size={14} /> 去過的國家
          </div>
          <div className="life-legend-col">
            <Sparkles size={14} /> 完成的事・專案與體驗
          </div>
        </div>

        {timelineYears.map((year) => {
          const yearTrips = trips.filter((t) => t.year === year)
          const yearProjects = projects.filter((p) => p.year === year)
          const goal = goalByYear.get(year)

          return (
            <section key={year} className="timeline-year-block">
              <div className="timeline-year-header">
                <span className="timeline-year-num">{year}</span>
                {goal?.content && (
                  <span className="timeline-year-goal">{goal.content}</span>
                )}
              </div>

              <div className="timeline-two-col">
                {/* Left column: Visited countries & trips */}
                <div className="timeline-col timeline-col-left">
                  {yearTrips.length === 0 ? (
                    <div className="timeline-col-empty">—</div>
                  ) : (
                    yearTrips.map((trip) => {
                      const flag = getCountryFlag(trip.countryCode)
                      const dateShort = trip.startDate
                        ? trip.startDate.slice(5, 10).replace('-', '/')
                        : null
                      return (
                        <div key={trip.id} className="timeline-entry-card">
                          <div className="timeline-entry-head">
                            <button
                              type="button"
                              className="timeline-country-btn"
                              onClick={() => onSelectCountryCode(trip.countryCode)}
                            >
                              <span className="timeline-flag">{flag}</span>
                              <span className="timeline-entry-title">
                                {trip.country?.name || trip.countryCode}
                                {trip.city ? ` · ${trip.city}` : ''}
                              </span>
                            </button>
                            {dateShort && (
                              <span className="timeline-entry-date">{dateShort}</span>
                            )}
                          </div>

                          {trip.summary && (
                            <p className="timeline-entry-desc">{trip.summary}</p>
                          )}

                          {trip.posts && trip.posts.length > 0 && (
                            <div className="linked-post-chips">
                              {trip.posts.map((p) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  className="linked-post-chip"
                                  onClick={() => onOpenPost(p.slug)}
                                >
                                  <FileText size={11} />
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
                                    countryCode: trip.countryCode,
                                    tripId: trip.id,
                                    year: trip.year,
                                    label: `${flag} ${trip.country?.name || trip.countryCode}${trip.city ? ` · ${trip.city}` : ''} (${trip.year})`,
                                  })
                                }
                              >
                                <PenLine size={11} /> 補寫文章
                              </button>
                              <button
                                type="button"
                                className="inline-link-btn"
                                onClick={() => onEditTrip(trip)}
                              >
                                <Edit3 size={11} /> 編輯
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>

                {/* Right column: Projects & Experiences */}
                <div className="timeline-col timeline-col-right">
                  {yearProjects.length === 0 ? (
                    <div className="timeline-col-empty">—</div>
                  ) : (
                    yearProjects.map((item) => {
                      const isExpanded = expandedProjectId === item.id
                      const hasRichContent = Boolean(item.content && item.content.trim())
                      return (
                        <div key={item.id} className="timeline-entry-card">
                          <div className="timeline-entry-head">
                            <div className="timeline-project-title-row">
                              <span
                                className={`kind-tag ${
                                  item.kind === 'experience' ? 'is-exp' : 'is-proj'
                                }`}
                              >
                                {item.kind === 'experience' ? (
                                  <>
                                    <Sparkles size={11} /> 體驗
                                  </>
                                ) : (
                                  <>
                                    <FolderKanban size={11} /> 專案
                                  </>
                                )}
                              </span>
                              <span className="timeline-entry-title">{item.title}</span>
                            </div>

                            {hasRichContent && (
                              <button
                                type="button"
                                className="inline-link-btn"
                                onClick={() =>
                                  setExpandedProjectId(isExpanded ? null : item.id)
                                }
                              >
                                {isExpanded ? (
                                  <>
                                    收起 <ChevronUp size={13} />
                                  </>
                                ) : (
                                  <>
                                    展開 <ChevronDown size={13} />
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                          {item.coverUrl && (
                            <img
                              src={item.coverUrl}
                              alt={item.title}
                              className="timeline-entry-cover"
                            />
                          )}

                          {item.description && (
                            <p className="timeline-entry-desc">{item.description}</p>
                          )}

                          {isExpanded && hasRichContent && (
                            <div
                              className="timeline-entry-richtext prose"
                              dangerouslySetInnerHTML={{ __html: item.content! }}
                            />
                          )}

                          {item.posts && item.posts.length > 0 && (
                            <div className="linked-post-chips">
                              {item.posts.map((p) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  className="linked-post-chip"
                                  onClick={() => onOpenPost(p.slug)}
                                >
                                  <FileText size={11} />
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
                                    projectId: item.id,
                                    year: item.year,
                                    label: `${item.kind === 'experience' ? '體驗' : '專案'}：${item.title} (${item.year})`,
                                  })
                                }
                              >
                                <PenLine size={11} /> 補寫文章
                              </button>
                              <button
                                type="button"
                                className="inline-link-btn"
                                onClick={() => onEditProject(item)}
                              >
                                <Edit3 size={11} /> 編輯
                              </button>
                              <button
                                type="button"
                                className="inline-link-btn is-danger"
                                onClick={() => {
                                  if (confirm(`確定要刪除「${item.title}」嗎？`)) {
                                    onDeleteProject(item.id)
                                  }
                                }}
                              >
                                <Trash2 size={11} /> 刪除
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </section>
          )
        })}
      </div>
    </FrostedOverlay>
  )
}
