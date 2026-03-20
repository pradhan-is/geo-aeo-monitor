import { useEffect, useRef } from 'react'

// yPct: vertical position as fraction of canvas height
// amp:  base amplitude (px)
// freq: spatial frequency
// spd:  phase advance per frame
// grey: 0–255 lightness
const WAVES = [
  { yPct: 0.07, amp:  7, freq: 0.0085, spd: 0.22, grey: 212, opacity: 0.14, lw: 0.65 },
  { yPct: 0.16, amp: 11, freq: 0.0068, spd: 0.18, grey: 198, opacity: 0.18, lw: 0.75 },
  { yPct: 0.25, amp: 15, freq: 0.0105, spd: 0.32, grey: 184, opacity: 0.23, lw: 0.85 },
  { yPct: 0.34, amp: 18, freq: 0.0080, spd: 0.24, grey: 170, opacity: 0.27, lw: 0.95 },
  { yPct: 0.43, amp: 21, freq: 0.0092, spd: 0.38, grey: 158, opacity: 0.30, lw: 1.05 },
  { yPct: 0.52, amp: 22, freq: 0.0075, spd: 0.20, grey: 152, opacity: 0.30, lw: 1.05 },
  { yPct: 0.61, amp: 20, freq: 0.0098, spd: 0.34, grey: 162, opacity: 0.27, lw: 0.95 },
  { yPct: 0.70, amp: 17, freq: 0.0082, spd: 0.22, grey: 176, opacity: 0.23, lw: 0.85 },
  { yPct: 0.79, amp: 13, freq: 0.0072, spd: 0.26, grey: 190, opacity: 0.19, lw: 0.75 },
  { yPct: 0.88, amp:  9, freq: 0.0090, spd: 0.30, grey: 204, opacity: 0.14, lw: 0.65 },
]

export default function WaveBackground({ sectionRef }) {
  const canvasRef = useRef(null)
  const raf       = useRef(null)
  const clock     = useRef(0)

  useEffect(() => {
    const canvas  = canvasRef.current
    const section = sectionRef.current
    if (!canvas || !section) return

    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width  = section.offsetWidth
      canvas.height = section.offsetHeight
    }

    const tick = () => {
      clock.current += 0.013
      const T = clock.current
      const W = canvas.width
      const H = canvas.height

      ctx.clearRect(0, 0, W, H)

      WAVES.forEach(w => {
        const baseY = w.yPct * H
        const g     = w.grey

        ctx.beginPath()
        for (let x = 0; x <= W; x += 2) {
          const y = baseY + w.amp * Math.sin(w.freq * x + T * w.spd)
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.strokeStyle = `rgba(${g},${g},${g},${w.opacity})`
        ctx.lineWidth   = w.lw
        ctx.lineJoin    = 'round'
        ctx.stroke()
      })

      raf.current = requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('resize', resize)
    tick()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf.current)
    }
  }, [sectionRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  )
}
