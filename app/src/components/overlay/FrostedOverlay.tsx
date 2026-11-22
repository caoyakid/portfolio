'use client'

import React, { useEffect, useId, useRef, useCallback } from 'react'
import { X } from 'lucide-react'

let cachedDisplayTransitionSupport: boolean | undefined

function canTransitionDisplay(): boolean {
  if (typeof window === 'undefined' || !document.body) return false
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete')) {
    cachedDisplayTransitionSupport = false
    return false
  }
  const probe = document.createElement('div')
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;'
  document.body.appendChild(probe)
  getComputedStyle(probe).display
  probe.style.display = 'none'
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block'
  probe.remove()
  return cachedDisplayTransitionSupport
}

function supportsTopLayerExit(): boolean {
  if (typeof window === 'undefined') return false
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay()
}

interface FrostedOverlayProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  maxWidth?: 'narrow' | 'medium' | 'wide' | 'full'
  headerActions?: React.ReactNode
  preventLightDismiss?: boolean
  children: React.ReactNode
}

export function FrostedOverlay({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'wide',
  headerActions,
  preventLightDismiss = false,
  children,
}: FrostedOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const isClosingRef = useRef(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  const animateClose = useCallback(async () => {
    const dialog = dialogRef.current
    if (!dialog || !dialog.open || isClosingRef.current) return
    isClosingRef.current = true

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '')
      const animations = dialog.getAnimations({ subtree: true })
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400)),
        ])
      }
      if (!dialog.hasAttribute('data-closing')) {
        isClosingRef.current = false
        return
      }
      dialog.removeAttribute('data-closing')
    }

    dialog.close()
    isClosingRef.current = false
  }, [])

  // Sync open prop with native showModal() / close()
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      dialog.removeAttribute('data-closing')
      isClosingRef.current = false
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      animateClose()
    }
  }, [open, animateClose])

  // Handle native cancel (Esc / light dismiss) & close events + Safari closedby fallback
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleCancel = (e: Event) => {
      if (preventLightDismiss) {
        e.preventDefault()
        return
      }
      if (!supportsTopLayerExit()) {
        e.preventDefault()
        animateClose()
      }
    }

    const handleClose = () => {
      dialog.returnValue = ''
      isClosingRef.current = false
      onCloseRef.current()
    }

    dialog.addEventListener('cancel', handleCancel)
    dialog.addEventListener('close', handleClose)

    // Fallback for browsers without native closedby="any" (e.g. Safari)
    let cleanupFallback: (() => void) | undefined
    if (!preventLightDismiss && typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e: PointerEvent) => {
        const inner = dialog.querySelector('[data-frosted-panel]') as HTMLElement | null
        const targetEl = inner || dialog
        const r = targetEl.getBoundingClientRect()
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      }

      let pressedOutside = false
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e)
      }
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          animateClose()
        }
        pressedOutside = false
      }

      dialog.addEventListener('pointerdown', onPointerDown)
      dialog.addEventListener('pointerup', onPointerUp)
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown)
        dialog.removeEventListener('pointerup', onPointerUp)
      }
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel)
      dialog.removeEventListener('close', handleClose)
      cleanupFallback?.()
    }
  }, [animateClose, preventLightDismiss])

  const maxWidthClass =
    maxWidth === 'narrow'
      ? 'frosted-panel-narrow'
      : maxWidth === 'medium'
        ? 'frosted-panel-medium'
        : maxWidth === 'full'
          ? 'frosted-panel-full'
          : 'frosted-panel-wide'

  return (
    <dialog
      ref={dialogRef}
      className="frosted-overlay"
      aria-labelledby={titleId}
      {...({ closedby: preventLightDismiss ? 'none' : 'any' } as Record<string, string>)}
    >
      <div className={`frosted-panel ${maxWidthClass}`} data-frosted-panel>
        <header className="frosted-header">
          <div className="frosted-title-group">
            <h2 id={titleId} className="frosted-title">
              {title}
            </h2>
            {subtitle && <p className="frosted-subtitle">{subtitle}</p>}
          </div>
          <div className="frosted-header-actions">
            {headerActions}
            <button
              type="button"
              className="frosted-close-btn"
              onClick={() => animateClose()}
              aria-label="關閉視窗"
            >
              <X size={18} strokeWidth={1.8} />
            </button>
          </div>
        </header>

        <div className="frosted-body frosted-scroller">{children}</div>
      </div>
    </dialog>
  )
}
