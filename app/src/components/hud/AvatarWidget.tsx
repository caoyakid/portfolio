'use client'

import React from 'react'

interface AvatarWidgetProps {
  countryCount: number
  onClick: () => void
}

export function AvatarWidget({ countryCount, onClick }: AvatarWidgetProps) {
  return (
    <button
      type="button"
      className="avatar-widget"
      onClick={onClick}
      aria-label="開啟個人年度時間軸"
    >
      <span className="avatar-bubble" aria-hidden="true">
        {countryCount} 國足跡 · 時間軸
      </span>
      <span className="avatar-figure" aria-hidden="true">
        <svg viewBox="0 0 112 128" width="84" height="96" fill="none">
          {/* Soft ground shadow */}
          <ellipse cx="56" cy="118" rx="28" ry="6" fill="#d9cfc0" opacity="0.65" />

          {/* Floating little compass spark */}
          <g className="avatar-spark">
            <path
              d="M92 26 L94.5 31.5 L100 34 L94.5 36.5 L92 42 L89.5 36.5 L84 34 L89.5 31.5 Z"
              fill="#e9b96e"
            />
          </g>

          {/* Character body group (gentle breathing) */}
          <g className="avatar-body-breath">
            {/* Shoulders / Warm cream-terracotta sweater */}
            <path
              d="M27 112 C27 89 39 79 56 79 C73 79 85 89 85 112 C85 115 82 117 78 117 L34 117 C30 117 27 115 27 112 Z"
              fill="#e8a598"
            />
            {/* Sweater collar detail */}
            <path
              d="M44 80 C48 87 64 87 68 80"
              stroke="#fff8f0"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Crossbody camera strap */}
            <path
              d="M39 83 L71 115"
              stroke="#6b5c52"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.72"
            />
            {/* Tiny pastel mini camera on hip */}
            <rect x="65" y="101" width="16" height="12" rx="3.5" fill="#faf6ef" stroke="#6b5c52" strokeWidth="1.6" />
            <circle cx="73" cy="107" r="3" fill="#8cc0b8" stroke="#6b5c52" strokeWidth="1.3" />

            {/* Waving hand (lifts on hover) */}
            <g className="avatar-hand">
              <circle cx="24" cy="94" r="7" fill="#fce4d1" stroke="#e4c3aa" strokeWidth="1.2" />
            </g>

            {/* Neck */}
            <rect x="49" y="68" width="14" height="14" rx="6" fill="#f7d7be" />

            {/* Back hair volume */}
            <circle cx="56" cy="48" r="26" fill="#463b35" />

            {/* Face */}
            <circle cx="56" cy="51" r="22" fill="#fce4d1" />

            {/* Warm blush cheeks */}
            <ellipse cx="42.5" cy="56" rx="4.2" ry="2.4" fill="#ef9c8e" opacity="0.48" />
            <ellipse cx="69.5" cy="56" rx="4.2" ry="2.4" fill="#ef9c8e" opacity="0.48" />

            {/* Hair bangs / organic curved fringe */}
            <path
              d="M33 49 C33 32 43 22 57 22 C71 22 80 33 79 49 C75 41 69 36 62 35 C58 38 52 38 47 35 C41 37 37 42 33 49 Z"
              fill="#463b35"
            />

            {/* Minimalist friendly eyes (blink animation) */}
            <g className="avatar-eyes">
              <circle cx="47.5" cy="51.5" r="2.3" fill="#2e2723" />
              <circle cx="64.5" cy="51.5" r="2.3" fill="#2e2723" />
              <circle cx="48.3" cy="50.7" r="0.8" fill="#ffffff" />
              <circle cx="65.3" cy="50.7" r="0.8" fill="#ffffff" />
            </g>

            {/* Gentle smile */}
            <path
              d="M51.5 59.5 Q56 63.5 60.5 59.5"
              stroke="#6b5245"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Soft bucket hat / beret accent */}
            <path
              d="M36 33 C40 20 71 19 76 32 C68 29 45 29 36 33 Z"
              fill="#9ec5ab"
            />
            <circle cx="56" cy="21" r="2.6" fill="#9ec5ab" />
          </g>
        </svg>
      </span>
    </button>
  )
}
