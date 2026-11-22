'use client'

import React, { useEffect, useState, useRef } from 'react'
import {
  MapPin,
  Sparkles,
  FolderKanban,
  FileText,
  BookOpen,
  Film,
  Tv,
  Upload,
  Star,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Link2,
  X,
} from 'lucide-react'
import { FrostedOverlay } from './FrostedOverlay'
import { TiptapEditor } from '@/components/TiptapEditor'
import { COUNTRY_CATALOG, getCountryFlag } from '@/lib/countries'
import type {
  CreatorMode,
  CreatorPrefill,
  VisitedCountryItem,
  TravelTripItem,
  ProjectItem,
  MediaLogItem,
  PostItem,
} from '@/types/portfolio'

interface CreatorOverlayProps {
  open: boolean
  initialMode: CreatorMode
  prefill?: CreatorPrefill | null
  editingTrip?: TravelTripItem | null
  editingProject?: ProjectItem | null
  editingMedia?: MediaLogItem | null
  editingPost?: PostItem | null
  countries: VisitedCountryItem[]
  trips: TravelTripItem[]
  projects: ProjectItem[]
  mediaLogs: MediaLogItem[]
  onClose: () => void
  onSaved: () => Promise<void>
}

const DRAFT_KEY = 'portfolio_post_draft_v1'

export function CreatorOverlay({
  open,
  initialMode,
  prefill,
  editingTrip,
  editingProject,
  editingMedia,
  editingPost,
  countries,
  trips,
  projects,
  mediaLogs,
  onClose,
  onSaved,
}: CreatorOverlayProps) {
  const [mode, setMode] = useState<CreatorMode>(initialMode)
  const [saving, setSaving] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  // --- Trip form state ---
  const [tripCountryCode, setTripCountryCode] = useState('JP')
  const [tripCity, setTripCity] = useState('')
  const [tripYear, setTripYear] = useState(new Date().getFullYear())
  const [tripStartDate, setTripStartDate] = useState('')
  const [tripEndDate, setTripEndDate] = useState('')
  const [tripSummary, setTripSummary] = useState('')
  const [tripPrivateNote, setTripPrivateNote] = useState('')

  // --- Project / Experience form state ---
  const [projTitle, setProjTitle] = useState('')
  const [projYear, setProjYear] = useState(new Date().getFullYear())
  const [projStatus, setProjStatus] = useState('done')
  const [projDescription, setProjDescription] = useState('')
  const [projCoverUrl, setProjCoverUrl] = useState('')
  const [projExpandRich, setProjExpandRich] = useState(false)
  const [projContent, setProjContent] = useState('')

  // --- Media (Book / Movie / Series) form state ---
  const [mediaTitle, setMediaTitle] = useState('')
  const [mediaCreator, setMediaCreator] = useState('')
  const [mediaYear, setMediaYear] = useState(new Date().getFullYear())
  const [mediaRating, setMediaRating] = useState<number>(4)
  const [mediaCoverUrl, setMediaCoverUrl] = useState('')
  const [mediaNote, setMediaNote] = useState('')

  // --- Post form state ---
  const [postTitle, setPostTitle] = useState('')
  const [postBody, setPostBody] = useState('')
  const [postStatus, setPostStatus] = useState('public')
  const [postCoverUrl, setPostCoverUrl] = useState('')
  const [postTags, setPostTags] = useState('')
  const [postYear, setPostYear] = useState(new Date().getFullYear())
  const [linkCountryCode, setLinkCountryCode] = useState('')
  const [linkTripId, setLinkTripId] = useState('')
  const [linkProjectId, setLinkProjectId] = useState('')
  const [linkMediaLogId, setLinkMediaLogId] = useState('')
  const [editorKey, setEditorKey] = useState(0)

  const isEditing = Boolean(editingTrip || editingProject || editingMedia || editingPost)

  // Initialize form whenever overlay opens
  useEffect(() => {
    if (!open) return
    setError(null)
    setMode(initialMode)

    const nowYear = new Date().getFullYear()

    if (editingTrip) {
      setTripCountryCode(editingTrip.countryCode)
      setTripCity(editingTrip.city || '')
      setTripYear(editingTrip.year)
      setTripStartDate(editingTrip.startDate ? editingTrip.startDate.slice(0, 10) : '')
      setTripEndDate(editingTrip.endDate ? editingTrip.endDate.slice(0, 10) : '')
      setTripSummary(editingTrip.summary || '')
      setTripPrivateNote(editingTrip.privateNote || '')
    } else {
      setTripCountryCode(prefill?.countryCode || 'JP')
      setTripCity('')
      setTripYear(prefill?.year || nowYear)
      setTripStartDate('')
      setTripEndDate('')
      setTripSummary('')
      setTripPrivateNote('')
    }

    if (editingProject) {
      setProjTitle(editingProject.title)
      setProjYear(editingProject.year)
      setProjStatus(editingProject.status || 'done')
      setProjDescription(editingProject.description || '')
      setProjCoverUrl(editingProject.coverUrl || '')
      setProjContent(editingProject.content || '')
      setProjExpandRich(Boolean(editingProject.content?.trim()))
    } else {
      setProjTitle('')
      setProjYear(prefill?.year || nowYear)
      setProjStatus('done')
      setProjDescription('')
      setProjCoverUrl('')
      setProjContent('')
      setProjExpandRich(false)
    }

    if (editingMedia) {
      setMediaTitle(editingMedia.title)
      setMediaCreator(editingMedia.creator || '')
      setMediaYear(editingMedia.year)
      setMediaRating(editingMedia.rating || 4)
      setMediaCoverUrl(editingMedia.coverUrl || '')
      setMediaNote(editingMedia.note || '')
    } else {
      setMediaTitle('')
      setMediaCreator('')
      setMediaYear(prefill?.year || nowYear)
      setMediaRating(4)
      setMediaCoverUrl('')
      setMediaNote('')
    }

    if (editingPost) {
      setPostTitle(editingPost.title)
      setPostBody(editingPost.body || '')
      setPostStatus(editingPost.status || 'public')
      setPostCoverUrl(editingPost.coverImageUrl || '')
      setPostTags((editingPost.tags || []).join(', '))
      setPostYear(editingPost.year || new Date(editingPost.createdAt).getFullYear())
      setLinkCountryCode(editingPost.countryCode || '')
      setLinkTripId(editingPost.tripId || '')
      setLinkProjectId(editingPost.projectId || '')
      setLinkMediaLogId(editingPost.mediaLogId || '')
    } else {
      // Restore unsaved draft if opening brand new post without prefill
      let draftTitle = ''
      let draftBody = ''
      if (initialMode === 'post' && !prefill && typeof window !== 'undefined') {
        try {
          const raw = localStorage.getItem(DRAFT_KEY)
          if (raw) {
            const parsed = JSON.parse(raw)
            draftTitle = parsed.title || ''
            draftBody = parsed.body || ''
          }
        } catch {}
      }
      setPostTitle(draftTitle)
      setPostBody(draftBody)
      setPostStatus('public')
      setPostCoverUrl('')
      setPostTags('')
      setPostYear(prefill?.year || nowYear)
      setLinkCountryCode(prefill?.countryCode || '')
      setLinkTripId(prefill?.tripId || '')
      setLinkProjectId(prefill?.projectId || '')
      setLinkMediaLogId(prefill?.mediaLogId || '')
    }

    setEditorKey((k) => k + 1)
  }, [open, initialMode, prefill, editingTrip, editingProject, editingMedia, editingPost])

  // Auto-save post draft to localStorage
  useEffect(() => {
    if (!open || mode !== 'post' || editingPost) return
    if (!postTitle.trim() && !postBody.trim()) return
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ title: postTitle, body: postBody }))
      } catch {}
    }, 600)
    return () => clearTimeout(timer)
  }, [open, mode, editingPost, postTitle, postBody])

  const uploadCoverFile = async (file: File, targetSetter: (url: string) => void) => {
    setUploadingCover(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      if (!res.ok) throw new Error('上傳失敗')
      const data = await res.json()
      if (data.url) targetSetter(data.url)
    } catch {
      setError('封面圖片上傳失敗，請重試')
    } finally {
      setUploadingCover(false)
    }
  }

  const handleSaveTrip = async (continueToPost: boolean) => {
    setSaving(true)
    setError(null)
    try {
      const url = editingTrip ? `/api/trips/${editingTrip.id}` : '/api/trips'
      const method = editingTrip ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          countryCode: tripCountryCode,
          city: tripCity,
          year: tripYear,
          startDate: tripStartDate || null,
          endDate: tripEndDate || null,
          summary: tripSummary,
          privateNote: tripPrivateNote,
        }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || '儲存失敗')
      }
      const created = await res.json()
      await onSaved()
      if (continueToPost) {
        setLinkCountryCode(created.countryCode)
        setLinkTripId(created.id)
        setPostYear(created.year)
        setPostTitle('')
        setPostBody('')
        setMode('post')
        setEditorKey((k) => k + 1)
      } else {
        onClose()
      }
    } catch (e: any) {
      setError(e.message || '儲存失敗')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveProject = async (continueToPost: boolean) => {
    if (!projTitle.trim()) {
      setError('請輸入標題')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const url = editingProject ? `/api/projects/${editingProject.id}` : '/api/projects'
      const method = editingProject ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: projTitle,
          year: projYear,
          kind: mode === 'experience' ? 'experience' : 'project',
          scale: projExpandRich && projContent.trim() ? 'full' : 'mini',
          status: projStatus,
          description: projDescription,
          content: projExpandRich ? projContent : null,
          coverUrl: projCoverUrl || null,
        }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || '儲存失敗')
      }
      const created = await res.json()
      await onSaved()
      if (continueToPost) {
        setLinkProjectId(created.id)
        setPostYear(created.year)
        setPostTitle('')
        setPostBody('')
        setMode('post')
        setEditorKey((k) => k + 1)
      } else {
        onClose()
      }
    } catch (e: any) {
      setError(e.message || '儲存失敗')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveMedia = async (continueToPost: boolean) => {
    if (!mediaTitle.trim()) {
      setError('請輸入名稱')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const mediaType = mode === 'book' || mode === 'movie' || mode === 'series' ? mode : 'book'
      const url = editingMedia ? `/api/media-logs/${editingMedia.id}` : '/api/media-logs'
      const method = editingMedia ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: mediaType,
          title: mediaTitle,
          creator: mediaCreator,
          year: mediaYear,
          rating: mediaRating,
          coverUrl: mediaCoverUrl || null,
          note: mediaNote,
        }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || '儲存失敗')
      }
      const created = await res.json()
      await onSaved()
      if (continueToPost) {
        setLinkMediaLogId(created.id)
        setPostYear(created.year)
        setPostTitle(`${created.title} — 心得`)
        setPostBody('')
        setMode('post')
        setEditorKey((k) => k + 1)
      } else {
        onClose()
      }
    } catch (e: any) {
      setError(e.message || '儲存失敗')
    } finally {
      setSaving(false)
    }
  }

  const handleSavePost = async () => {
    if (!postTitle.trim()) {
      setError('請輸入文章標題')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const tagsArray = postTags
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean)

      const url = editingPost ? `/api/posts/${encodeURIComponent(editingPost.slug)}` : '/api/posts'
      const method = editingPost ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: postTitle,
          body: postBody,
          status: postStatus,
          coverImageUrl: postCoverUrl || null,
          tags: tagsArray,
          year: postYear,
          countryCode: linkCountryCode || null,
          tripId: linkTripId || null,
          projectId: linkProjectId || null,
          mediaLogId: linkMediaLogId || null,
        }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || '儲存文章失敗')
      }
      try {
        localStorage.removeItem(DRAFT_KEY)
      } catch {}
      await onSaved()
      onClose()
    } catch (e: any) {
      setError(e.message || '儲存文章失敗')
    } finally {
      setSaving(false)
    }
  }

  const isMediaMode = mode === 'book' || mode === 'movie' || mode === 'series'
  const tripsForSelectedCountry = trips.filter((t) => t.countryCode === linkCountryCode)

  const overlayTitle = isEditing
    ? '編輯紀錄'
    : mode === 'trip'
      ? '新增去過的國家'
      : mode === 'experience'
        ? '新增體驗'
        : mode === 'project'
          ? '新增專案'
          : mode === 'post'
            ? '撰寫文章'
            : mode === 'book'
              ? '新增閱讀書單'
              : mode === 'movie'
                ? '新增觀影紀錄'
                : '新增追劇清單'

  const isDirty = Boolean(
    tripCity || tripSummary || projTitle || mediaTitle || postTitle || postBody
  )

  return (
    <FrostedOverlay
      open={open}
      onClose={onClose}
      title={overlayTitle}
      subtitle={prefill?.label ? `關聯目標：${prefill.label}` : undefined}
      maxWidth={mode === 'post' || projExpandRich ? 'wide' : 'medium'}
      preventLightDismiss={isDirty}
    >
      {/* Mode switcher pills (hidden when editing a specific item) */}
      {!isEditing && (
        <div className="creator-mode-tabs" role="tablist">
          {!isMediaMode ? (
            <>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'trip'}
                className={`creator-tab ${mode === 'trip' ? 'is-active' : ''}`}
                onClick={() => setMode('trip')}
              >
                <MapPin size={14} /> 國家旅遊
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'experience'}
                className={`creator-tab ${mode === 'experience' ? 'is-active' : ''}`}
                onClick={() => setMode('experience')}
              >
                <Sparkles size={14} /> 體驗
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'project'}
                className={`creator-tab ${mode === 'project' ? 'is-active' : ''}`}
                onClick={() => setMode('project')}
              >
                <FolderKanban size={14} /> 專案
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'post'}
                className={`creator-tab ${mode === 'post' ? 'is-active' : ''}`}
                onClick={() => setMode('post')}
              >
                <FileText size={14} /> 文章
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'book'}
                className={`creator-tab ${mode === 'book' ? 'is-active' : ''}`}
                onClick={() => setMode('book')}
              >
                <BookOpen size={14} /> 書
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'movie'}
                className={`creator-tab ${mode === 'movie' ? 'is-active' : ''}`}
                onClick={() => setMode('movie')}
              >
                <Film size={14} /> 電影
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'series'}
                className={`creator-tab ${mode === 'series' ? 'is-active' : ''}`}
                onClick={() => setMode('series')}
              >
                <Tv size={14} /> 影集
              </button>
            </>
          )}
        </div>
      )}

      {error && <div className="creator-error">{error}</div>}

      {/* ===== TRIP FORM ===== */}
      {mode === 'trip' && (
        <div className="creator-form">
          <div className="creator-row-2">
            <label className="creator-field">
              <span>國家（自動定位至 3D 地球）</span>
              <select
                value={tripCountryCode}
                onChange={(e) => setTripCountryCode(e.target.value)}
                disabled={Boolean(editingTrip)}
                className="creator-input"
              >
                {COUNTRY_CATALOG.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name} ({c.nameEn})
                  </option>
                ))}
              </select>
            </label>

            <label className="creator-field">
              <span>城市 / 地區</span>
              <input
                type="text"
                className="creator-input"
                placeholder="例如：東京、青森"
                value={tripCity}
                onChange={(e) => setTripCity(e.target.value)}
                autoFocus
              />
            </label>
          </div>

          <div className="creator-row-3">
            <label className="creator-field">
              <span>年份</span>
              <input
                type="number"
                className="creator-input"
                value={tripYear}
                onChange={(e) => setTripYear(Number(e.target.value))}
              />
            </label>
            <label className="creator-field">
              <span>開始日期（選填）</span>
              <input
                type="date"
                className="creator-input"
                value={tripStartDate}
                onChange={(e) => {
                  setTripStartDate(e.target.value)
                  if (e.target.value) setTripYear(Number(e.target.value.slice(0, 4)))
                }}
              />
            </label>
            <label className="creator-field">
              <span>結束日期（選填）</span>
              <input
                type="date"
                className="creator-input"
                value={tripEndDate}
                onChange={(e) => setTripEndDate(e.target.value)}
              />
            </label>
          </div>

          <label className="creator-field">
            <span>公開簡短備註（選填）</span>
            <textarea
              className="creator-textarea"
              rows={2}
              placeholder="例如：大學畢業旅行、賞櫻獨旅…"
              value={tripSummary}
              onChange={(e) => setTripSummary(e.target.value)}
            />
          </label>

          <label className="creator-field">
            <span>個人私密筆記（選填，僅登入後可見）</span>
            <textarea
              className="creator-textarea"
              rows={2}
              placeholder="機票花費、住宿備忘等…"
              value={tripPrivateNote}
              onChange={(e) => setTripPrivateNote(e.target.value)}
            />
          </label>

          <div className="creator-footer-actions">
            <button
              type="button"
              className="pill-action-btn"
              disabled={saving}
              onClick={() => handleSaveTrip(false)}
            >
              {saving ? '儲存中…' : '儲存旅遊紀錄'}
            </button>
            <button
              type="button"
              className="pill-action-btn is-primary"
              disabled={saving}
              onClick={() => handleSaveTrip(true)}
            >
              儲存並接著寫遊記 <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ===== EXPERIENCE / PROJECT FORM ===== */}
      {(mode === 'experience' || mode === 'project') && (
        <div className="creator-form">
          <div className="creator-row-2">
            <label className="creator-field">
              <span>{mode === 'experience' ? '體驗名稱' : '專案名稱'}</span>
              <input
                type="text"
                className="creator-input"
                placeholder={
                  mode === 'experience' ? '例如：第一次跳傘、完成半馬' : '例如：3D 個人作品集重構'
                }
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                autoFocus
              />
            </label>

            <div className="creator-row-2">
              <label className="creator-field">
                <span>年份</span>
                <input
                  type="number"
                  className="creator-input"
                  value={projYear}
                  onChange={(e) => setProjYear(Number(e.target.value))}
                />
              </label>
              <label className="creator-field">
                <span>狀態</span>
                <select
                  className="creator-input"
                  value={projStatus}
                  onChange={(e) => setProjStatus(e.target.value)}
                >
                  <option value="done">已完成</option>
                  <option value="in-progress">進行中</option>
                  <option value="todo">計畫中</option>
                </select>
              </label>
            </div>
          </div>

          <label className="creator-field">
            <span>一句話描述（選填，小項目填到這裡就能直接存）</span>
            <textarea
              className="creator-textarea"
              rows={2}
              placeholder="簡短記錄這件事的亮點或收穫…"
              value={projDescription}
              onChange={(e) => setProjDescription(e.target.value)}
            />
          </label>

          {/* Optional Cover Upload */}
          <div className="creator-cover-row">
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) uploadCoverFile(file, setProjCoverUrl)
              }}
            />
            <button
              type="button"
              className="pill-action-btn"
              onClick={() => coverInputRef.current?.click()}
              disabled={uploadingCover}
            >
              <Upload size={14} /> {uploadingCover ? '上傳中…' : '上傳封面圖（選填）'}
            </button>
            {projCoverUrl && (
              <div className="creator-cover-preview">
                <img src={projCoverUrl} alt="cover" />
                <button type="button" onClick={() => setProjCoverUrl('')} aria-label="移除封面">
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          {/* Progressive disclosure for bigger projects / rich content */}
          <button
            type="button"
            className="creator-expand-toggle"
            onClick={() => setProjExpandRich((v) => !v)}
          >
            {projExpandRich ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            <span>
              {projExpandRich ? '收合詳細圖文編輯器' : '展開詳細圖文內容（支援拖拉圖片）'}
            </span>
          </button>

          {projExpandRich && (
            <div className="creator-editor-wrap">
              <TiptapEditor
                key={`proj-${editorKey}`}
                content={projContent}
                onChange={setProjContent}
                placeholder="記錄更詳細的過程，直接拖拉或貼上圖片即可上傳…"
              />
            </div>
          )}

          <div className="creator-footer-actions">
            <button
              type="button"
              className="pill-action-btn"
              disabled={saving}
              onClick={() => handleSaveProject(false)}
            >
              {saving ? '儲存中…' : '快速儲存'}
            </button>
            <button
              type="button"
              className="pill-action-btn is-primary"
              disabled={saving}
              onClick={() => handleSaveProject(true)}
            >
              儲存並補寫關聯文章 <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ===== BOOK / MOVIE / SERIES FORM ===== */}
      {isMediaMode && (
        <div className="creator-form">
          <div className="creator-row-2">
            <label className="creator-field">
              <span>
                {mode === 'book' ? '書名' : mode === 'movie' ? '電影名稱' : '影集名稱'}
              </span>
              <input
                type="text"
                className="creator-input"
                placeholder="輸入名稱…"
                value={mediaTitle}
                onChange={(e) => setMediaTitle(e.target.value)}
                autoFocus
              />
            </label>
            <label className="creator-field">
              <span>{mode === 'book' ? '作者（選填）' : '導演 / 平台（選填）'}</span>
              <input
                type="text"
                className="creator-input"
                placeholder={mode === 'book' ? '例如：村上春樹' : '例如：是枝裕和 / Netflix'}
                value={mediaCreator}
                onChange={(e) => setMediaCreator(e.target.value)}
              />
            </label>
          </div>

          <div className="creator-row-2">
            <label className="creator-field">
              <span>年份</span>
              <input
                type="number"
                className="creator-input"
                value={mediaYear}
                onChange={(e) => setMediaYear(Number(e.target.value))}
              />
            </label>
            <div className="creator-field">
              <span>評分</span>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="star-btn"
                    onClick={() => setMediaRating(n)}
                    aria-label={`${n} 顆星`}
                  >
                    <Star
                      size={20}
                      fill={n <= mediaRating ? '#e6a94c' : 'none'}
                      stroke={n <= mediaRating ? '#e6a94c' : '#b8b1a3'}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="creator-field">
            <span>短評 / 喜歡的一句話（選填）</span>
            <textarea
              className="creator-textarea"
              rows={3}
              placeholder="寫下當下的感受…"
              value={mediaNote}
              onChange={(e) => setMediaNote(e.target.value)}
            />
          </label>

          <div className="creator-cover-row">
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) uploadCoverFile(file, setMediaCoverUrl)
              }}
            />
            <button
              type="button"
              className="pill-action-btn"
              onClick={() => coverInputRef.current?.click()}
              disabled={uploadingCover}
            >
              <Upload size={14} /> {uploadingCover ? '上傳中…' : '上傳封面 / 海報（選填）'}
            </button>
            {mediaCoverUrl && (
              <div className="creator-cover-preview">
                <img src={mediaCoverUrl} alt="cover" />
                <button type="button" onClick={() => setMediaCoverUrl('')} aria-label="移除封面">
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          <div className="creator-footer-actions">
            <button
              type="button"
              className="pill-action-btn"
              disabled={saving}
              onClick={() => handleSaveMedia(false)}
            >
              {saving ? '儲存中…' : '儲存紀錄'}
            </button>
            <button
              type="button"
              className="pill-action-btn is-primary"
              disabled={saving}
              onClick={() => handleSaveMedia(true)}
            >
              儲存並寫深度長評 <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ===== POST (ARTICLE) FORM WITH BIDIRECTIONAL LINKING ===== */}
      {mode === 'post' && (
        <div className="creator-form">
          <div className="creator-row-2">
            <label className="creator-field">
              <span>文章標題</span>
              <input
                type="text"
                className="creator-input"
                placeholder="輸入這篇文章的標題…"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                autoFocus
              />
            </label>
            <div className="creator-row-2">
              <label className="creator-field">
                <span>年份</span>
                <input
                  type="number"
                  className="creator-input"
                  value={postYear}
                  onChange={(e) => setPostYear(Number(e.target.value))}
                />
              </label>
              <label className="creator-field">
                <span>可見權限</span>
                <select
                  className="creator-input"
                  value={postStatus}
                  onChange={(e) => setPostStatus(e.target.value)}
                >
                  <option value="public">公開</option>
                  <option value="private">僅管理員私密</option>
                  <option value="locked">上鎖</option>
                </select>
              </label>
            </div>
          </div>

          {/* Bidirectional Linker Bar */}
          <div className="creator-linker-box">
            <div className="creator-linker-title">
              <Link2 size={14} /> 關聯到既有紀錄（選填，可隨時補綁或修改）
            </div>
            <div className="creator-row-3">
              <label className="creator-field">
                <span>關聯國家（自動標記地球）</span>
                <select
                  className="creator-input"
                  value={linkCountryCode}
                  onChange={(e) => {
                    setLinkCountryCode(e.target.value)
                    setLinkTripId('')
                  }}
                >
                  <option value="">不綁定國家</option>
                  {COUNTRY_CATALOG.map((c) => {
                    const visited = countries.some((vc) => vc.countryCode === c.code)
                    return (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name} {visited ? '★' : ''}
                      </option>
                    )
                  })}
                </select>
              </label>

              <label className="creator-field">
                <span>指定旅遊趟次</span>
                <select
                  className="creator-input"
                  value={linkTripId}
                  disabled={!linkCountryCode || tripsForSelectedCountry.length === 0}
                  onChange={(e) => setLinkTripId(e.target.value)}
                >
                  <option value="">
                    {!linkCountryCode
                      ? '先選擇國家'
                      : tripsForSelectedCountry.length === 0
                        ? '該國尚無趟次（僅綁國家）'
                        : '僅綁定國家（不指定趟次）'}
                  </option>
                  {tripsForSelectedCountry.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.year} · {t.city || getCountryFlag(t.countryCode)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="creator-field">
                <span>關聯專案 / 體驗</span>
                <select
                  className="creator-input"
                  value={linkProjectId}
                  onChange={(e) => setLinkProjectId(e.target.value)}
                >
                  <option value="">不綁定專案 / 體驗</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.kind === 'experience' ? '體驗' : '專案'}] {p.year} {p.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {mediaLogs.length > 0 && (
              <label className="creator-field" style={{ marginTop: 8 }}>
                <span>關聯書 / 電影 / 影集（長評）</span>
                <select
                  className="creator-input"
                  value={linkMediaLogId}
                  onChange={(e) => setLinkMediaLogId(e.target.value)}
                >
                  <option value="">不綁定書影</option>
                  {mediaLogs.map((m) => (
                    <option key={m.id} value={m.id}>
                      [{m.type === 'book' ? '書' : m.type === 'movie' ? '電影' : '影集'}] {m.year}{' '}
                      {m.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div className="creator-row-2">
            <label className="creator-field">
              <span>標籤（以逗號分隔，選填）</span>
              <input
                type="text"
                className="creator-input"
                placeholder="例如：北歐, 獨旅, 攝影"
                value={postTags}
                onChange={(e) => setPostTags(e.target.value)}
              />
            </label>
            <div className="creator-cover-row" style={{ alignSelf: 'end' }}>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) uploadCoverFile(file, setPostCoverUrl)
                }}
              />
              <button
                type="button"
                className="pill-action-btn"
                onClick={() => coverInputRef.current?.click()}
                disabled={uploadingCover}
              >
                <Upload size={14} /> {uploadingCover ? '上傳中…' : '上傳封面圖'}
              </button>
              {postCoverUrl && (
                <div className="creator-cover-preview">
                  <img src={postCoverUrl} alt="cover" />
                  <button type="button" onClick={() => setPostCoverUrl('')} aria-label="移除封面">
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="creator-editor-wrap">
            <TiptapEditor
              key={`post-${editorKey}`}
              content={postBody}
              onChange={setPostBody}
              placeholder="開始寫作… 可直接拖拉圖片進來或 Ctrl/Cmd+V 貼上圖片自動上傳"
            />
          </div>

          <div className="creator-footer-actions">
            <button
              type="button"
              className="pill-action-btn is-primary"
              disabled={saving}
              onClick={handleSavePost}
            >
              {saving ? '發布中…' : editingPost ? '更新文章' : '發布文章'}
            </button>
          </div>
        </div>
      )}
    </FrostedOverlay>
  )
}
