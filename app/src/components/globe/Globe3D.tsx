'use client'

import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { feature } from 'topojson-client'
import worldAtlas from 'world-atlas/countries-110m.json'
import { COUNTRY_BY_CODE, getCountryFlag } from '@/lib/countries'
import type { VisitedCountryItem } from '@/types/portfolio'

interface Globe3DProps {
  countries: VisitedCountryItem[]
  selectedCountryCode?: string | null
  focusTarget?: { lat: number; lng: number; ts: number } | null
  paused?: boolean
  onSelectCountry: (country: VisitedCountryItem) => void
  onSelectHome?: () => void
}

const GLOBE_RADIUS = 1.48
const TAIWAN_HOME = { lat: 23.6978, lng: 120.9605 }

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = ((lng + 180) * Math.PI) / 180
  const theta = ((90 - lat) * Math.PI) / 180
  const x = -radius * Math.cos(phi) * Math.sin(theta)
  const y = radius * Math.cos(theta)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  return new THREE.Vector3(x, y, z)
}

function buildGlobeTexture(countries: VisitedCountryItem[]): THREE.CanvasTexture {
  const width = 4096
  const height = 2048
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  // Soft sunlit ocean gradient (pale celadon-sky mist)
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height)
  oceanGrad.addColorStop(0, '#eef4f6')
  oceanGrad.addColorStop(0.25, '#e2edf2')
  oceanGrad.addColorStop(0.5, '#dae8ef')
  oceanGrad.addColorStop(0.75, '#e2edf2')
  oceanGrad.addColorStop(1, '#eef4f6')
  ctx.fillStyle = oceanGrad
  ctx.fillRect(0, 0, width, height)

  // Subtle architectural graticule lines
  ctx.strokeStyle = 'rgba(130, 158, 174, 0.14)'
  ctx.lineWidth = 1.2
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * height
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }
  for (let lng = -150; lng <= 180; lng += 30) {
    const x = ((lng + 180) / 360) * width
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }

  // Lookup visited countries by ISO numeric ID (padded to 3 digits)
  const visitedByNumeric = new Map<string, VisitedCountryItem>()
  for (const c of countries) {
    const catalog = COUNTRY_BY_CODE[c.countryCode.toUpperCase()]
    if (catalog?.numeric) {
      visitedByNumeric.set(catalog.numeric.padStart(3, '0'), c)
    }
  }

  const geo = feature(
    worldAtlas as any,
    (worldAtlas as any).objects.countries
  ) as unknown as {
    features: Array<{
      id?: string | number
      geometry: { type: string; coordinates: any }
    }>
  }

  const drawRing = (ring: number[][]) => {
    if (!ring || ring.length < 2) return
    let started = false
    let prevLng = 0
    for (let i = 0; i < ring.length; i++) {
      const [lng, lat] = ring[i]
      const x = ((lng + 180) / 360) * width
      const y = ((90 - lat) / 180) * height
      if (!started || Math.abs(lng - prevLng) > 180) {
        ctx.moveTo(x, y)
        started = true
      } else {
        ctx.lineTo(x, y)
      }
      prevLng = lng
    }
    ctx.closePath()
  }

  for (const feat of geo.features) {
    const numericId = String(feat.id ?? '').padStart(3, '0')
    const visited = visitedByNumeric.get(numericId)

    ctx.beginPath()
    if (feat.geometry.type === 'Polygon') {
      for (const ring of feat.geometry.coordinates) {
        drawRing(ring)
      }
    } else if (feat.geometry.type === 'MultiPolygon') {
      for (const poly of feat.geometry.coordinates) {
        for (const ring of poly) {
          drawRing(ring)
        }
      }
    }

    if (numericId === '158') {
      // Taiwan (Home) — warm sunlit honey-peach highlight
      ctx.fillStyle = visited?.color || '#f0be86'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
      ctx.lineWidth = 2.6
      ctx.stroke()
    } else if (visited) {
      ctx.fillStyle = visited.color || '#E8A598'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'
      ctx.lineWidth = 2.2
      ctx.stroke()
    } else {
      // Warm tactile paper-ivory land
      ctx.fillStyle = '#f5f1e8'
      ctx.fill()
      ctx.strokeStyle = '#dcd5c7'
      ctx.lineWidth = 1.4
      ctx.stroke()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

function buildSubtlePaperBump(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 122 + Math.floor(Math.random() * 14)
    img.data[i] = v
    img.data[i + 1] = v
    img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(10, 5)
  return tex
}

export function Globe3D({
  countries,
  selectedCountryCode,
  focusTarget,
  paused = false,
  onSelectCountry,
  onSelectHome,
}: Globe3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<{
    kind: 'country' | 'home'
    country?: VisitedCountryItem
    x: number
    y: number
  } | null>(null)

  const onSelectRef = useRef(onSelectCountry)
  onSelectRef.current = onSelectCountry

  const onSelectHomeRef = useRef(onSelectHome)
  onSelectHomeRef.current = onSelectHome

  const pausedRef = useRef(paused)
  pausedRef.current = paused

  const sceneRefs = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    globeMesh: THREE.Mesh
    pinGroup: THREE.Group
    hitTargets: THREE.Object3D[]
    pinVisuals: Map<string, { group: THREE.Group; halo: THREE.Mesh; baseScale: number }>
    smokePuffs: THREE.Mesh[]
    flyTarget: THREE.Vector3 | null
  } | null>(null)

  // Initialize Three.js scene once
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100)
    // Start facing East Asia (Taiwan / Japan) gently elevated
    const initialPos = latLngToVector3(24, 122, 4.15)
    camera.position.copy(initialPos)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    container.appendChild(renderer.domElement)

    // Soft daylight museum / sunlit studio lighting
    const ambient = new THREE.AmbientLight('#fffaf2', 1.45)
    scene.add(ambient)

    const hemi = new THREE.HemisphereLight('#ffffff', '#e6dfd3', 0.95)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight('#fff7eb', 1.15)
    keyLight.position.set(5, 4, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight('#d8ebf5', 0.65)
    rimLight.position.set(-5, -2, -4)
    scene.add(rimLight)

    // Globe sphere
    const bumpTex = buildSubtlePaperBump()
    const globeGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 72)
    const globeMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.78,
      metalness: 0.02,
      bumpMap: bumpTex,
      bumpScale: 0.004,
    })
    const globeMesh = new THREE.Mesh(globeGeo, globeMat)
    scene.add(globeMesh)

    // Delicate atmospheric halo ring around globe
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.032, 64, 64)
    const atmoMat = new THREE.MeshBasicMaterial({
      color: '#d8eaf3',
      transparent: true,
      opacity: 0.22,
      side: THREE.BackSide,
      depthWrite: false,
    })
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat)
    scene.add(atmoMesh)

    const pinGroup = new THREE.Group()
    scene.add(pinGroup)

    // OrbitControls for smooth drag-to-rotate & zoom
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.minDistance = 2.4
    controls.maxDistance = 5.4
    controls.rotateSpeed = 0.55
    controls.zoomSpeed = 0.7
    controls.autoRotate = true
    controls.autoRotateSpeed = 0.32

    const refs = {
      scene,
      camera,
      renderer,
      controls,
      globeMesh,
      pinGroup,
      hitTargets: [] as THREE.Object3D[],
      pinVisuals: new Map<string, { group: THREE.Group; halo: THREE.Mesh; baseScale: number }>(),
      smokePuffs: [] as THREE.Mesh[],
      flyTarget: null as THREE.Vector3 | null,
    }
    sceneRefs.current = refs

    // Cancel camera flight when user drags manually
    const onControlStart = () => {
      refs.flyTarget = null
    }
    controls.addEventListener('start', onControlStart)

    // Raycasting for hover & click
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let downX = 0
    let downY = 0
    let hoveredCode: string | null = null

    type HitResult =
      | { kind: 'home'; country?: VisitedCountryItem }
      | { kind: 'country'; country: VisitedCountryItem }

    const getHitTarget = (clientX: number, clientY: number): HitResult | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)

      const hits = raycaster.intersectObjects(refs.hitTargets, false)
      if (hits.length === 0) return null

      // Ensure the hit marker is on the front-facing hemisphere of the globe
      for (const hit of hits) {
        const pinWorldPos = new THREE.Vector3()
        hit.object.getWorldPosition(pinWorldPos)
        const toCam = camera.position.clone().sub(pinWorldPos).normalize()
        const normal = pinWorldPos.clone().normalize()
        if (normal.dot(toCam) > 0.05) {
          if (hit.object.userData?.isHome) {
            return { kind: 'home', country: hit.object.userData?.country }
          }
          if (hit.object.userData?.country) {
            return { kind: 'country', country: hit.object.userData.country as VisitedCountryItem }
          }
        }
      }
      return null
    }

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
    }

    const onPointerMove = (e: PointerEvent) => {
      if (pausedRef.current) {
        if (hoveredCode !== null) {
          hoveredCode = null
          setHovered(null)
          renderer.domElement.style.cursor = 'grab'
        }
        return
      }
      const hit = getHitTarget(e.clientX, e.clientY)
      if (hit) {
        hoveredCode = hit.kind === 'home' ? '__HOME__' : hit.country.countryCode
        renderer.domElement.style.cursor = 'pointer'
        setHovered({ kind: hit.kind, country: hit.country, x: e.clientX, y: e.clientY })
      } else {
        if (hoveredCode !== null) {
          hoveredCode = null
          setHovered(null)
        }
        renderer.domElement.style.cursor = 'grab'
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (pausedRef.current) return
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY)
      if (dist > 6) return // ignore drags
      const hit = getHitTarget(e.clientX, e.clientY)
      if (hit) {
        const targetDist = Math.min(camera.position.length(), 3.6)
        setHovered(null)
        if (hit.kind === 'home') {
          refs.flyTarget = latLngToVector3(TAIWAN_HOME.lat, TAIWAN_HOME.lng, targetDist)
          if (hit.country) {
            onSelectRef.current(hit.country)
          } else {
            onSelectHomeRef.current?.()
          }
        } else {
          refs.flyTarget = latLngToVector3(hit.country.lat, hit.country.lng, targetDist)
          onSelectRef.current(hit.country)
        }
      }
    }

    const onPointerLeave = () => {
      hoveredCode = null
      setHovered(null)
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointermove', onPointerMove)
    renderer.domElement.addEventListener('pointerup', onPointerUp)
    renderer.domElement.addEventListener('pointerleave', onPointerLeave)

    // Responsive resize
    const onResize = () => {
      if (!container) return
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    // Animation loop
    let animId = 0
    const clock = new THREE.Clock()
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      controls.autoRotate = !pausedRef.current && !prefersReducedMotion && !hoveredCode && !refs.flyTarget

      // Smooth spherical camera flight when focusing a country
      if (refs.flyTarget) {
        const currentDir = camera.position.clone().normalize()
        const targetDir = refs.flyTarget.clone().normalize()
        const currentDist = camera.position.length()
        const targetDist = refs.flyTarget.length()

        const nextDir = currentDir.lerp(targetDir, 0.08).normalize()
        const nextDist = THREE.MathUtils.lerp(currentDist, targetDist, 0.08)
        camera.position.copy(nextDir.multiplyScalar(nextDist))

        if (currentDir.angleTo(targetDir) < 0.012 && Math.abs(currentDist - targetDist) < 0.04) {
          refs.flyTarget = null
        }
      }

      // Gentle pulse on halos & hover scale lift
      refs.pinVisuals.forEach((v, code) => {
        const isHot = code === hoveredCode
        const targetScale = isHot ? v.baseScale * 1.32 : v.baseScale
        v.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14)

        if (!prefersReducedMotion) {
          const pulse = 1 + Math.sin(elapsed * 2.4 + code.charCodeAt(0)) * 0.14
          v.halo.scale.set(pulse, pulse, 1)
        }
      })

      // Gentle rising chimney smoke puffs on the Taiwan Home cottage
      if (!prefersReducedMotion && refs.smokePuffs.length > 0) {
        refs.smokePuffs.forEach((puff, idx) => {
          const cycle = (elapsed * 0.45 + idx * 0.5) % 1
          puff.position.y = 0.088 + cycle * 0.055
          puff.position.x = 0.015 + Math.sin(elapsed * 1.8 + idx) * 0.005
          const s = 0.65 + cycle * 0.9
          puff.scale.setScalar(s)
          const m = puff.material as THREE.MeshBasicMaterial
          m.opacity = Math.sin(cycle * Math.PI) * 0.65
        })
      }

      controls.update()
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(animId)
      controls.removeEventListener('start', onControlStart)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('resize', onResize)
      controls.dispose()
      globeGeo.dispose()
      globeMat.dispose()
      atmoGeo.dispose()
      atmoMat.dispose()
      bumpTex.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
      sceneRefs.current = null
    }
  }, [])

  // Update globe texture & 3D pins whenever countries list changes
  useEffect(() => {
    const refs = sceneRefs.current
    if (!refs) return

    // Rebuild equirectangular texture with visited countries highlighted
    const mat = refs.globeMesh.material as THREE.MeshStandardMaterial
    const oldMap = mat.map
    mat.map = buildGlobeTexture(countries)
    mat.needsUpdate = true
    oldMap?.dispose()

    // Clear previous pins
    while (refs.pinGroup.children.length > 0) {
      const child = refs.pinGroup.children[0]
      refs.pinGroup.remove(child)
    }
    refs.hitTargets = []
    refs.pinVisuals.clear()
    refs.smokePuffs = []

    // Shared geometries for sleek tactile pins
    const stemGeo = new THREE.CylinderGeometry(0.0045, 0.002, 0.082, 10)
    const headGeo = new THREE.SphereGeometry(0.025, 20, 20)
    const ringGeo = new THREE.RingGeometry(0.022, 0.036, 24)
    const badgeGeo = new THREE.OctahedronGeometry(0.012, 0)
    const hitGeo = new THREE.SphereGeometry(0.072, 12, 12)
    const hitMat = new THREE.MeshBasicMaterial({ visible: false })

    const up = new THREE.Vector3(0, 1, 0)

    // ===== TAIWAN COZY 3D HOME COTTAGE =====
    {
      const twCountry = countries.find((c) => c.countryCode.toUpperCase() === 'TW')
      const homeSurfacePos = latLngToVector3(TAIWAN_HOME.lat, TAIWAN_HOME.lng, GLOBE_RADIUS + 0.002)
      const homeNormal = homeSurfacePos.clone().normalize()

      const homeWrapper = new THREE.Group()
      homeWrapper.position.copy(homeSurfacePos)
      homeWrapper.quaternion.setFromUnitVectors(up, homeNormal)

      // Warm golden ground glow ring
      const homeHaloGeo = new THREE.RingGeometry(0.034, 0.054, 28)
      const homeHaloMat = new THREE.MeshBasicMaterial({
        color: '#f2b84b',
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const homeHalo = new THREE.Mesh(homeHaloGeo, homeHaloMat)
      homeHalo.rotation.x = -Math.PI / 2
      homeHalo.position.y = 0.002
      homeWrapper.add(homeHalo)

      // Cozy cream stone foundation / lawn pad
      const baseMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.043, 0.008, 18),
        new THREE.MeshStandardMaterial({ color: '#c4d8b5', roughness: 0.85 })
      )
      baseMesh.position.y = 0.004
      homeWrapper.add(baseMesh)

      // Warm cream plaster cottage walls
      const wallMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.052, 0.038, 0.046),
        new THREE.MeshStandardMaterial({ color: '#fff9ef', roughness: 0.55, metalness: 0.02 })
      )
      wallMesh.position.y = 0.027
      homeWrapper.add(wallMesh)

      // Pitched warm terracotta roof
      const roofMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.048, 0.036, 4),
        new THREE.MeshStandardMaterial({ color: '#d96b52', roughness: 0.42, metalness: 0.04 })
      )
      roofMesh.rotation.y = Math.PI / 4
      roofMesh.position.y = 0.063
      homeWrapper.add(roofMesh)

      // Tiny terracotta chimney
      const chimneyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.011, 0.024, 0.011),
        new THREE.MeshStandardMaterial({ color: '#bf6b56', roughness: 0.6 })
      )
      chimneyMesh.position.set(0.015, 0.072, -0.006)
      homeWrapper.add(chimneyMesh)

      // Soft rising smoke puffs from chimney
      const puffGeo = new THREE.SphereGeometry(0.0075, 10, 10)
      for (let i = 0; i < 2; i++) {
        const puffMat = new THREE.MeshBasicMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
        })
        const puff = new THREE.Mesh(puffGeo, puffMat)
        puff.position.set(0.015, 0.092 + i * 0.022, -0.006)
        homeWrapper.add(puff)
        refs.smokePuffs.push(puff)
      }

      // Wooden front door
      const doorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.013, 0.021, 0.004),
        new THREE.MeshStandardMaterial({ color: '#8f5d3f', roughness: 0.7 })
      )
      doorMesh.position.set(-0.008, 0.019, 0.0235)
      homeWrapper.add(doorMesh)

      // Warm glowing home windows (front & side)
      const windowMat = new THREE.MeshStandardMaterial({
        color: '#ffe394',
        emissive: '#f5b841',
        emissiveIntensity: 0.85,
        roughness: 0.2,
      })
      const frontWindow = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.004), windowMat)
      frontWindow.position.set(0.011, 0.027, 0.0235)
      homeWrapper.add(frontWindow)

      const sideWindow = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.013, 0.013), windowMat)
      sideWindow.position.set(0.0265, 0.027, 0)
      homeWrapper.add(sideWindow)

      const backWindow = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.004), windowMat)
      backWindow.position.set(0, 0.027, -0.0235)
      homeWrapper.add(backWindow)

      // Generous raycast hit target for Taiwan Home
      const homeHit = new THREE.Mesh(hitGeo, hitMat)
      homeHit.position.y = 0.045
      homeHit.userData = { isHome: true, country: twCountry }
      homeWrapper.add(homeHit)
      refs.hitTargets.push(homeHit)

      refs.pinGroup.add(homeWrapper)
      refs.pinVisuals.set('__HOME__', { group: homeWrapper, halo: homeHalo, baseScale: 1.08 })
    }

    for (const country of countries) {
      if (country.countryCode.toUpperCase() === 'TW') continue
      const hasPosts = (country.posts?.length || 0) > 0
      const surfacePos = latLngToVector3(country.lat, country.lng, GLOBE_RADIUS + 0.002)
      const normal = surfacePos.clone().normalize()

      const wrapper = new THREE.Group()
      wrapper.position.copy(surfacePos)
      wrapper.quaternion.setFromUnitVectors(up, normal)

      const pinColor =
        country.countryCode === selectedCountryCode
          ? '#c45b4d'
          : hasPosts
            ? '#d96b52'
            : '#d47c67'

      // Ground halo ring flush with globe surface
      const haloMat = new THREE.MeshBasicMaterial({
        color: country.color || '#E8A598',
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const halo = new THREE.Mesh(ringGeo, haloMat)
      halo.rotation.x = -Math.PI / 2
      halo.position.y = 0.002
      wrapper.add(halo)

      // Tactile pin stem
      const stemMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.35,
        metalness: 0.05,
      })
      const stem = new THREE.Mesh(stemGeo, stemMat)
      stem.position.y = 0.042
      wrapper.add(stem)

      // Glossy ceramic pin head
      const headMat = new THREE.MeshStandardMaterial({
        color: pinColor,
        roughness: 0.25,
        metalness: 0.08,
      })
      const head = new THREE.Mesh(headGeo, headMat)
      head.position.y = 0.09
      wrapper.add(head)

      // Tiny warm gold crystal floating above pin if the country has linked articles
      if (hasPosts) {
        const badgeMat = new THREE.MeshStandardMaterial({
          color: '#f2b84b',
          emissive: '#e6a020',
          emissiveIntensity: 0.22,
          roughness: 0.2,
        })
        const badge = new THREE.Mesh(badgeGeo, badgeMat)
        badge.position.y = 0.132
        wrapper.add(badge)
      }

      // Generous invisible raycast hit target
      const hitMesh = new THREE.Mesh(hitGeo, hitMat)
      hitMesh.position.y = 0.075
      hitMesh.userData = { country }
      wrapper.add(hitMesh)
      refs.hitTargets.push(hitMesh)

      const baseScale = country.countryCode === selectedCountryCode ? 1.25 : 1.0
      wrapper.scale.setScalar(baseScale)

      refs.pinGroup.add(wrapper)
      refs.pinVisuals.set(country.countryCode, { group: wrapper, halo, baseScale })
    }
  }, [countries, selectedCountryCode])

  // Imperative flyTo when triggered from Search or Timeline
  useEffect(() => {
    if (!focusTarget || !sceneRefs.current) return
    const currentDist = Math.min(sceneRefs.current.camera.position.length(), 3.55)
    sceneRefs.current.flyTarget = latLngToVector3(focusTarget.lat, focusTarget.lng, currentDist)
  }, [focusTarget])

  return (
    <div className="globe-stage">
      {/* Subtle sunlit halo behind the floating 3D globe */}
      <div className="globe-ambient-glow" aria-hidden="true" />
      <div ref={containerRef} className="globe-canvas-host" />

      {/* Pointer-following hover pill */}
      {hovered && !paused && (
        <div
          className="globe-tooltip"
          style={{
            left: hovered.x,
            top: hovered.y,
          }}
          role="status"
          aria-live="polite"
        >
          {hovered.kind === 'home' ? (
            <>
              <span className="globe-tooltip-flag">🏠</span>
              <span className="globe-tooltip-name">台灣</span>
              <span className="globe-tooltip-meta">Home</span>
            </>
          ) : hovered.country ? (
            <>
              <span className="globe-tooltip-flag">{getCountryFlag(hovered.country.countryCode)}</span>
              <span className="globe-tooltip-name">{hovered.country.name}</span>
              <span className="globe-tooltip-meta">
                {hovered.country.trips.length > 0 ? `${hovered.country.trips.length} 趟` : ''}
                {hovered.country.trips.length > 0 && hovered.country.posts.length > 0 ? ' · ' : ''}
                {hovered.country.posts.length > 0 ? `${hovered.country.posts.length} 篇文` : ''}
              </span>
            </>
          ) : null}
        </div>
      )}
    </div>
  )
}
