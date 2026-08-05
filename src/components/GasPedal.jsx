import { useEffect, useRef } from 'react'
import { throttle, MAX_VEL } from '../store/throttle.js'

/*
  Basılı tutulunca throttle.held'i açar. Kadran ibresi, dolum yayı ve
  dijital hız her frame throttle.vel'den ref ile güncellenir (re-render yok).
  Modelin kendi göstergesi dokuya işlenmiş olduğundan kadran bizim: SVG.
*/

const MAX_KMH = 320
const SWEEP = 240 // derece: -120 (0 km/s) → +120 (320 km/s)

// 10 km/s'de bir çentik; 40'ta bir büyük çentik, 80'de bir rakam
const TICKS = Array.from({ length: 33 }, (_, i) => ({
  angle: -SWEEP / 2 + (i / 32) * SWEEP,
  major: i % 4 === 0,
  label: i % 8 === 0 ? String(i * 10) : null,
}))

export default function GasPedal() {
  const pedalRef = useRef(null)
  const needleRef = useRef(null)
  const arcRef = useRef(null)
  const numRef = useRef(null)

  useEffect(() => {
    const release = () => {
      throttle.held = false
      pedalRef.current?.classList.remove('pressed')
    }
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)

    let raf
    const tick = () => {
      const power = throttle.vel / MAX_VEL
      needleRef.current?.setAttribute(
        'transform',
        `rotate(${-SWEEP / 2 + power * SWEEP} 100 100)`
      )
      if (arcRef.current) arcRef.current.style.strokeDashoffset = 100 - power * 100
      if (numRef.current) {
        numRef.current.textContent = String(Math.round(power * MAX_KMH)).padStart(3, '0')
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      cancelAnimationFrame(raf)
    }
  }, [])

  const press = (e) => {
    e.preventDefault()
    throttle.held = true
    pedalRef.current?.classList.add('pressed')
  }

  return (
    <div className="gas-pedal-box">
      <div className="gas-gauge-wrap">
        <svg className="gas-gauge" viewBox="0 0 200 200" aria-label="Hız göstergesi">
          <defs>
            <linearGradient id="gaugeGrad" x1="0" y1="1" x2="1" y2="1">
              <stop offset="0%" stopColor="#3e6fd9" />
              <stop offset="70%" stopColor="#7ea4ff" />
              <stop offset="100%" stopColor="#ff4455" />
            </linearGradient>
          </defs>

          {/* yay: iz + hıza göre dolan kısım (pathLength=100 hilesi) */}
          <path
            className="gauge-track"
            d="M 27.25 142 A 84 84 0 1 1 172.75 142"
            pathLength="100"
          />
          <path
            className="gauge-fill"
            ref={arcRef}
            d="M 27.25 142 A 84 84 0 1 1 172.75 142"
            pathLength="100"
          />
          {/* kırmızı bölge: son %20 (256-320 km/s) */}
          <path className="gauge-redline" d="M 179.9 74.04 A 84 84 0 0 1 172.75 142" />

          {/* çentikler ve rakamlar */}
          {TICKS.map((t) => (
            <g key={t.angle} transform={`rotate(${t.angle} 100 100)`}>
              <line
                className={t.major ? 'gauge-tick-major' : 'gauge-tick'}
                x1="100"
                y1="24"
                x2="100"
                y2={t.major ? 34 : 29}
              />
              {t.label && (
                <text
                  className="gauge-label"
                  x="100"
                  y="46"
                  transform={`rotate(${-t.angle} 100 44)`}
                >
                  {t.label}
                </text>
              )}
            </g>
          ))}

          {/* ibre */}
          <g ref={needleRef} transform="rotate(-120 100 100)">
            <line className="gauge-needle" x1="100" y1="104" x2="100" y2="30" />
          </g>
          <circle className="gauge-hub" cx="100" cy="100" r="7" />

          {/* dijital hız */}
          <text className="gauge-num" x="100" y="140" ref={numRef}>
            000
          </text>
          <text className="gauge-unit" x="100" y="156">
            km/s
          </text>
        </svg>
      </div>
      <button
        type="button"
        className="gas-pedal"
        ref={pedalRef}
        onPointerDown={press}
        aria-label="Gaz pedalı — basılı tut"
      >
        <svg viewBox="0 0 40 64" aria-hidden="true">
          <rect x="6" y="2" width="28" height="52" rx="8" />
          <line x1="12" y1="14" x2="28" y2="14" />
          <line x1="12" y1="24" x2="28" y2="24" />
          <line x1="12" y1="34" x2="28" y2="34" />
          <line x1="12" y1="44" x2="28" y2="44" />
          <line x1="20" y1="54" x2="20" y2="62" />
        </svg>
      </button>
      <span className="gas-label">Gaza Bas — Basılı Tut</span>
    </div>
  )
}
