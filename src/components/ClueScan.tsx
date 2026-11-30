import { useEffect, useRef } from 'react'

/**
 * "Clue scanner" overlay for the landing-page orb: tracking boxes with tiny
 * labels that keep finding fragments, plus vertical scanlines. A visual
 * metaphor for the app — scattered memories, picked out one clue at a time.
 * Pure canvas, no assets. Static frame for users who prefer reduced motion.
 */

const LABELS = [
  'PLACE · Mandya',
  'PLACE · Mysuru 0.82',
  'LANDMARK · temple',
  'ದೇವಸ್ಥಾನ',
  'FAMILY · akka',
  'NAME · Lakshmi?',
  'ಮಂಡ್ಯ',
  'LANG · kn 0.91',
  'WORK · farming',
  'ಸಂತೆ',
  'UNVERIFIED',
  'BUS STAND',
  'ಅಕ್ಕ',
  'clue 0.77',
  'clue 0.64',
  'REGION · old-mysuru',
]

interface Box {
  x: number // centre, as a fraction of the orb radius from the middle
  y: number
  w: number // px
  h: number
  vx: number
  vy: number
  age: number
  life: number
  label: string | null
  inner: boolean
}

const COUNT = 34

function rand(a: number, b: number) {
  return a + Math.random() * (b - a)
}

function spawn(): Box {
  // Cluster towards the middle, like detections bunching on a subject
  const r = Math.pow(Math.random(), 0.7) * 0.95
  const t = Math.random() * Math.PI * 2
  const big = Math.random() < 0.16
  const w = big ? rand(70, 170) : rand(8, 42)
  const h = big ? rand(60, 160) : rand(8, 46)
  return {
    x: Math.cos(t) * r,
    y: Math.sin(t) * r,
    w,
    h,
    vx: rand(-0.02, 0.02),
    vy: rand(-0.02, 0.02),
    age: 0,
    life: rand(0.5, 2.4),
    label: big || Math.random() < 0.35 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null,
    inner: Math.random() < 0.45,
  }
}

export default function ClueScan() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let boxes: Box[] = Array.from({ length: COUNT }, () => {
      const b = spawn()
      b.age = Math.random() * b.life // stagger
      return b
    })

    let width = 0
    let height = 0
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    let raf = 0
    let last = performance.now()

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      const dark = document.documentElement.classList.contains('dark')
      const rgb = dark ? '214, 247, 255' : '29, 78, 216'
      const cx = width / 2
      const cy = height / 2
      const R = Math.min(width, height) * 0.42 // orb radius (the orb sits 40px inside this square)

      ctx.clearRect(0, 0, width, height)
      ctx.lineWidth = 1
      ctx.font = '600 9px "JetBrains Mono", ui-monospace, "Noto Sans Kannada", monospace'
      ctx.textBaseline = 'bottom'

      const centres: [number, number][] = []
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i]
        if (!reduce) {
          b.age += dt
          b.x += b.vx * dt
          b.y += b.vy * dt
          if (b.age > b.life) boxes[i] = spawn()
        }
        // quick fade in, hold, quick fade out — reads as "lock on"
        const p = b.age / b.life
        const a = reduce ? 0.7 : Math.min(1, p * 8, (1 - p) * 6)
        const px = cx + b.x * R
        const py = cy + b.y * R
        const x = Math.round(px - b.w / 2) + 0.5
        const y = Math.round(py - b.h / 2) + 0.5
        centres.push([px, py])

        ctx.strokeStyle = `rgba(${rgb}, ${0.75 * a})`
        ctx.strokeRect(x, y, Math.round(b.w), Math.round(b.h))
        if (b.inner) {
          ctx.strokeRect(x + 3, y + 3, 4, 4)
        }
        ctx.fillStyle = `rgba(${rgb}, ${0.9 * a})`
        ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2)
        if (b.label) {
          ctx.fillText(b.label, x, y - 2)
        }
      }

      // faint links between nearby detections
      ctx.strokeStyle = `rgba(${rgb}, 0.18)`
      ctx.beginPath()
      for (let i = 0; i < centres.length - 1; i += 3) {
        const [ax, ay] = centres[i]
        const [bx, by] = centres[i + 1]
        if (Math.hypot(ax - bx, ay - by) < R * 0.7) {
          ctx.moveTo(ax, ay)
          ctx.lineTo(ax, by)
          ctx.lineTo(bx, by)
        }
      }
      ctx.stroke()

      if (!reduce) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      boxes = []
    }
  }, [])

  return (
    <>
      {/* vertical scanlines over the orb */}
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-10 rounded-full" />
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
    </>
  )
}
