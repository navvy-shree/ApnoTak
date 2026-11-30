import { useEffect } from 'react'

/**
 * App-wide click effect in the same "clue scanner" language as the landing
 * orb: a burst of particles (like the dotted backgrounds), a tracking box that
 * snaps onto the click point, and a tiny mono tag such as "LOCK 0.93".
 * Renders nothing itself; it listens for clicks on interactive elements.
 * Turned off entirely for people who prefer reduced motion.
 */

const TARGETS = 'button:not(:disabled), a, label:has(> input)'
const TAGS = ['LOCK', 'CLUE', 'MATCH', 'TRACE', 'PING']

function burst(x: number, y: number) {
  const nodes: HTMLElement[] = []
  const add = (el: HTMLElement) => {
    document.body.appendChild(el)
    nodes.push(el)
    return el
  }

  // Particles flying outwards, a few big, most tiny
  const count = 14
  for (let i = 0; i < count; i++) {
    const p = add(document.createElement('span'))
    p.className = 'fx-particle'
    const size = Math.random() < 0.2 ? 6 : 2 + Math.random() * 3
    p.style.width = p.style.height = `${size}px`
    p.style.left = `${x - size / 2}px`
    p.style.top = `${y - size / 2}px`
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5
    const dist = 28 + Math.random() * 46
    p.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        {
          transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist + 12}px) scale(0.2)`,
          opacity: 0,
        },
      ],
      { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)', fill: 'forwards' },
    )
  }

  // Tracking box snapping onto the point
  const box = add(document.createElement('span'))
  box.className = 'fx-lock'
  box.style.left = `${x - 14}px`
  box.style.top = `${y - 14}px`
  box.style.width = box.style.height = '28px'
  box.animate(
    [
      { transform: 'scale(2.2) rotate(45deg)', opacity: 0 },
      { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: 0.35 },
      { transform: 'scale(0.9)', opacity: 0 },
    ],
    { duration: 560, easing: 'ease-out', fill: 'forwards' },
  )

  // Little readout tag
  const tag = add(document.createElement('span'))
  tag.className = 'fx-tag'
  tag.textContent = `${TAGS[Math.floor(Math.random() * TAGS.length)]} ${(0.7 + Math.random() * 0.29).toFixed(2)}`
  tag.style.left = `${x + 16}px`
  tag.style.top = `${y - 22}px`
  tag.animate(
    [
      { transform: 'translateY(4px)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1, offset: 0.25 },
      { transform: 'translateY(-10px)', opacity: 0 },
    ],
    { duration: 800, easing: 'ease-out', fill: 'forwards' },
  )

  window.setTimeout(() => nodes.forEach((n) => n.remove()), 900)
}

export default function ClickBurst() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onDown = (e: PointerEvent) => {
      if (reduce.matches || e.button !== 0) return
      const target = e.target as Element | null
      if (!target?.closest(TARGETS)) return
      burst(e.clientX, e.clientY)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])
  return null
}
