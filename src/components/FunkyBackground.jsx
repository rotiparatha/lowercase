// Bold, funky ambient background: cartoon doodles drifting behind the app,
// with a parallax effect driven by the mouse. Sits behind all content
// (pointer-events: none) and keeps the feed/reading perfectly legible.
//
// - Each doodle floats on an idle loop and shifts with the cursor at a depth.
// - Honors prefers-reduced-motion (no motion) and works without a cursor
//   (touch) by simply not parallaxing — the gentle float remains.
import { useEffect, useRef } from 'react'
import { Blob, Sparkle, Ring, Squiggle, Zigzag, Cloud, Chevrons, Dots, Star, Pencil } from './doodles'
import './FunkyBackground.css'

// Scattered doodle layout. depth = px of parallax travel; bigger = "closer".
const DOODLES = [
  { C: Blob, top: '8%', left: '6%', size: 150, color: 'var(--fk-violet)', depth: 34, dur: 15, rot: -8 },
  { C: Sparkle, top: '14%', left: '82%', size: 78, color: 'var(--fk-amber)', depth: 55, dur: 9, rot: 0 },
  { C: Ring, top: '68%', left: '4%', size: 96, color: 'var(--fk-teal)', depth: 26, dur: 13, rot: 0 },
  { C: Squiggle, top: '80%', left: '78%', size: 120, color: 'var(--fk-pink)', depth: 42, dur: 11, rot: 6 },
  { C: Chevrons, top: '40%', left: '90%', size: 70, color: 'var(--fk-indigo)', depth: 30, dur: 14, rot: 0 },
  { C: Cloud, top: '52%', left: '12%', size: 110, color: 'var(--fk-sky)', depth: 38, dur: 12, rot: 0 },
  { C: Star, top: '86%', left: '30%', size: 62, color: 'var(--fk-amber)', depth: 48, dur: 10, rot: -10 },
  { C: Zigzag, top: '22%', left: '30%', size: 90, color: 'var(--fk-pink)', depth: 22, dur: 16, rot: 0 },
  { C: Dots, top: '34%', left: '2%', size: 80, color: 'var(--fk-indigo)', depth: 20, dur: 18, rot: 0 },
  { C: Pencil, top: '6%', left: '54%', size: 74, color: 'var(--fk-teal)', depth: 44, dur: 12, rot: 12 },
  { C: Sparkle, top: '62%', left: '62%', size: 54, color: 'var(--fk-violet)', depth: 60, dur: 8, rot: 0 },
  { C: Ring, top: '4%', left: '32%', size: 58, color: 'var(--fk-pink)', depth: 36, dur: 13, rot: 0 },
]

export default function FunkyBackground() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let curX = 0
    let curY = 0
    let tgtX = 0
    let tgtY = 0

    function onMove(e) {
      // Target = cursor offset from center (-1..1), negated so doodles drift
      // opposite the cursor for a "look-around" feel.
      tgtX = -(e.clientX / window.innerWidth - 0.5) * 2
      tgtY = -(e.clientY / window.innerHeight - 0.5) * 2
      if (!raf) raf = requestAnimationFrame(loop)
    }
    function loop() {
      // Ease current toward target for smooth trailing motion.
      curX += (tgtX - curX) * 0.08
      curY += (tgtY - curY) * 0.08
      el.style.setProperty('--mx', curX.toFixed(4))
      el.style.setProperty('--my', curY.toFixed(4))
      if (Math.abs(tgtX - curX) > 0.0005 || Math.abs(tgtY - curY) > 0.0005) {
        raf = requestAnimationFrame(loop)
      } else {
        raf = 0
      }
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="funky-bg" ref={ref} aria-hidden="true">
      {DOODLES.map(({ C, top, left, size, color, depth, dur, rot }, i) => (
        <span
          key={i}
          className="funky-doodle"
          style={{ top, left, color, '--depth': `${depth}px` }}
        >
          <span
            className="funky-doodle-float"
            style={{ animationDuration: `${dur}s`, animationDelay: `${-i * 0.7}s` }}
          >
            <span style={{ display: 'block', transform: `rotate(${rot}deg)` }}>
              <C size={size} />
            </span>
          </span>
        </span>
      ))}
    </div>
  )
}
