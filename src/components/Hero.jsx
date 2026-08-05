import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import GasPedal from './GasPedal.jsx'

gsap.registerPlugin(ScrollTrigger)

function Chars({ text }) {
  return text.split('').map((c, i) => (
    <span className="ch" key={i}>
      {c === ' ' ? ' ' : c}
    </span>
  ))
}

export default function Hero({ ready, scrollTo }) {
  const rootRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // hero içeriği kaydırdıkça yukarı süzülüp kaybolur
      gsap.to('.hero-inner', {
        yPercent: -20,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: '75% top',
          scrub: true,
        },
      })
    }, rootRef)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
      tl.from('.hero .eyebrow', { opacity: 0, y: 24, duration: 0.8 })
        .from(
          '.hero-title .ch',
          { yPercent: 135, duration: 0.9, stagger: 0.035 },
          '-=0.5'
        )
        .from('.hero-sub', { opacity: 0, y: 28, duration: 0.9 }, '-=0.55')
        .from('.hero-cta .btn', { opacity: 0, y: 22, duration: 0.7, stagger: 0.12 }, '-=0.6')
        .from('.scroll-hint', { opacity: 0, duration: 0.8 }, '-=0.3')
        .from('.gas-pedal-box', { opacity: 0, x: 30, duration: 0.8 }, '-=0.6')
    }, rootRef)
    return () => ctx.revert()
  }, [ready])

  return (
    <section className="hero" id="hero" ref={rootRef}>
      <div className="hero-inner">
        <p className="eyebrow">Ankara • Lüks Otomobil Galerisi</p>
        <h1 className="hero-title">
          <span className="line">
            <Chars text="Emre" />
          </span>
          <span className="line outline">
            <Chars text="Motors" />
          </span>
        </h1>
        <p className="hero-sub">
          Dünyanın en prestijli otomobilleri tek çatı altında. Ferrari'den
          Rolls-Royce'a, her aracımız sizin için özenle seçildi.
        </p>
        <div className="hero-cta">
          <button className="btn btn-primary" onClick={() => scrollTo('#araclar')}>
            Koleksiyonu Keşfet
          </button>
          <button className="btn btn-ghost" onClick={() => scrollTo('#iletisim')}>
            Bize Ulaşın
          </button>
        </div>
      </div>
      <div className="scroll-hint">
        <span>Kaydır</span>
        <div className="wire" />
      </div>
      <GasPedal />
    </section>
  )
}
