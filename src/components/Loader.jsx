import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

/*
  Motor çalıştırma sesi + iki modlu loader:
  - Tarayıcı otomatik ses çalmaya izin veriyorsa: ses çalar, ibre dolar,
    sahne hazır olunca perde kalkar (tam otomatik akış).
  - Autoplay engellenmişse: "ENGINE START" kontak düğmesi gösterilir;
    tıklama kullanıcı etkileşimi sayıldığından ses garanti çalar ve akış başlar.
  Ses modül kapsamında tutulur ki loader kapanınca kesilmesin.
*/
let engineAudio
function tryEngineSound() {
  if (!engineAudio) {
    engineAudio = new Audio('/sounds/engine-start.mp3')
    engineAudio.volume = 0.65
  }
  return engineAudio.play()
}

export default function Loader({ assetsReady, onDone }) {
  const rootRef = useRef(null)
  const numRef = useRef(null)
  const fillRef = useRef(null)
  const counterRef = useRef({ v: 0 })
  const startAtRef = useRef(0)
  const finishedRef = useRef(false)
  const [gone, setGone] = useState(false)
  const [mode, setMode] = useState('detect') // detect | auto | gate
  const [started, setStarted] = useState(false)

  const apply = () => {
    const v = counterRef.current.v
    if (numRef.current) numRef.current.textContent = `${Math.round(v)}%`
    if (fillRef.current) fillRef.current.style.width = `${v}%`
  }

  const startProgress = () => {
    startAtRef.current = performance.now()
    setStarted(true)
    gsap.to(counterRef.current, { v: 90, duration: 3.1, ease: 'power2.inOut', onUpdate: apply })
  }

  // mount: marka girişi + autoplay denemesi
  useEffect(() => {
    const tl = gsap.timeline()
    tl.from('.loader-logo', { opacity: 0, y: 18, scale: 0.92, duration: 0.6, ease: 'power2.out' })

    let cancelled = false
    tryEngineSound()
      .then(() => {
        if (cancelled) return
        setMode('auto')
        startProgress()
      })
      .catch(() => {
        // autoplay engellendi: kontak düğmesini göster, tıklamayı bekle
        if (!cancelled) setMode('gate')
      })

    return () => {
      cancelled = true
      tl.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // kontak düğmesi: tıklama = kullanıcı etkileşimi, ses artık serbest
  const ignite = () => {
    tryEngineSound().catch(() => {})
    setMode('auto')
    startProgress()
  }

  // sahne hazır + ibre dolumu başladı → %100'e tamamla ve perdeyi kaldır
  useEffect(() => {
    if (gone || !started) return
    const finish = () => {
      if (finishedRef.current || !rootRef.current) return
      finishedRef.current = true
      const el = rootRef.current
      gsap.killTweensOf(counterRef.current)
      gsap
        .timeline({ onComplete: () => setGone(true) })
        .to(counterRef.current, { v: 100, duration: 0.4, ease: 'power2.out', onUpdate: apply })
        .to(el.querySelector('.loader-inner'), {
          yPercent: -30,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.in',
        })
        // onDone perde KAYMAYA BAŞLARKEN çağrılır: giriş animasyonları perdenin
        // altında çoktan oynadığından statik "arabasız" kare hiç görünmez
        .to(el, { yPercent: -100, duration: 0.8, ease: 'power4.inOut', onStart: onDone }, '-=0.15')
    }

    let t
    if (assetsReady) {
      // ibre dolumu + motor sesi (4 sn) yarıda kesilmesin diye asgari süre
      const elapsed = performance.now() - startAtRef.current
      t = setTimeout(finish, Math.max(0, 3600 - elapsed))
    } else {
      t = setTimeout(finish, 9000)
    }
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assetsReady, started, gone])

  if (gone) return null

  return (
    <div className="loader" ref={rootRef}>
      <div className="loader-inner">
        {/* Logo bir wordmark olduğu için marka adı ayrıca yazılmıyor */}
        <img src="/logo.png" alt="Emre Motors" className="loader-logo" />
        {mode === 'gate' ? (
          <button type="button" className="loader-start" onClick={ignite} aria-label="Motoru çalıştır">
            <span className="loader-start-ring" />
            {/* lang="tr" ile CSS uppercase "i"yi "İ" yapar; harfler bilerek büyük yazıldı */}
            <span className="loader-start-text">
              ENGINE
              <br />
              START
            </span>
          </button>
        ) : (
          <>
            <div className="loader-bar">
              <div className="loader-bar-fill" ref={fillRef} />
            </div>
            <div className="loader-num" ref={numRef}>
              0%
            </div>
          </>
        )}
      </div>
    </div>
  )
}
