'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Plus, Edit3, Trash2, ExternalLink, MapPin, Sparkles, BookOpen, Lock } from 'lucide-react'
import { FrostedOverlay } from './FrostedOverlay'
import { getCountryFlag } from '@/lib/countries'
import type { PostItem } from '@/types/portfolio'

interface ArticleOverlayProps {
  open: boolean
  activeSlug: string | null
  posts: PostItem[]
  isAdmin: boolean
  onClose: () => void
  onSelectSlug: (slug: string | null) => void
  onSelectCountryCode: (countryCode: string) => void
  onCreatePost: () => void
  onEditPost: (post: PostItem) => void
  onDeletePost: (slug: string) => Promise<void>
}

export function ArticleOverlay({
  open,
  activeSlug,
  posts,
  isAdmin,
  onClose,
  onSelectSlug,
  onSelectCountryCode,
  onCreatePost,
  onEditPost,
  onDeletePost,
}: ArticleOverlayProps) {
  const [fullPost, setFullPost] = useState<PostItem | null>(null)
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<'all' | 'travel' | 'project' | 'other'>('all')

  useEffect(() => {
    if (!open || !activeSlug) {
      setFullPost(null)
      return
    }
    let cancelled = false
    setLoading(true)
    fetch(`/api/posts/${encodeURIComponent(activeSlug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setFullPost(data)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, activeSlug])

  const filteredPosts = posts.filter((p) => {
    if (filter === 'travel') return Boolean(p.countryCode || p.tripId)
    if (filter === 'project') return Boolean(p.projectId)
    if (filter === 'other') return !p.countryCode && !p.tripId && !p.projectId
    return true
  })

  if (activeSlug) {
    return (
      <FrostedOverlay
        open={open}
        onClose={onClose}
        title={fullPost?.title || '載入文章中…'}
        subtitle={
          fullPost
            ? `${fullPost.year || new Date(fullPost.createdAt).getFullYear()} · ${new Date(fullPost.createdAt).toLocaleDateString('zh-TW')}`
            : undefined
        }
        maxWidth="medium"
        headerActions={
          <div className="overlay-action-row">
            <button
              type="button"
              className="pill-action-btn"
              onClick={() => onSelectSlug(null)}
            >
              <ArrowLeft size={14} /> 文章列表
            </button>
            {fullPost && (
              <Link
                href={`/posts/${fullPost.slug}`}
                className="pill-action-btn"
                title="開啟獨立文章頁面"
              >
                <ExternalLink size={14} />
              </Link>
            )}
            {isAdmin && fullPost && (
              <>
                <button
                  type="button"
                  className="pill-action-btn"
                  onClick={() => onEditPost(fullPost)}
                >
                  <Edit3 size={14} /> 編輯
                </button>
                <button
                  type="button"
                  className="pill-action-btn is-danger"
                  onClick={async () => {
                    if (confirm(`確定要刪除「${fullPost.title}」嗎？`)) {
                      await onDeletePost(fullPost.slug)
                      onSelectSlug(null)
                    }
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        }
      >
        {loading || !fullPost ? (
          <div className="overlay-empty-text">正在讀取文章內容…</div>
        ) : (
          <article className="article-reader">
            {/* Linked entity badges */}
            <div className="article-meta-pills">
              {fullPost.status !== 'public' && (
                <span className="article-meta-pill is-private">
                  <Lock size={12} /> {fullPost.status === 'locked' ? '上鎖' : '私密'}
                </span>
              )}
              {fullPost.country && (
                <button
                  type="button"
                  className="article-meta-pill is-clickable"
                  onClick={() => onSelectCountryCode(fullPost.country!.countryCode)}
                >
                  <MapPin size={12} />
                  {getCountryFlag(fullPost.country.countryCode)} {fullPost.country.name}
                  {fullPost.trip?.city ? ` · ${fullPost.trip.city}` : ''}
                </button>
              )}
              {fullPost.project && (
                <span className="article-meta-pill">
                  <Sparkles size={12} /> {fullPost.project.title}
                </span>
              )}
              {fullPost.mediaLog && (
                <span className="article-meta-pill">
                  <BookOpen size={12} /> {fullPost.mediaLog.title}
                </span>
              )}
              {fullPost.tags?.map((tag) => (
                <span key={tag} className="article-meta-pill">
                  #{tag}
                </span>
              ))}
            </div>

            {fullPost.coverImageUrl && (
              <img
                src={fullPost.coverImageUrl}
                alt={fullPost.title}
                className="article-reader-cover"
              />
            )}

            <div
              className="article-reader-body prose"
              dangerouslySetInnerHTML={{ __html: fullPost.body }}
            />
          </article>
        )}
      </FrostedOverlay>
    )
  }

  return (
    <FrostedOverlay
      open={open}
      onClose={onClose}
      title="文章支線"
      subtitle={`遊記、專案心得與生活隨筆 · 共 ${posts.length} 篇`}
      maxWidth="wide"
      headerActions={
        isAdmin ? (
          <button
            type="button"
            className="pill-action-btn is-primary"
            onClick={onCreatePost}
          >
            <Plus size={15} /> 新增文章
          </button>
        ) : undefined
      }
    >
      <div className="article-filter-bar">
        {(
          [
            ['all', '全部'],
            ['travel', '國家 / 遊記'],
            ['project', '專案 / 體驗'],
            ['other', '獨立隨筆'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`filter-pill ${filter === key ? 'is-active' : ''}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {filteredPosts.length === 0 ? (
        <div className="overlay-empty-block">
          <p className="overlay-empty-text">這個分類還沒有文章。</p>
        </div>
      ) : (
        <div className="article-branch-grid">
          {filteredPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              className="article-branch-card"
              onClick={() => onSelectSlug(post.slug)}
            >
              {post.coverImageUrl && (
                <img
                  src={post.coverImageUrl}
                  alt={post.title}
                  className="article-branch-cover"
                />
              )}
              <div className="article-branch-content">
                <div className="article-branch-badges">
                  <span>{post.year || new Date(post.createdAt).getFullYear()}</span>
                  {post.country && (
                    <span>
                      {getCountryFlag(post.country.countryCode)} {post.country.name}
                    </span>
                  )}
                  {post.project && <span>✦ {post.project.title}</span>}
                </div>
                <h3 className="article-branch-title">{post.title}</h3>
              </div>
            </button>
          ))}
        </div>
      )}
    </FrostedOverlay>
  )
}
