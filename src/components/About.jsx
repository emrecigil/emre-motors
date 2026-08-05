import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STATS = [
  { end: 15, suffix: '+', label: 'Yıllık Tecrübe' },
  { end: 500, suffix: '+', label: 'Teslim Edilen Araç' },
  { end: 40, suffix: '+', label: 'Araçlık Koleksiyon' },
  { end: 100, suffix: '%', label: 'Müşteri Memnuniyeti' },
]

export default function About() {
  const rootRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.about .section-head, .about-text p', {
        opacity: 0,
        y: 50,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.about', start: 'top 75%' },
      })
      gsap.from('.stat', {
        opacity: 0,
        y: 50,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.stats-grid', start: 'top 85%' },
      })
      gsap.utils.toArray('.stat-num').forEach((el) => {
        const end = Number(el.dataset.end)
        const obj = { v: 0 }
        gsap.to(obj, {
          v: end,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onUpdate: () => {
            el.firstChild.textContent = Math.round(obj.v)
          },
        })
      })
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section about" id="hakkimizda" ref={rootRef}>
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Biz Kimiz</p>
          <h2 className="section-title">
            Lüksün
            <br />
            Adresi
          </h2>
        </div>
        <div className="about-grid">
          <div className="about-text">
            <p>
              <strong>Emre Motors</strong>, kurulduğu günden bu yana Türkiye'nin
              en seçkin otomobil koleksiyonlarından birini bir araya getirdi.
              Showroom'umuzdaki her araç; menşei, bakım geçmişi ve orijinalliği
              titizlikle doğrulanarak koleksiyona dahil edilir.
            </p>
            <p>
              Ferrari, Lamborghini, Porsche, Rolls-Royce ve Mercedes-Maybach başta
              olmak üzere dünyanın en prestijli markalarının en özel modellerini,
              beklentinin ötesinde bir satın alma deneyimiyle sunuyoruz.
            </p>
            <p>
              Bizim için bir otomobil satmak değil, bir tutkuyu doğru ellere
              teslim etmek esastır. <strong>Randevu ile özel showroom deneyimi</strong>{' '}
              için bize ulaşın.
            </p>
          </div>
          <div className="stats-grid">
            {STATS.map((s) => (
              <div className="stat" key={s.label}>
                <div className="stat-num" data-end={s.end}>
                  0<span className="suffix">{s.suffix}</span>
                </div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
