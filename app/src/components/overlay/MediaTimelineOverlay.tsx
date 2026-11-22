'use client'

import React, { useMemo } from 'react'
import { Plus, Star, PenLine, FileText, Edit3, Trash2 } from 'lucide-react'
import { FrostedOverlay } from './FrostedOverlay'
import type { MediaLogItem, CreatorPrefill } from '@/types/portfolio'

interface MediaTimelineOverlayProps {
  mediaType: 'book' | 'movie' | 'series' | null
  isAdmin: boolean
  items: MediaLogItem[]
  onClose: () => void
  onAddMedia: (type: 'book' | 'movie' | 'series') => void
  onEditMedia: (item: MediaLogItem) => void
  onDeleteMedia: (id: string) => Promise<void>
  onOpenPost: (slug: string) => void
  onWritePost: (prefill: CreatorPrefill) => void
}

const META = {
  book: { title: '閱讀書單', subtitle: '按年份紀錄讀過的書與筆記', empty: '還沒有新增書籍紀錄' },
  movie: { title: '觀影紀錄', subtitle: '按年份紀錄看過的電影與心得', empty: '還沒有新增電影紀錄' },
  series: { title: '追劇清單', subtitle: '按年份紀錄看過的影集與感想', empty: '還沒有新增影集紀錄' },
}

export function MediaTimelineOverlay({
  mediaType,
  isAdmin,
  items,
  onClose,
  onAddMedia,
  onEditMedia,
  onDeleteMedia,
  onOpenPost,
  onWritePost,
}: MediaTimelineOverlayProps) {
  const filtered = useMemo(
    () => (mediaType ? items.filter((i) => i.type === mediaType) : []),
    [items, mediaType]
  )

  const years = useMemo(() => {
    const s = new Set<number>()
    filtered.forEach((i) => s.add(i.year))
    return Array.from(s).sort((a, b) => b - a)
  }, [filtered])

  if (!mediaType) {
    return (
      <FrostedOverlay open={false} onClose={onClose} title="">
        <></>
      </FrostedOverlay>
    )
  }

  const info = META[mediaType]

  return (
    <FrostedOverlay
      open={Boolean(mediaType)}
      onClose={onClose}
      title={info.title}
      subtitle={`${info.subtitle} · 共 ${filtered.length} 部`}
      maxWidth="medium"
      headerActions={
        isAdmin ? (
          <button
            type="button"
            className="pill-action-btn is-primary"
            onClick={() => onAddMedia(mediaType)}
          >
            <Plus size={15} /> 新增{mediaType === 'book' ? '書籍' : mediaType === 'movie' ? '電影' : '影集'}
          </button>
        ) : undefined
      }
    >
      {years.length === 0 ? (
        <div className="overlay-empty-block">
          <p className="overlay-empty-text">{info.empty}</p>
          {isAdmin && (
            <button
              type="button"
              className="pill-action-btn is-primary"
              onClick={() => onAddMedia(mediaType)}
            >
              <Plus size={14} /> 立即新增第一筆
            </button>
          )}
        </div>
      ) : (
        <div className="media-timeline">
          {years.map((year) => {
            const yearItems = filtered.filter((i) => i.year === year)
            return (
              <section key={year} className="timeline-year-block">
                <div className="timeline-year-header">
                  <span className="timeline-year-num">{year}</span>
                </div>

                <div className="media-year-grid">
                  {yearItems.map((item) => (
                    <article key={item.id} className="media-card">
                      {item.coverUrl && (
                        <img
                          src={item.coverUrl}
                          alt={item.title}
                          className="media-card-cover"
                        />
                      )}
                      <div className="media-card-body">
                        <div className="media-card-head">
                          <h4 className="media-card-title">{item.title}</h4>
                          {item.rating && (
                            <span className="media-stars" aria-label={`評分 ${item.rating} 顆星`}>
                              {Array.from({ length: item.rating }).map((_, idx) => (
                                <Star key={idx} size={12} fill="#e6a94c" stroke="#e6a94c" />
                              ))}
                            </span>
                          )}
                        </div>
                        {item.creator && (
                          <div className="media-card-creator">{item.creator}</div>
                        )}
                        {item.note && (
                          <p className="media-card-note">{item.note}</p>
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
                                  mediaLogId: item.id,
                                  year: item.year,
                                  label: `${item.title} (${item.year})`,
                                })
                              }
                            >
                              <PenLine size={11} /> 補寫長評
                            </button>
                            <button
                              type="button"
                              className="inline-link-btn"
                              onClick={() => onEditMedia(item)}
                            >
                              <Edit3 size={11} /> 編輯
                            </button>
                            <button
                              type="button"
                              className="inline-link-btn is-danger"
                              onClick={() => {
                                if (confirm(`確定刪除「${item.title}」嗎？`)) {
                                  onDeleteMedia(item.id)
                                }
                              }}
                            >
                              <Trash2 size={11} /> 刪除
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </FrostedOverlay>
  )
}
