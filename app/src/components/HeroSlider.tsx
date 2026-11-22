'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'

interface HeroMedia {
  id: string
  url: string
  type: 'image' | 'video'
  altText?: string
}

// 擴充背景散落相片所需的隨機屬性
interface BgMedia extends HeroMedia {
  top: string
  left: string
  rotate: number
  scale: number
  duration: number
  delay: number
}

// 將預設相片集模擬成您預期的命名方式 (加入 #xxx-hen.JPG 方便測試篩選邏輯)
// 未來您可以直接將 url 替換為 '/1-hen.JPG', '/2.JPG' 等 public 目錄下的真實路徑
const ALL_LOCAL_PHOTOS: HeroMedia[] = [
  // 橫式 (主照片池)
  { id: 'h1', url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=80#1-hen.JPG', type: 'image' },
  { id: 'h2', url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1200&q=80#2-hen.JPG', type: 'image' },
  { id: 'h3', url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80#3-hen.JPG', type: 'image' },
  { id: 'h4', url: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1200&q=80#4-hen.JPG', type: 'image' },
  // 其他 (散落背景池)
  { id: 'b1', url: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&q=80', type: 'image' },
  { id: 'b2', url: 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800&q=80', type: 'image' },
  { id: 'b3', url: 'https://images.unsplash.com/photo-1414609245224-afa02bfb3fda?w=800&q=80', type: 'image' },
  { id: 'b4', url: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=800&q=80', type: 'image' },
  { id: 'b5', url: 'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=800&q=80', type: 'image' },
  { id: 'b6', url: 'https://images.unsplash.com/photo-1506744626753-eda8151a7474?w=800&q=80', type: 'image' },
]

export function HeroSlider() {
  const [mainMedia, setMainMedia] = useState<HeroMedia[]>([])
  const [bgMedia, setBgMedia] = useState<BgMedia[]>([])

  const fetchMedia = useCallback(async () => {
    try {
      let data: HeroMedia[] = []
      const res = await fetch('/api/hero-media')
      if (res.ok) {
        const json = await res.json()
        if (json.length > 0) data = json
      }
      
      if (data.length === 0) data = ALL_LOCAL_PHOTOS

      // 1. 篩選檔名包含 -hen.JPG 的橫式照片
      const henPhotos = data.filter(item => item.url.includes('-hen.JPG'))
      // 2. 隨機打亂橫式照片
      const shuffledHen = [...henPhotos].sort(() => 0.5 - Math.random())
      
      // 3. 取出 4 張做為主視覺 (如果不夠 4 張，從其餘照片補齊)
      let selectedMain = shuffledHen.slice(0, 4)
      if (selectedMain.length < 4) {
        const others = data.filter(item => !selectedMain.find(m => m.id === item.id))
        const shuffledOthers = [...others].sort(() => 0.5 - Math.random())
        selectedMain = [...selectedMain, ...shuffledOthers].slice(0, 4)
      }

      // 4. 背景散落照片處理：取出未被選為主視覺的所有照片，並計算隨機屬性
      const bgPool = data.filter(item => !selectedMain.find(m => m.id === item.id))
      const selectedBg = [...bgPool].sort(() => 0.5 - Math.random()).slice(0, 8).map(item => ({
        ...item,
        top: Math.floor(Math.random() * 70) + 10 + '%', // 限制在畫面 10% ~ 80% 高度
        left: Math.floor(Math.random() * 80) + 5 + '%', // 限制在畫面 5% ~ 85% 寬度
        rotate: Math.floor(Math.random() * 60) - 30,    // 隨機旋轉 -30度 到 30度
        scale: Math.random() * 0.4 + 0.4,               // 隨機縮放 0.4 ~ 0.8 倍
        duration: Math.random() * 10 + 20,              // 漂浮動畫時間 20s ~ 30s
        delay: Math.random() * 2                        // 隨機延遲 0s ~ 2s 出現
      }))

      setMainMedia(selectedMain)
      setBgMedia(selectedBg)
    } catch { }
  }, [])

  useEffect(() => {
    fetchMedia()
  }, [fetchMedia])

  // 避免初始 Server-side rendering (SSR) 產生水合錯誤 (Hydration error) 的閃爍
  if (mainMedia.length === 0) return <div className="hero" style={{ minHeight: '100vh', background: 'var(--color-bg)' }} />

  return (
    <div 
      className="hero" 
      id="hero-slider"
      style={{ 
        position: 'relative', 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'space-between', 
        padding: '2vh 5vw', 
        gap: '2vh',
        overflow: 'hidden'
      }}
    >
      {/* 背景散落的相片層 (Memory Wall) */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
        {bgMedia.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: 0.35, // 降低透明度避免搶奪視覺焦點
              y: [0, -40, 0], 
              rotate: [item.rotate, item.rotate + 15, item.rotate],
              scale: item.scale
            }}
            transition={{ 
              opacity: { duration: 3, delay: item.delay },
              y: { repeat: Infinity, duration: item.duration, ease: 'easeInOut' },
              rotate: { repeat: Infinity, duration: item.duration, ease: 'easeInOut' }
            }}
            style={{
              position: 'absolute',
              top: item.top,
              left: item.left,
              width: '30vw',
              aspectRatio: '3/2',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
              filter: 'grayscale(20%) blur(2px)', // 加一點景深與低飽和感
              pointerEvents: 'none'
            }}
          >
            <Image src={item.url} alt="bg-photo" fill style={{ objectFit: 'cover' }} unoptimized />
          </motion.div>
        ))}
      </div>

      {/* 背景暗化遮罩層，讓散落的照片更像背景 */}
      <div className="hero-overlay" style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(2px)' }} />

      {/* 4 排由上而下：左1、右2、左3、右4 */}
      {mainMedia.map((item, i) => {
        const isLeft = i % 2 === 0
        return (
          <motion.div
            key={item.id}
            className="hero-media-row"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, delay: i * 0.8, ease: 'easeOut' }}
            style={{
              position: 'relative',
              width: '45%', // 設定寬度避免佔滿全螢幕
              height: '22vh', // 分配 4 行的高度比例
              alignSelf: isLeft ? 'flex-start' : 'flex-end',
              borderRadius: '16px',
              overflow: 'hidden',
              zIndex: 2,
              boxShadow: '0 8px 30px rgba(0,0,0,0.3)'
            }}
          >
            {item.type === 'video' ? (
              <video
                src={item.url}
                autoPlay
                muted
                loop
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <Image
                src={item.url}
                alt={item.altText || 'Hero image'}
                fill
                style={{ objectFit: 'cover' }}
                priority
                unoptimized
              />
            )}
          </motion.div>
        )
      })}

      <motion.div
        className="hero-content"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2, delay: 3.2, ease: 'easeOut' }} // 讓文字在圖片大部份都出現後才浮現
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
          pointerEvents: 'none', // 避免擋住背後圖片的點擊事件（如果有）
          textAlign: 'center',
        }}
      >
        <p className="hero-subtitle" style={{ fontSize: '3.5rem', margin: 0, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,0.6)' }}>Seize the flow</p>
      </motion.div>

      {/* Scroll hint for Booking */}
      <motion.div
        style={{
          position: 'absolute', bottom: 32, left: '50%', zIndex: 10,
          transform: 'translateX(-50%)',
          color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem',
          letterSpacing: '0.15em', textTransform: 'uppercase',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
          cursor: 'pointer'
        }}
        animate={{ y: [0, 10, 0], opacity: [0.7, 1, 0.7] }}
        transition={{ repeat: Infinity, duration: 2 }}
        onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
      >
        Scroll down to book
        <span style={{ fontSize: '1.2rem' }}>↓</span>
      </motion.div>
    </div>
  )
}
