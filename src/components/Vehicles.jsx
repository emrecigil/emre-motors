import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/*
  Araç fotoğrafları için: public/images/cars/ içine slug ile aynı isimde
  .jpg koyman yeterli (ör. sf90.jpg). Fotoğraf yoksa kart, monogramlı
  gradyan zeminle görünür.
*/
export const CARS = [
  {
    slug: 'sf90',
    brand: 'Ferrari',
    model: 'SF90 Stradale',
    specs: ['1000 CV', '0-100: 2.5 sn', 'V8 Plug-in Hybrid'],
    tint: 'rgba(165, 15, 28, 0.35)',
  },
  {
    slug: 'gt2rs',
    brand: 'Porsche',
    model: '911 GT2 RS',
    specs: ['700 PS', '0-100: 2.8 sn', '3.8 Biturbo'],
    tint: 'rgba(120, 130, 150, 0.3)',
  },
  {
    slug: 'huracan',
    brand: 'Lamborghini',
    model: 'Huracán EVO',
    specs: ['640 CV', '0-100: 2.9 sn', 'V10 Atmosferik'],
    tint: 'rgba(120, 150, 40, 0.22)',
  },
  {
    slug: 'cullinan',
    brand: 'Rolls-Royce',
    model: 'Cullinan',
    specs: ['571 PS', '6.75L V12', 'El Yapımı İç Mekân'],
    tint: 'rgba(62, 111, 217, 0.3)',
  },
  {
    slug: 'escalade',
    brand: 'Cadillac',
    model: 'Escalade-V',
    specs: ['682 HP', '6.2L V8 Supercharged', 'Full Boyut SUV'],
    tint: 'rgba(90, 90, 110, 0.3)',
  },
  {
    slug: 'maybach',
    brand: 'Mercedes-Maybach',
    model: 'S 680 4MATIC',
    specs: ['612 PS', 'V12 Biturbo', 'Chauffeur Paketi'],
    tint: 'rgba(150, 130, 80, 0.22)',
  },
]

export default function Vehicles() {
  const rootRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.vehicles .section-head', {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.vehicles .section-head', start: 'top 85%' },
      })
      gsap.utils.toArray('.car-card').forEach((card, i) => {
        gsap.from(card, {
          opacity: 0,
          y: 70,
          duration: 0.9,
          delay: (i % 3) * 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 90%' },
        })
      })
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section vehicles" id="araclar" ref={rootRef}>
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Koleksiyon</p>
          <h2 className="section-title">Araçlarımız</h2>
          <p className="section-desc">
            Her biri titizlikle seçilmiş, ekspertizi eksiksiz, tarihi belgeli
            otomobiller. Koleksiyonumuz sürekli yenilenir.
          </p>
        </div>
        <div className="cars-grid">
          {CARS.map((car, i) => (
            <article className="car-card" key={car.slug}>
              <div
                className="card-media"
                style={{
                  background: `radial-gradient(120% 120% at 70% 20%, ${car.tint}, transparent 65%), linear-gradient(160deg, #0a1428, #04060b)`,
                }}
              >
                <span className="card-index">{String(i + 1).padStart(2, '0')}</span>
                <span className="card-monogram">{car.brand[0]}</span>
                <img
                  src={`/images/cars/${car.slug}.jpg`}
                  alt={`${car.brand} ${car.model}`}
                  loading="lazy"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
              </div>
              <div className="card-body">
                <p className="card-brand">{car.brand}</p>
                <h3 className="card-model">{car.model}</h3>
                <div className="card-specs">
                  {car.specs.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                <button className="card-cta">Fiyat İçin Arayınız →</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
